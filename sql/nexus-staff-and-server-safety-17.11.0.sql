create table if not exists nexus_private.nx_support_staff(user_id uuid primary key references public.profiles(id) on delete cascade,granted_by uuid not null,created_at timestamptz not null default now());
alter table nexus_private.nx_support_staff enable row level security;
revoke all on nexus_private.nx_support_staff from public,anon,authenticated;
create or replace function nexus_private.nx_support_agent() returns boolean language sql stable security definer set search_path='' as $fn$ select nexus_private.nx_is_active(auth.uid()) and (nexus_private.nx_platform_owner() or exists(select 1 from nexus_private.nx_support_staff where user_id=auth.uid())) $fn$;
revoke all on function nexus_private.nx_support_agent() from public,anon,authenticated;
create table if not exists nexus_private.nx_server_safety(server_id uuid primary key references public.nx_servers(id) on delete cascade,pause_until timestamptz,min_age_hours integer not null default 0,mention_limit integer not null default 0);
alter table nexus_private.nx_server_safety enable row level security;
revoke all on nexus_private.nx_server_safety from public,anon,authenticated;
alter table nexus_private.nx_safety_cases drop constraint nx_safety_cases_action_check;
alter table nexus_private.nx_safety_cases add constraint nx_safety_cases_action_check check(action in ('rename','clear_avatar','clear_banner','clear_bio','clear_status','warning','violation','platform_ban','platform_suspend','platform_restore','server_rename','server_kick','server_ban','server_unban','server_timeout','server_timeout_end','server_admin','server_member','case_revoked','appeal_upheld','support_reply','ticket_received','report_reviewed','server_removed'));
create or replace function nexus_private.nx_join_safety_guard() returns trigger language plpgsql security definer set search_path='' as $fn$
declare s nexus_private.nx_server_safety%rowtype;created timestamptz;begin
 if new.role='owner' or nexus_private.nx_ceo_mode_for(new.server_id,new.user_id) or exists(select 1 from public.nx_members where server_id=new.server_id and user_id=new.user_id) then return new;end if;
 select * into s from nexus_private.nx_server_safety where server_id=new.server_id;
 if not found then return new;end if;
 if s.pause_until>now() then raise exception 'New joins are paused by this server' using errcode='42501';end if;
 if s.min_age_hours>0 then select created_at into created from auth.users where id=new.user_id;if created is null or created>now()-make_interval(hours=>s.min_age_hours) then raise exception 'This server requires an older Nexus account' using errcode='42501';end if;end if;
 return new;end $fn$;
revoke all on function nexus_private.nx_join_safety_guard() from public,anon,authenticated;
drop trigger if exists nx_join_safety_guard on public.nx_members;
create trigger nx_join_safety_guard before insert on public.nx_members for each row execute function nexus_private.nx_join_safety_guard();
create or replace function nexus_private.nx_mention_safety_guard() returns trigger language plpgsql security definer set search_path='' as $fn$
declare lim integer; n integer;begin
 if tg_op='UPDATE' and new.body is not distinct from old.body then return new;end if;
 select s.mention_limit into lim from public.nx_channels c join nexus_private.nx_server_safety s on s.server_id=c.server_id where c.id=new.channel_id;
 if coalesce(lim,0)=0 then return new;end if;
 select count(distinct x[1]) into n from regexp_matches(coalesce(new.body,''),'<@([0-9a-fA-F-]{36}|everyone)>','g') x;
 if n>lim then raise exception 'Message blocked: this server allows at most % distinct mentions',lim using errcode='P0001';end if;
 return new;end $fn$;
revoke all on function nexus_private.nx_mention_safety_guard() from public,anon,authenticated;
drop trigger if exists nx_mention_safety_guard on public.nx_messages;
create trigger nx_mention_safety_guard before insert or update of body on public.nx_messages for each row execute function nexus_private.nx_mention_safety_guard();
CREATE OR REPLACE FUNCTION nexus_private.nx_support_list(p_staff boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare uid uuid:=auth.uid(); begin
 if uid is null or p_staff is null or (p_staff and not nexus_private.nx_support_agent()) then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select id,user_id,kind,subject,message,case_id,state,response,created_at,updated_at,parent_ticket_id from nexus_private.nx_support_tickets where (user_id=uid and not p_staff or p_staff and (nexus_private.nx_platform_owner() or kind='support')) order by (state='open') desc,created_at desc limit 100) x),'[]'::jsonb);
 end; $function$;
CREATE OR REPLACE FUNCTION nexus_private.nx_support_resolve(p_ticket uuid, p_response text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare v_target uuid; begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_support_agent() then raise exception 'Not permitted' using errcode='42501'; end if;
 if char_length(btrim(coalesce(p_response,''))) not between 3 and 2000 then raise exception 'Enter a response'; end if;
 update nexus_private.nx_support_tickets set state='closed',response=btrim(p_response),updated_at=now(),resolved_by=auth.uid() where id=p_ticket and state='open' and (nexus_private.nx_platform_owner() or (kind='support' and user_id<>auth.uid())) returning user_id into v_target;
 if not found then raise exception 'Ticket not found or already closed'; end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'support ticket resolved: '||p_ticket::text,v_target);
 end; $function$;
CREATE OR REPLACE FUNCTION nexus_private.nx_ceo_delete_server(p_server uuid, p_confirmation text, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare target_name text; target_channels uuid[];
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then
  raise exception 'CEO permission and verified session required' using errcode='42501';
 end if;
 if p_server is null or p_server='65ec3d28-223c-48fe-a754-62cae0198b3d'::uuid then
  raise exception 'The official Nexus community is protected';
 end if;
 if p_confirmation is distinct from p_server::text then raise exception 'Type the exact server ID to confirm'; end if;
 if coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Enter a reason (3-300 characters)';end if;
 select name into target_name from public.nx_servers where id=p_server for update;
 if not found then raise exception 'Server not found';end if;
 -- Reports cascade from server deletion. Keep all evidence intact until a separately reviewed retention design exists.
 if exists(select 1 from public.nx_reports where server_id=p_server) then
  raise exception 'Server has retained moderation reports. Keep suspended to preserve evidence.';
 end if;
 perform 1 from public.nx_channels where server_id=p_server order by id for update;
 select coalesce(array_agg(id),'{}'::uuid[]) into target_channels from public.nx_channels where server_id=p_server;
 delete from nexus_private.nx_msched where k='server' and s=any(target_channels);
 delete from nexus_private.nx_msave where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mthread where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mpoll where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mentions where not dm and scope=any(target_channels);
 delete from nexus_private.nx_reactions where not dm and scope=any(target_channels);
 delete from nexus_private.nx_pins where not dm and scope=any(target_channels);
 delete from nexus_private.nx_read_marks where not dm and scope=any(target_channels);
 delete from nexus_private.nx_typing where not dm and scope=any(target_channels);
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) select m.user_id,auth.uid(),'server_removed',btrim(p_reason),jsonb_build_object('server_id',p_server,'server_name',target_name) from public.nx_members m where m.server_id=p_server and m.user_id<>auth.uid();
 delete from public.nx_servers where id=p_server;
 if not found then raise exception 'Server not found';end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'permanently deleted server: '||target_name||' | '||btrim(p_reason),p_server);
end $function$;
create or replace function nexus_private.nx_staff_access() returns jsonb language plpgsql security definer set search_path='' as $fn$ begin if auth.uid() is null then raise exception 'Sign in required' using errcode='42501';end if;return jsonb_build_object('support',nexus_private.nx_support_agent());end; $fn$;
revoke all on function nexus_private.nx_staff_access() from public,anon,authenticated;
grant execute on function nexus_private.nx_staff_access() to authenticated;
create or replace function public.nx_staff_access() returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_staff_access() $fn$;
revoke all on function public.nx_staff_access() from public,anon,authenticated;
grant execute on function public.nx_staff_access() to authenticated;
create or replace function nexus_private.nx_staff_list() returns jsonb language plpgsql security definer set search_path='' as $fn$ begin perform nexus_private.nx_require_active();if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;return coalesce((select jsonb_agg(jsonb_build_object('id',s.user_id,'username',p.username,'created_at',s.created_at) order by s.created_at desc) from nexus_private.nx_support_staff s join public.profiles p on p.id=s.user_id),'[]'::jsonb);end; $fn$;
revoke all on function nexus_private.nx_staff_list() from public,anon,authenticated;
grant execute on function nexus_private.nx_staff_list() to authenticated;
create or replace function public.nx_staff_list() returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_staff_list() $fn$;
revoke all on function public.nx_staff_list() from public,anon,authenticated;
grant execute on function public.nx_staff_list() to authenticated;
create or replace function nexus_private.nx_staff_set(p_user uuid,p_enabled boolean,p_reason text) returns void language plpgsql security definer set search_path='' as $fn$ begin perform nexus_private.nx_require_active();if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then raise exception 'CEO and verified session required' using errcode='42501';end if;if p_user is null or p_user=auth.uid() or p_enabled is null or not exists(select 1 from public.profiles where id=p_user) or char_length(btrim(coalesce(p_reason,''))) not between 3 and 300 then raise exception 'Invalid account or reason';end if;
 if p_enabled then insert into nexus_private.nx_support_staff(user_id,granted_by) values(p_user,auth.uid()) on conflict do nothing;else delete from nexus_private.nx_support_staff where user_id=p_user;end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),case when p_enabled then 'support access granted: ' else 'support access revoked: ' end||btrim(p_reason),p_user);
 end; $fn$;
revoke all on function nexus_private.nx_staff_set(uuid,boolean,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_staff_set(uuid,boolean,text) to authenticated;
create or replace function public.nx_staff_set(p_user uuid,p_enabled boolean,p_reason text) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_staff_set(p_user,p_enabled,p_reason) $fn$;
revoke all on function public.nx_staff_set(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.nx_staff_set(uuid,boolean,text) to authenticated;
create or replace function nexus_private.nx_server_safety_get(p_server uuid) returns jsonb language plpgsql security definer set search_path='' as $fn$ begin perform nexus_private.nx_require_active();if coalesce(nexus_private.nx_role(p_server),'') not in ('owner','admin') then raise exception 'Not permitted' using errcode='42501';end if;return coalesce((select to_jsonb(s)-'server_id' from nexus_private.nx_server_safety s where server_id=p_server),jsonb_build_object('pause_until',null,'min_age_hours',0,'mention_limit',0));end; $fn$;
revoke all on function nexus_private.nx_server_safety_get(uuid) from public,anon,authenticated;
grant execute on function nexus_private.nx_server_safety_get(uuid) to authenticated;
create or replace function public.nx_server_safety_get(p_server uuid) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_server_safety_get(p_server) $fn$;
revoke all on function public.nx_server_safety_get(uuid) from public,anon,authenticated;
grant execute on function public.nx_server_safety_get(uuid) to authenticated;
create or replace function nexus_private.nx_server_safety_set(p_server uuid,p_pause_minutes integer,p_min_age integer,p_mentions integer) returns void language plpgsql security definer set search_path='' as $fn$ declare until_time timestamptz;begin perform nexus_private.nx_require_active();if coalesce(nexus_private.nx_role(p_server),'') not in ('owner','admin') then raise exception 'Not permitted' using errcode='42501';end if;if p_pause_minutes is null or p_pause_minutes not in (-1,0,15,60,360,1440) or p_min_age is null or p_min_age not in (0,1,24,168) or p_mentions is null or p_mentions not in (0,3,5,10,20) then raise exception 'Invalid safety settings';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-member:'||p_server::text,0));
 until_time:=case when p_pause_minutes=-1 then 'infinity'::timestamptz when p_pause_minutes=0 then null else now()+make_interval(mins=>p_pause_minutes) end;
 insert into nexus_private.nx_server_safety(server_id,pause_until,min_age_hours,mention_limit) values(p_server,until_time,p_min_age,p_mentions) on conflict(server_id) do update set pause_until=excluded.pause_until,min_age_hours=excluded.min_age_hours,mention_limit=excluded.mention_limit;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'server '||p_server::text||' safety settings updated',p_server);
 end; $fn$;
revoke all on function nexus_private.nx_server_safety_set(uuid,integer,integer,integer) from public,anon,authenticated;
grant execute on function nexus_private.nx_server_safety_set(uuid,integer,integer,integer) to authenticated;
create or replace function public.nx_server_safety_set(p_server uuid,p_pause_minutes integer,p_min_age integer,p_mentions integer) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_server_safety_set(p_server,p_pause_minutes,p_min_age,p_mentions) $fn$;
revoke all on function public.nx_server_safety_set(uuid,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.nx_server_safety_set(uuid,integer,integer,integer) to authenticated;
-- Moderation notices reuse private safety cases; no public table access.
alter table nexus_private.nx_safety_cases add column if not exists details jsonb not null default '{}'::jsonb, add column if not exists acknowledged_at timestamptz;
alter table nexus_private.nx_safety_cases drop constraint if exists nx_safety_cases_action_check;
alter table nexus_private.nx_safety_cases add constraint nx_safety_cases_action_check check(action in ('rename','clear_avatar','clear_banner','clear_bio','clear_status','warning','violation','platform_ban','platform_suspend','platform_restore','server_rename','server_kick','server_ban','server_unban','server_timeout','server_timeout_end','server_admin','server_member'));
alter table nexus_private.nx_account_bans add column if not exists until_at timestamptz;
CREATE OR REPLACE FUNCTION nexus_private.nx_safety_enforce(p_user uuid, p_action text, p_value text, p_reason text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare v_old text; v_id uuid; v_reason text:=btrim(coalesce(p_reason,'')); v_value text:=btrim(coalesce(p_value,'')); begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501'; end if;
 if p_user is null or p_user=auth.uid() or not exists(select 1 from public.profiles where id=p_user) then raise exception 'Invalid account'; end if;
 if char_length(v_reason) not between 3 and 300 then raise exception 'Enter a reason of 3–300 characters'; end if;
 select username into v_old from public.profiles where id=p_user for update;
 case p_action
 when 'rename' then if char_length(v_value) not between 2 and 32 or v_value ~ '[[:cntrl:]]' then raise exception 'Choose a valid name (2–32 characters)'; end if; update public.profiles set username=v_value where id=p_user;
 when 'clear_avatar' then update public.profiles set avatar_data='',avatar_style='initial' where id=p_user; update nexus_private.nx_cosmetics set animated_avatar='',updated_at=now() where user_id=p_user;
 when 'clear_banner' then update nexus_private.nx_cosmetics set banner='',updated_at=now() where user_id=p_user;
 when 'clear_bio' then update public.profiles set bio='' where id=p_user;
 when 'clear_status' then update public.profiles set status_text='' where id=p_user;
 when 'warning' then null;
 when 'violation' then null;
 else raise exception 'Unknown moderation action'; end case;
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(p_user,auth.uid(),p_action,v_reason,case when p_action='rename' then jsonb_build_object('old_name',v_old,'new_name',v_value) else '{}'::jsonb end) returning id into v_id;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'safety '||p_action||': '||v_reason,p_user);
 return v_id;
 end; $function$;

CREATE OR REPLACE FUNCTION nexus_private.nx_ceo_member_action(p_server uuid, p_user uuid, p_action text, p_minutes integer, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t text;
begin
 perform nexus_private.nx_require_active();
 perform pg_advisory_xact_lock(hashtextextended('nx-member:'||p_server::text,0));
 if not nexus_private.nx_ceo_mode_here(p_server) or p_user is null or p_user=auth.uid() or coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Active CEO moderation and a reason required' using errcode='42501';end if;
 select role into t from public.nx_members where server_id=p_server and user_id=p_user;
 if p_action='unban' then
  delete from nexus_private.nx_server_bans where server_id=p_server and user_id=p_user;
 elsif p_action='timeout' and t is not null then
  if p_minutes is null or p_minutes not in (0,1,5,10,60,1440,10080,40320) then raise exception 'Invalid duration';end if;
  if p_minutes=0 then delete from nexus_private.nx_server_timeouts where server_id=p_server and user_id=p_user;
  else insert into nexus_private.nx_server_timeouts(server_id,user_id,actor,until_at,reason) values(p_server,p_user,auth.uid(),now()+make_interval(mins=>p_minutes),btrim(p_reason)) on conflict(server_id,user_id) do update set actor=excluded.actor,until_at=excluded.until_at,reason=excluded.reason;end if;
 elsif t is not null and t<>'owner' and p_action in ('kick','ban','admin','member') then
  if p_action in ('admin','member') then update public.nx_members set role=p_action where server_id=p_server and user_id=p_user;
  else
   if p_action='ban' then insert into nexus_private.nx_server_bans(server_id,user_id,actor,reason) values(p_server,p_user,auth.uid(),btrim(p_reason)) on conflict(server_id,user_id) do update set actor=excluded.actor,reason=excluded.reason,created_at=now();end if;
   delete from public.nx_members where server_id=p_server and user_id=p_user;
  end if;
 else raise exception 'Action unavailable; ownership must remain intact';end if;
 if p_action in ('kick','ban') or (p_action='timeout' and p_minutes>0) then delete from nexus_private.nx_voice_sessions v using public.nx_channels c where v.channel_id=c.id and c.server_id=p_server and v.user_id=p_user;end if;
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(p_user,auth.uid(),case when p_action='timeout' and p_minutes=0 then 'server_timeout_end' else 'server_'||p_action end,btrim(p_reason),jsonb_build_object('server_id',p_server,'server_name',(select name from public.nx_servers where id=p_server),'until_at',case when p_action='timeout' and p_minutes>0 then now()+make_interval(mins=>p_minutes) else null end));
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'server '||p_server::text||' CEO '||p_action||': '||btrim(p_reason),p_user);
end $function$;

CREATE OR REPLACE FUNCTION nexus_private.nx_server_nickname_set(p_server uuid, p_user uuid, p_name text, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r text;t text;name0 text:=btrim(coalesce(p_name,''));
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Verify session first' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-member:'||p_server::text,0));
 r:=nexus_private.nx_role(p_server);
 select role into t from public.nx_members where server_id=p_server and user_id=p_user;
 if p_user is null or p_user=auth.uid() or t is null or nexus_private.nx_ceo_mode_for(p_server,p_user) or not coalesce(nexus_private.nx_ceo_mode_here(p_server) or (r='owner' and t<>'owner') or (r='admin' and t='member'),false) then raise exception 'Not permitted' using errcode='42501';end if;
 if char_length(name0)>32 or name0 ~ '[[:cntrl:]]' or coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Invalid nickname or reason';end if;
 if name0='' then delete from nexus_private.nx_server_nicknames where server_id=p_server and user_id=p_user;
 else insert into nexus_private.nx_server_nicknames(server_id,user_id,nickname) values(p_server,p_user,name0) on conflict(server_id,user_id) do update set nickname=excluded.nickname;end if;
 if nexus_private.nx_platform_owner() then insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(p_user,auth.uid(),'server_rename',btrim(p_reason),jsonb_build_object('server_id',p_server,'server_name',(select name from public.nx_servers where id=p_server),'new_name',name0)); end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'server '||p_server::text||' nickname changed: '||btrim(p_reason),p_user);
end $function$;

CREATE OR REPLACE FUNCTION nexus_private.nx_is_active(u uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
    select u is not null and not exists(select 1 from nexus_private.nx_account_bans b where b.user_id=u and (b.until_at is null or b.until_at>now()));
    $function$;

CREATE OR REPLACE FUNCTION public.nx_account_status()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                               select jsonb_build_object('banned',b.user_id is not null,'reason',b.reason,'until_at',b.until_at)
                                from (select auth.uid() as uid) u left join nexus_private.nx_account_bans b on b.user_id=u.uid and (b.until_at is null or b.until_at>now());
                                $function$;

CREATE OR REPLACE FUNCTION public.nx_platform_users(p_query text DEFAULT ''::text, p_offset integer DEFAULT 0)
 RETURNS TABLE(id uuid, username text, banned boolean, reason text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                begin
                                 perform nexus_private.nx_require_active();
                                  if not nexus_private.nx_platform_owner() then raise exception 'Not permitted'; end if;
                                   return query select p.id,p.username::text,b.user_id is not null,b.reason from public.profiles p
                                    left join nexus_private.nx_account_bans b on b.user_id=p.id and (b.until_at is null or b.until_at>now())
                                     where strpos(lower(p.username),lower(left(coalesce(p_query,''),80)))>0 or p.id::text=trim(p_query)
                                      or coalesce(p_query,'')=''
                                       order by (b.user_id is not null) desc,lower(p.username),p.id limit 40 offset greatest(0,least(coalesce(p_offset,0),100000));
                                       end;
                                       $function$;
create or replace function nexus_private.nx_notice_list(p_unread boolean) returns jsonb language plpgsql security definer set search_path='' as $fn$ begin if auth.uid() is null then raise exception 'Sign in required' using errcode='42501';end if; return coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (select id,action,reason,details,created_at,acknowledged_at from nexus_private.nx_safety_cases where subject_id=auth.uid() and (not coalesce(p_unread,false) or acknowledged_at is null) order by created_at desc limit 100) q),'[]'::jsonb);end; $fn$;
revoke all on function nexus_private.nx_notice_list(boolean) from public,anon,authenticated;
grant execute on function nexus_private.nx_notice_list(boolean) to authenticated;
create or replace function public.nx_notice_list(p_unread boolean) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_notice_list(p_unread) $fn$;
revoke all on function public.nx_notice_list(boolean) from public,anon,authenticated;
grant execute on function public.nx_notice_list(boolean) to authenticated;
create or replace function nexus_private.nx_notice_ack(p_case uuid) returns void language plpgsql security definer set search_path='' as $fn$ begin if auth.uid() is null then raise exception 'Sign in required' using errcode='42501';end if; update nexus_private.nx_safety_cases set acknowledged_at=coalesce(acknowledged_at,now()) where id=p_case and subject_id=auth.uid();if not found then raise exception 'Notice unavailable' using errcode='42501';end if;end; $fn$;
revoke all on function nexus_private.nx_notice_ack(uuid) from public,anon,authenticated;
grant execute on function nexus_private.nx_notice_ack(uuid) to authenticated;
create or replace function public.nx_notice_ack(p_case uuid) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_notice_ack(p_case) $fn$;
revoke all on function public.nx_notice_ack(uuid) from public,anon,authenticated;
grant execute on function public.nx_notice_ack(uuid) to authenticated;
create or replace function nexus_private.nx_platform_restrict(p_user uuid,p_minutes integer,p_reason text) returns void language plpgsql security definer set search_path='' as $fn$ declare v_until timestamptz; v_action text; v_reason text:=btrim(coalesce(p_reason,''));begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;
 if p_user is null or p_user=auth.uid() or not exists(select 1 from public.profiles where id=p_user) then raise exception 'Invalid account';end if;
 if p_minutes is null or p_minutes not in (-1,0,60,1440,10080,43200) or char_length(v_reason) not between 3 and 300 then raise exception 'Choose a valid duration and reason';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,812));
 if p_minutes=0 then delete from nexus_private.nx_account_bans where user_id=p_user;v_action:='platform_restore';
 else v_until:=case when p_minutes>0 then now()+make_interval(mins=>p_minutes) else null end;v_action:=case when p_minutes>0 then 'platform_suspend' else 'platform_ban' end;
 insert into nexus_private.nx_account_bans(user_id,actor,reason,until_at) values(p_user,auth.uid(),v_reason,v_until) on conflict(user_id) do update set actor=excluded.actor,reason=excluded.reason,created_at=now(),until_at=excluded.until_at;
 delete from nexus_private.nx_voice_sessions where user_id=p_user;end if;
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(p_user,auth.uid(),v_action,v_reason,jsonb_build_object('until_at',v_until));
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),v_action||': '||v_reason,p_user);
 end; $fn$;
revoke all on function nexus_private.nx_platform_restrict(uuid,integer,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_platform_restrict(uuid,integer,text) to authenticated;
create or replace function public.nx_platform_restrict(p_user uuid,p_minutes integer,p_reason text) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_platform_restrict(p_user,p_minutes,p_reason) $fn$;
revoke all on function public.nx_platform_restrict(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.nx_platform_restrict(uuid,integer,text) to authenticated;
create or replace function public.nx_platform_ban(p_user uuid,p_ban boolean,p_reason text) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_platform_restrict(p_user,case when p_ban then -1 when not p_ban then 0 else null end,p_reason) $fn$;
revoke all on function public.nx_platform_ban(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.nx_platform_ban(uuid,boolean,text) to authenticated;
insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,created_at,details)
select b.user_id,b.actor,'platform_ban',b.reason,b.created_at,'{}'::jsonb from nexus_private.nx_account_bans b where not exists(select 1 from nexus_private.nx_safety_cases c where c.subject_id=b.user_id and c.action='platform_ban' and c.created_at>=b.created_at);

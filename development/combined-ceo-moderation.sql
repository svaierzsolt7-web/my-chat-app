-- Candidate: explicit per-server platform moderation. Do not deploy until authorization tests pass.
begin;
create table nexus_private.nx_ceo_modes(
 server_id uuid not null, user_id uuid not null, entered_at timestamptz not null default now(),
 primary key(server_id,user_id),
 foreign key(server_id,user_id) references public.nx_members(server_id,user_id) on delete cascade
);
create table nexus_private.nx_server_nicknames(
 server_id uuid not null,user_id uuid not null,nickname text not null check(char_length(btrim(nickname)) between 1 and 32),
 primary key(server_id,user_id),
 foreign key(server_id,user_id) references public.nx_members(server_id,user_id) on delete cascade
);
alter table nexus_private.nx_ceo_modes enable row level security;
alter table nexus_private.nx_server_nicknames enable row level security;
revoke all on nexus_private.nx_ceo_modes,nexus_private.nx_server_nicknames from public,anon,authenticated;
create function nexus_private.nx_ceo_mode_for(s uuid,u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from nexus_private.nx_ceo_modes m join public.nx_servers v on v.id=m.server_id where m.server_id=s and m.user_id=u and not v.suspended)
$$;
create function nexus_private.nx_ceo_mode_here(s uuid) returns boolean language sql stable security definer set search_path='' as $$
 select nexus_private.nx_platform_owner() and nexus_private.nx_active() and public.nx_mfa_allowed() and nexus_private.nx_ceo_mode_for(s,auth.uid())
$$;
-- Effective staff authority, not ownership. Actual membership role is untouched.
create or replace function nexus_private.nx_role(s uuid) returns text language sql stable security definer set search_path='' as $$
 select case when m.role='owner' then m.role when nexus_private.nx_ceo_mode_here(s) then 'admin' else m.role end
 from public.nx_members m join public.nx_servers v on v.id=m.server_id where m.server_id=s and m.user_id=auth.uid() and not v.suspended
$$;
create or replace function nexus_private.nx_channel_access_for(c uuid,u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select nexus_private.nx_is_active(u) and exists(
 select 1 from public.nx_channels ch join public.nx_servers s on s.id=ch.server_id join public.nx_members m on m.server_id=s.id and m.user_id=u
 where ch.id=c and not s.suspended
 and (not ch.archived or m.role in ('owner','admin') or (nexus_private.nx_ceo_mode_for(s.id,u) and (u is distinct from auth.uid() or public.nx_mfa_allowed())))
 and (not ch.nx_private or m.role in ('owner','admin') or (nexus_private.nx_ceo_mode_for(s.id,u) and (u is distinct from auth.uid() or public.nx_mfa_allowed())) or exists(select 1 from nexus_private.nx_custom_role_members a where a.server_id=ch.server_id and a.user_id=u and a.role_id=any(ch.nx_allowed_roles))))
$$;
create or replace function nexus_private.nx_can_send(c uuid) returns boolean language sql stable security definer set search_path='' as $$
 select nexus_private.nx_can_read(c) and exists(
 select 1 from public.nx_channels ch join public.nx_members m on m.server_id=ch.server_id and m.user_id=auth.uid()
 where ch.id=c and not ch.archived and not nexus_private.nx_timed_out(ch.server_id,auth.uid())
 and (ch.kind='text' or (ch.kind='rules' and nexus_private.nx_role(ch.server_id) in ('owner','admin')))
 and (not ch.nx_read_only or nexus_private.nx_role(ch.server_id) in ('owner','admin') or exists(select 1 from nexus_private.nx_custom_role_members a where a.server_id=ch.server_id and a.user_id=auth.uid() and a.role_id=any(ch.nx_post_roles))))
$$;
-- Protect account-level server membership, role, bans and timeouts even through older RPCs.
create function nexus_private.nx_ceo_protect_target() returns trigger language plpgsql security definer set search_path='' as $$
declare s uuid; u uuid;
begin
 if tg_op='DELETE' then s:=old.server_id;u:=old.user_id;else s:=new.server_id;u:=new.user_id;end if;
 if auth.uid() is not null and auth.uid() is distinct from u and exists(select 1 from public.nx_servers where id=s) then
  perform pg_advisory_xact_lock(hashtextextended('nx-member:'||s::text,0));
  if exists(select 1 from nexus_private.nx_ceo_modes where server_id=s and user_id=u) then raise exception 'This member is on active Nexus moderation duty' using errcode='42501';end if;
 end if;
 if tg_op='DELETE' then return old;end if;return new;
end $$;
create trigger nx_ceo_member_protect before update or delete on public.nx_members for each row execute function nexus_private.nx_ceo_protect_target();
create trigger nx_ceo_ban_protect before insert or update on nexus_private.nx_server_bans for each row execute function nexus_private.nx_ceo_protect_target();
create trigger nx_ceo_timeout_protect before insert or update on nexus_private.nx_server_timeouts for each row execute function nexus_private.nx_ceo_protect_target();
create function nexus_private.nx_ceo_mode_set(p_server uuid,p_enabled boolean,p_reason text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then raise exception 'Verified CEO session required' using errcode='42501';end if;
 if p_enabled is null or coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Enter a moderation reason (3-300 characters)';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-member:'||p_server::text,0));
 if not exists(select 1 from public.nx_servers where id=p_server and (not p_enabled or not suspended)) then raise exception 'Server unavailable';end if;
 if p_enabled then
  delete from nexus_private.nx_server_bans where server_id=p_server and user_id=u;
  delete from nexus_private.nx_server_timeouts where server_id=p_server and user_id=u;
  insert into public.nx_members(server_id,user_id,role) values(p_server,u,'member') on conflict do nothing;
  insert into nexus_private.nx_ceo_modes(server_id,user_id) values(p_server,u) on conflict do nothing;
 else
  delete from nexus_private.nx_ceo_modes where server_id=p_server and user_id=u;
 end if;
 insert into nexus_private.nx_audit(actor,action,target) values(u,'server '||p_server::text||case when p_enabled then ' CEO moderation entered: ' else ' CEO moderation ended: ' end||btrim(p_reason),u);
 return p_server;
end $$;
create function nexus_private.nx_ceo_modes_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then raise exception 'Not permitted' using errcode='42501';end if;
 return coalesce((select jsonb_agg(server_id) from nexus_private.nx_ceo_modes where user_id=auth.uid()),'[]'::jsonb);
end $$;
create function nexus_private.nx_server_member_metadata(p_server uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() or nexus_private.nx_role(p_server) is null then raise exception 'Server unavailable' using errcode='42501';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('user_id',m.user_id,'nickname',n.nickname,'moderating',d.user_id is not null))
 from public.nx_members m left join nexus_private.nx_server_nicknames n using(server_id,user_id) left join nexus_private.nx_ceo_modes d using(server_id,user_id)
 where m.server_id=p_server and (n.user_id is not null or d.user_id is not null)),'[]'::jsonb);
end $$;
create function nexus_private.nx_server_nickname_set(p_server uuid,p_user uuid,p_name text,p_reason text) returns void language plpgsql security definer set search_path='' as $$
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
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'server '||p_server::text||' nickname changed: '||btrim(p_reason),p_user);
end $$;
create function nexus_private.nx_ceo_member_action(p_server uuid,p_user uuid,p_action text,p_minutes integer,p_reason text) returns void language plpgsql security definer set search_path='' as $$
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
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'server '||p_server::text||' CEO '||p_action||': '||btrim(p_reason),p_user);
end $$;
create function public.nx_ceo_mode_set(p_server uuid,p_enabled boolean,p_reason text) returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_ceo_mode_set(p_server,p_enabled,p_reason)$$;
create function public.nx_ceo_modes_list() returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_ceo_modes_list()$$;
create function public.nx_server_member_metadata(p_server uuid) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_server_member_metadata(p_server)$$;
create function public.nx_server_nickname_set(p_server uuid,p_user uuid,p_name text,p_reason text) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_server_nickname_set(p_server,p_user,p_name,p_reason)$$;
create function public.nx_ceo_member_action(p_server uuid,p_user uuid,p_action text,p_minutes integer,p_reason text) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_ceo_member_action(p_server,p_user,p_action,p_minutes,p_reason)$$;
-- Old admin-panel client must not silently join without the new mode.
create or replace function public.nx_platform_join(p_server uuid) returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_ceo_mode_set(p_server,true,'Platform moderation join')$$;
do $grants$
declare f record;
begin
 for f in select p.oid::regprocedure sig,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','nexus_private') and p.proname in ('nx_ceo_mode_for','nx_ceo_mode_here','nx_ceo_protect_target','nx_ceo_mode_set','nx_ceo_modes_list','nx_server_member_metadata','nx_server_nickname_set','nx_ceo_member_action','nx_platform_join') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.sig);
 if f.proname not in ('nx_ceo_mode_for','nx_ceo_mode_here','nx_ceo_protect_target') then execute format('grant execute on function %s to authenticated',f.sig);end if;
 end loop;
end $grants$;
CREATE OR REPLACE FUNCTION public.nx_server_banned_users(p_server uuid)
 RETURNS TABLE(id uuid, username text, reason text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                                begin
                                                                                                                 perform nexus_private.nx_require_active();
                                                                                                                  if coalesce(nexus_private.nx_role(p_server),'')<>'owner' and not nexus_private.nx_ceo_mode_here(p_server) then raise exception 'Not permitted'; end if;
                                                                                                                   return query select p.id,p.username::text,b.reason,b.created_at from nexus_private.nx_server_bans b join public.profiles p on p.id=b.user_id where b.server_id=p_server order by b.created_at desc;
                                                                                                                   end;
                                                                                                                   $function$;
CREATE OR REPLACE FUNCTION public.nx_timeout_list(p_server uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                    begin
                                     perform nexus_private.nx_require_active();
                                      if not coalesce(nexus_private.nx_role(p_server) in ('owner','admin'),false) then raise exception 'Not permitted';end if;
                                       return coalesce((select jsonb_agg(to_jsonb(q) order by q.until_at) from (select t.user_id,p.username,t.until_at,t.reason,m.role from nexus_private.nx_server_timeouts t join public.profiles p on p.id=t.user_id join public.nx_members m on m.server_id=t.server_id and m.user_id=t.user_id where t.server_id=p_server and t.until_at>now() and (nexus_private.nx_role(p_server)='owner' or nexus_private.nx_ceo_mode_here(p_server) or m.role='member') order by t.until_at limit 100) q),'[]'::jsonb);
                                       end $function$;
CREATE OR REPLACE FUNCTION public.nx_custom_roles_assign(p_server uuid, p_user uuid, p_roles uuid[])
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                             begin
                                              perform nexus_private.nx_require_role_owner(p_server); if p_user<>auth.uid() and nexus_private.nx_ceo_mode_for(p_server,p_user) then raise exception 'This member is on active Nexus moderation duty' using errcode='42501';end if;
                                               if not exists(select 1 from public.nx_members where server_id=p_server and user_id=p_user) then raise exception 'Member not found'; end if;
                                                if p_roles is null or cardinality(p_roles)>50 or exists(select 1 from unnest(p_roles) as x(id) where x.id is null or not exists(select 1 from nexus_private.nx_custom_roles r where r.server_id=p_server and r.id=x.id)) then raise exception 'Invalid roles for this server'; end if;
                                                 delete from nexus_private.nx_custom_role_members where server_id=p_server and user_id=p_user;
                                                  insert into nexus_private.nx_custom_role_members(server_id,user_id,role_id) select distinct p_server,p_user,x.id from unnest(p_roles) as x(id);
                                                   insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'custom server roles assigned: '||p_server::text,p_user);
                                                   end;
                                                   $function$;
commit;

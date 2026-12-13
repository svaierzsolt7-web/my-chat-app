-- Nexus 19.0.6: global CEO mode and expiring member invitations.
-- All authorization remains on the database; no grants to anonymous clients.
create table if not exists nexus_private.nx_ceo_global_mode (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled_at timestamptz not null default now()
);
alter table nexus_private.nx_ceo_global_mode enable row level security;
revoke all on nexus_private.nx_ceo_global_mode from public, anon, authenticated;

create or replace function nexus_private.nx_ceo_global_status()
returns boolean language sql stable security definer set search_path to '' as $$
 select nexus_private.nx_active() and exists(select 1 from nexus_private.nx_ceo_global_mode)
$$;
create or replace function nexus_private.nx_ceo_global_set(p_enabled boolean,p_reason text)
returns boolean language plpgsql security definer set search_path to '' as $$
declare u uuid:=auth.uid();
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then
  raise exception 'Verified CEO session required' using errcode='42501';
 end if;
 if p_enabled is null or coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Enter a moderation reason (3-300 characters)';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-ceo-global-mode',0));
 if p_enabled then insert into nexus_private.nx_ceo_global_mode(user_id) values(u) on conflict do nothing;
 else delete from nexus_private.nx_ceo_global_mode where user_id=u;end if;
 insert into nexus_private.nx_audit(actor,action,target) values(u,case when p_enabled then 'CEO global moderation enabled: ' else 'CEO global moderation disabled: ' end||btrim(p_reason),u);
 return p_enabled;
end $$;
create or replace function public.nx_ceo_global_status()
returns boolean language sql stable set search_path to '' as $$select nexus_private.nx_ceo_global_status()$$;
create or replace function public.nx_ceo_global_set(p_enabled boolean,p_reason text)
returns boolean language sql set search_path to '' as $$select nexus_private.nx_ceo_global_set(p_enabled,p_reason)$$;
revoke all on function nexus_private.nx_ceo_global_status(),nexus_private.nx_ceo_global_set(boolean,text),public.nx_ceo_global_status(),public.nx_ceo_global_set(boolean,text) from public, anon, authenticated;
grant execute on function nexus_private.nx_ceo_global_status(),nexus_private.nx_ceo_global_set(boolean,text),public.nx_ceo_global_status(),public.nx_ceo_global_set(boolean,text) to authenticated;

create or replace function nexus_private.nx_ceo_mode_for(s uuid,u uuid)
returns boolean language sql stable security definer set search_path to '' as $$
 select exists(select 1 from public.nx_servers v where v.id=s and not v.suspended and (
 exists(select 1 from nexus_private.nx_ceo_modes m where m.server_id=s and m.user_id=u)
 or (exists(select 1 from nexus_private.nx_ceo_global_mode g where g.user_id=u)
 and exists(select 1 from public.nx_members m where m.server_id=s and m.user_id=u)
 and not exists(select 1 from nexus_private.nx_server_bans b where b.server_id=s and b.user_id=u))))
$$;

create or replace function nexus_private.nx_ceo_protect_target()
returns trigger language plpgsql security definer set search_path to '' as $$
declare s uuid;u uuid;
begin
 if tg_op='DELETE' then s:=old.server_id;u:=old.user_id;else s:=new.server_id;u:=new.user_id;end if;
 if auth.uid() is not null and auth.uid() is distinct from u and exists(select 1 from public.nx_servers where id=s) then
  perform pg_advisory_xact_lock(hashtextextended('nx-member:'||s::text,0));
  if nexus_private.nx_ceo_mode_for(s,u) then raise exception 'This member is on active Nexus moderation duty' using errcode='42501';end if;
 end if;
 if tg_op='DELETE' then return old;end if;return new;
end $$;

create or replace function nexus_private.nx_server_member_metadata(p_server uuid)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() or nexus_private.nx_role(p_server) is null then raise exception 'Server unavailable' using errcode='42501';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('user_id',m.user_id,'nickname',n.nickname,'moderating',nexus_private.nx_ceo_mode_for(p_server,m.user_id)))
 from public.nx_members m left join nexus_private.nx_server_nicknames n using(server_id,user_id)
 where m.server_id=p_server and (n.user_id is not null or nexus_private.nx_ceo_mode_for(p_server,m.user_id))),'[]'::jsonb);
end $$;

create or replace function public.nx_limited_invite_create(p_server uuid,p_hours integer,p_uses integer)
returns uuid language plpgsql security definer set search_path to '' as $$
declare c uuid;r text;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Verified session required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-member:'||p_server::text,0));
 r:=nexus_private.nx_lfg_access(p_server);
 if r not in ('owner','admin','member') or nexus_private.nx_timed_out(p_server,auth.uid()) then raise exception 'Not permitted' using errcode='42501';end if;
 if p_hours is null or p_hours not in (1,6,24,72,168) or p_uses is null or p_uses not between 1 and 100 then raise exception 'Invalid invitation limits';end if;
 if r='member' and (p_hours<>24 or p_uses<>1) then raise exception 'Member invitations must expire in 24 hours and have one use';end if;
 if r='member' and (select count(*) from nexus_private.nx_limited_invites where author=auth.uid() and created_at>now()-interval '1 day')>=10 then raise exception 'Member daily invitation limit reached';end if;
 if (select count(*) from nexus_private.nx_limited_invites where server_id=p_server and created_at>now()-interval '1 day')>=50 or (select count(*) from nexus_private.nx_limited_invites where server_id=p_server)>=500 then raise exception 'Invitation storage or daily limit reached';end if;
 insert into nexus_private.nx_limited_invites(server_id,author,expires_at,max_uses) values(p_server,auth.uid(),now()+make_interval(hours=>p_hours),p_uses) returning code into c;
 return c;
end $$;
revoke all on function public.nx_limited_invite_create(uuid,integer,integer) from public,anon;
grant execute on function public.nx_limited_invite_create(uuid,integer,integer) to authenticated;

-- Nexus platform safety: private storage, public invoker wrappers, owner-gated enforcement.
create table if not exists nexus_private.nx_safety_cases(
 id uuid primary key default gen_random_uuid(), subject_id uuid not null, actor_id uuid not null,
 action text not null check(action in ('rename','clear_avatar','clear_banner','clear_bio','clear_status','warning','violation')),
 reason text not null check(char_length(reason) between 3 and 300), created_at timestamptz not null default now()
);
create index if not exists nx_safety_cases_subject_idx on nexus_private.nx_safety_cases(subject_id,created_at desc);
alter table nexus_private.nx_safety_cases enable row level security;
revoke all on nexus_private.nx_safety_cases from public,anon,authenticated;
create table if not exists nexus_private.nx_support_tickets(
 id uuid primary key default gen_random_uuid(), user_id uuid not null, kind text not null check(kind in ('support','appeal','safety')),
 subject text not null, message text not null, case_id uuid references nexus_private.nx_safety_cases(id),
 state text not null default 'open' check(state in ('open','closed')), response text, resolved_by uuid,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create index if not exists nx_support_tickets_user_idx on nexus_private.nx_support_tickets(user_id,created_at desc);
alter table nexus_private.nx_support_tickets enable row level security;
revoke all on nexus_private.nx_support_tickets from public,anon,authenticated;
create or replace function nexus_private.nx_safety_enforce(p_user uuid, p_action text, p_value text, p_reason text) returns uuid language plpgsql security definer set search_path='' as $fn$ declare v_id uuid; v_reason text:=btrim(coalesce(p_reason,'')); v_value text:=btrim(coalesce(p_value,'')); begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501'; end if;
 if p_user is null or p_user=auth.uid() or not exists(select 1 from public.profiles where id=p_user) then raise exception 'Invalid account'; end if;
 if char_length(v_reason) not between 3 and 300 then raise exception 'Enter a reason of 3–300 characters'; end if;
 case p_action
 when 'rename' then if char_length(v_value) not between 2 and 32 or v_value ~ '[[:cntrl:]]' then raise exception 'Choose a valid name (2–32 characters)'; end if; update public.profiles set username=v_value where id=p_user;
 when 'clear_avatar' then update public.profiles set avatar_data='',avatar_style='initial' where id=p_user; update nexus_private.nx_cosmetics set animated_avatar='',updated_at=now() where user_id=p_user;
 when 'clear_banner' then update nexus_private.nx_cosmetics set banner='',updated_at=now() where user_id=p_user;
 when 'clear_bio' then update public.profiles set bio='' where id=p_user;
 when 'clear_status' then update public.profiles set status_text='' where id=p_user;
 when 'warning' then null;
 when 'violation' then null;
 else raise exception 'Unknown moderation action'; end case;
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason) values(p_user,auth.uid(),p_action,v_reason) returning id into v_id;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'safety '||p_action||': '||v_reason,p_user);
 return v_id;
 end; $fn$;
revoke all on function nexus_private.nx_safety_enforce(uuid,text,text,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_enforce(uuid,text,text,text) to authenticated;
create or replace function public.nx_safety_enforce(p_user uuid, p_action text, p_value text, p_reason text) returns uuid language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_enforce(p_user,p_action,p_value,p_reason) $fn$;
revoke all on function public.nx_safety_enforce(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.nx_safety_enforce(uuid,text,text,text) to authenticated;

create or replace function nexus_private.nx_safety_cases_list(p_user uuid) returns jsonb language plpgsql security definer set search_path='' as $fn$ declare uid uuid:=auth.uid(); begin
 if uid is null or p_user is null or (uid<>p_user and not nexus_private.nx_platform_owner()) then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select id,action,reason,created_at from nexus_private.nx_safety_cases where subject_id=p_user order by created_at desc limit 100) x),'[]'::jsonb);
 end; $fn$;
revoke all on function nexus_private.nx_safety_cases_list(uuid) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_cases_list(uuid) to authenticated;
create or replace function public.nx_safety_cases_list(p_user uuid) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_cases_list(p_user) $fn$;
revoke all on function public.nx_safety_cases_list(uuid) from public,anon,authenticated;
grant execute on function public.nx_safety_cases_list(uuid) to authenticated;

create or replace function nexus_private.nx_support_create(p_kind text, p_subject text, p_message text, p_case uuid) returns uuid language plpgsql security definer set search_path='' as $fn$ declare uid uuid:=auth.uid(); v_id uuid; begin
 if uid is null then raise exception 'Sign in required' using errcode='42501'; end if;
 if p_kind is null or p_kind not in ('support','appeal','safety') or char_length(btrim(coalesce(p_subject,''))) not between 3 and 100 or char_length(btrim(coalesce(p_message,''))) not between 5 and 2000 then raise exception 'Check your subject and message'; end if;
 if p_kind='appeal' and not exists(select 1 from nexus_private.nx_safety_cases where id=p_case and subject_id=uid) then raise exception 'Select one of your own cases'; end if;
 if p_kind<>'appeal' and p_case is not null then raise exception 'Invalid case'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,241));
 if (select count(*) from nexus_private.nx_support_tickets where user_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'Daily ticket limit reached'; end if;
 if p_case is not null and exists(select 1 from nexus_private.nx_support_tickets where user_id=uid and case_id=p_case and state='open') then raise exception 'An appeal is already open'; end if;
 insert into nexus_private.nx_support_tickets(user_id,kind,subject,message,case_id) values(uid,p_kind,btrim(p_subject),btrim(p_message),p_case) returning id into v_id;return v_id;
 end; $fn$;
revoke all on function nexus_private.nx_support_create(text,text,text,uuid) from public,anon,authenticated;
grant execute on function nexus_private.nx_support_create(text,text,text,uuid) to authenticated;
create or replace function public.nx_support_create(p_kind text, p_subject text, p_message text, p_case uuid) returns uuid language sql security invoker set search_path='' as $fn$ select nexus_private.nx_support_create(p_kind,p_subject,p_message,p_case) $fn$;
revoke all on function public.nx_support_create(text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.nx_support_create(text,text,text,uuid) to authenticated;

create or replace function nexus_private.nx_support_list(p_staff boolean) returns jsonb language plpgsql security definer set search_path='' as $fn$ declare uid uuid:=auth.uid(); begin
 if uid is null or p_staff is null or (p_staff and not nexus_private.nx_platform_owner()) then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select id,user_id,kind,subject,message,case_id,state,response,created_at,updated_at from nexus_private.nx_support_tickets where (p_staff or user_id=uid) order by (state='open') desc,created_at desc limit 100) x),'[]'::jsonb);
 end; $fn$;
revoke all on function nexus_private.nx_support_list(boolean) from public,anon,authenticated;
grant execute on function nexus_private.nx_support_list(boolean) to authenticated;
create or replace function public.nx_support_list(p_staff boolean) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_support_list(p_staff) $fn$;
revoke all on function public.nx_support_list(boolean) from public,anon,authenticated;
grant execute on function public.nx_support_list(boolean) to authenticated;

create or replace function nexus_private.nx_support_resolve(p_ticket uuid, p_response text) returns void language plpgsql security definer set search_path='' as $fn$ declare v_target uuid; begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501'; end if;
 if char_length(btrim(coalesce(p_response,''))) not between 3 and 2000 then raise exception 'Enter a response'; end if;
 update nexus_private.nx_support_tickets set state='closed',response=btrim(p_response),updated_at=now(),resolved_by=auth.uid() where id=p_ticket and state='open' returning user_id into v_target;
 if not found then raise exception 'Ticket not found or already closed'; end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'support ticket resolved: '||p_ticket::text,v_target);
 end; $fn$;
revoke all on function nexus_private.nx_support_resolve(uuid,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_support_resolve(uuid,text) to authenticated;
create or replace function public.nx_support_resolve(p_ticket uuid, p_response text) returns void language sql security invoker set search_path='' as $fn$ select nexus_private.nx_support_resolve(p_ticket,p_response) $fn$;
revoke all on function public.nx_support_resolve(uuid,text) from public,anon,authenticated;
grant execute on function public.nx_support_resolve(uuid,text) to authenticated;

create or replace function nexus_private.nx_safety_audit_list(p_offset integer) returns jsonb language plpgsql security definer set search_path='' as $fn$ begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc,x.id desc) from (select id,actor,action,target,created_at from nexus_private.nx_audit order by created_at desc,id desc limit 40 offset greatest(0,least(coalesce(p_offset,0),10000))) x),'[]'::jsonb);
 end; $fn$;
revoke all on function nexus_private.nx_safety_audit_list(integer) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_audit_list(integer) to authenticated;
create or replace function public.nx_safety_audit_list(p_offset integer) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_audit_list(p_offset) $fn$;
revoke all on function public.nx_safety_audit_list(integer) from public,anon,authenticated;
grant execute on function public.nx_safety_audit_list(integer) to authenticated;

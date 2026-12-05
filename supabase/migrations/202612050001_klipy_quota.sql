-- Optional additive V15 quota; review and test before running.
begin;
do $$ begin
 if to_regprocedure('nexus_private.nx_require_active()') is null or to_regprocedure('public.nx_mfa_allowed()') is null then raise exception 'Install prior active-account and V12.4 MFA migrations first';end if;
end $$;
create table if not exists nexus_private.nx_klipy_calls(user_id uuid not null,requested_at timestamptz not null default clock_timestamp());
create index if not exists nx_klipy_calls_at on nexus_private.nx_klipy_calls(requested_at);
alter table nexus_private.nx_klipy_calls enable row level security;
revoke all on table nexus_private.nx_klipy_calls from public,anon,authenticated;
create or replace function public.nx_klipy_quota() returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();t timestamptz;
begin
 if uid is null or not public.nx_mfa_allowed() then raise exception 'Sign in required' using errcode='42501';end if;
 perform nexus_private.nx_require_active();perform pg_catalog.pg_advisory_xact_lock(1498878904,15);t:=clock_timestamp();
 delete from nexus_private.nx_klipy_calls where requested_at<t-interval '1 hour';
 if (select count(*) from nexus_private.nx_klipy_calls)>=80 or (select count(*) from nexus_private.nx_klipy_calls where user_id=uid)>=8 then return null;end if;
 insert into nexus_private.nx_klipy_calls(user_id,requested_at) values(uid,t);return uid;
end $$;
revoke all on function public.nx_klipy_quota() from public,anon,authenticated;
grant execute on function public.nx_klipy_quota() to authenticated;
commit;

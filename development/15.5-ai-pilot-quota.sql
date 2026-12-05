-- Candidate only. Review and test on a non-production database before activation.
begin;
create table if not exists public.nx_ai_pilot_quota (
  utc_day date primary key,
  request_count integer not null check (request_count between 1 and 20)
);
alter table public.nx_ai_pilot_quota enable row level security;
revoke all on table public.nx_ai_pilot_quota from public, anon, authenticated;
grant select,insert,update,delete on table public.nx_ai_pilot_quota to service_role;
create or replace function public.nx_ai_claim_pilot_request()
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare claimed integer;
begin
  insert into public.nx_ai_pilot_quota as q(utc_day,request_count)
  values ((pg_catalog.now() at time zone 'UTC')::date,1)
  on conflict (utc_day) do update set request_count = q.request_count+1
  where q.request_count < 20
  returning request_count into claimed;
  return claimed is not null;
end;
$$;
revoke all on function public.nx_ai_claim_pilot_request() from public, anon, authenticated;
grant execute on function public.nx_ai_claim_pilot_request() to service_role;
commit;

-- Ticket delivery, report outcomes, and private transactional email outbox.
alter table nexus_private.nx_safety_cases drop constraint if exists nx_safety_cases_action_check;
alter table nexus_private.nx_safety_cases add constraint nx_safety_cases_action_check check(action in ('rename','clear_avatar','clear_banner','clear_bio','clear_status','warning','violation','platform_ban','platform_suspend','platform_restore','server_rename','server_kick','server_ban','server_unban','server_timeout','server_timeout_end','server_admin','server_member','case_revoked','appeal_upheld','support_reply','ticket_received','report_reviewed'));
create table if not exists nexus_private.nx_notice_email_outbox(
 case_id uuid primary key references nexus_private.nx_safety_cases(id) on delete cascade,
 state text not null default 'pending' check(state in ('pending','sending','sent','skipped')),
 attempts integer not null default 0, next_attempt timestamptz not null default now(),
 lease uuid, updated_at timestamptz not null default now()
);
alter table nexus_private.nx_notice_email_outbox enable row level security;
revoke all on nexus_private.nx_notice_email_outbox from public,anon,authenticated;
create or replace function nexus_private.nx_queue_notice_email() returns trigger language plpgsql security definer set search_path='' as $fn$
begin
 if new.action<>'ticket_received' then insert into nexus_private.nx_notice_email_outbox(case_id) values(new.id) on conflict do nothing;end if;
 return new;
end $fn$;
revoke all on function nexus_private.nx_queue_notice_email() from public,anon,authenticated;
drop trigger if exists nx_queue_notice_email on nexus_private.nx_safety_cases;
create trigger nx_queue_notice_email after insert on nexus_private.nx_safety_cases for each row execute function nexus_private.nx_queue_notice_email();
create or replace function nexus_private.nx_ticket_notice() returns trigger language plpgsql security definer set search_path='' as $fn$
begin
 if tg_op='INSERT' then
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(new.user_id,new.user_id,'ticket_received','Your request has been received.',jsonb_build_object('ticket_id',new.id,'ticket_subject',new.subject));
 elsif new.state='closed' and old.state is distinct from new.state and new.response is not null and new.resolved_by is not null then
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(new.user_id,new.resolved_by,'support_reply','Nexus Support has responded to your request.',jsonb_build_object('ticket_id',new.id,'ticket_subject',new.subject,'response',new.response,'original_case',new.case_id));
 end if;
 return new;
end $fn$;
revoke all on function nexus_private.nx_ticket_notice() from public,anon,authenticated;
drop trigger if exists nx_ticket_notice on nexus_private.nx_support_tickets;
create trigger nx_ticket_notice after insert or update of state on nexus_private.nx_support_tickets for each row execute function nexus_private.nx_ticket_notice();
-- Backfill old replies without sending historical email or duplicating existing notices.
insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details,created_at)
select t.user_id,t.resolved_by,'support_reply','Nexus Support has responded to your request.',jsonb_build_object('ticket_id',t.id,'ticket_subject',t.subject,'response',t.response,'original_case',t.case_id),t.updated_at from nexus_private.nx_support_tickets t
where t.state='closed' and t.response is not null and t.resolved_by is not null and not exists(select 1 from nexus_private.nx_safety_cases c where c.action='support_reply' and c.details->>'ticket_id'=t.id::text);
update nexus_private.nx_notice_email_outbox o set state='skipped' from nexus_private.nx_safety_cases c where c.id=o.case_id and c.action='support_reply' and c.created_at<now() and o.state='pending';
create or replace function nexus_private.nx_report_notice() returns trigger language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is not null and new.status is distinct from old.status and new.status='resolved' and new.reporter_id is not null then
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(new.reporter_id,auth.uid(),'report_reviewed','Your report has been marked reviewed. This does not disclose another account’s enforcement history.',jsonb_build_object('report_id',new.id));
 end if;return new;
end $fn$;
revoke all on function nexus_private.nx_report_notice() from public,anon,authenticated;
drop trigger if exists nx_report_notice on public.nx_reports;
create trigger nx_report_notice after update of status on public.nx_reports for each row execute function nexus_private.nx_report_notice();
drop trigger if exists nx_user_report_notice on public.nx_user_reports;
create trigger nx_user_report_notice after update of status on public.nx_user_reports for each row execute function nexus_private.nx_report_notice();
-- Worker-only RPCs: no email addresses or queue contents are exposed to app users.
create or replace function public.nx_email_claim() returns jsonb language plpgsql security definer set search_path='' as $fn$
declare outbox jsonb;begin
 if current_setting('request.jwt.claim.role',true) is distinct from 'service_role' and coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception 'Not permitted' using errcode='42501';end if;
 with picked as (select case_id from nexus_private.nx_notice_email_outbox where attempts<8 and ((state='pending' and next_attempt<=now()) or (state='sending' and updated_at<now()-interval '10 minutes')) order by next_attempt limit 10 for update skip locked), claimed as (
 update nexus_private.nx_notice_email_outbox o set state='sending',lease=gen_random_uuid(),attempts=attempts+1,updated_at=now() from picked where o.case_id=picked.case_id returning o.case_id,o.lease)
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'lease',x.lease,'user_id',c.subject_id,'action',c.action)), '[]'::jsonb) into outbox from claimed x join nexus_private.nx_safety_cases c on c.id=x.case_id;
 return outbox;end $fn$;
revoke all on function public.nx_email_claim() from public,anon,authenticated;grant execute on function public.nx_email_claim() to service_role;
create or replace function public.nx_email_finish(p_case uuid,p_lease uuid,p_result text) returns void language plpgsql security definer set search_path='' as $fn$
begin
 if current_setting('request.jwt.claim.role',true) is distinct from 'service_role' and coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception 'Not permitted' using errcode='42501';end if;
 if p_result not in ('sent','skipped','retry') then raise exception 'Invalid result';end if;
 update nexus_private.nx_notice_email_outbox set state=case when p_result='retry' then 'pending' else p_result end,lease=null,next_attempt=now()+interval '15 minutes',updated_at=now() where case_id=p_case and lease=p_lease and state='sending';
end $fn$;
revoke all on function public.nx_email_finish(uuid,uuid,text) from public,anon,authenticated;grant execute on function public.nx_email_finish(uuid,uuid,text) to service_role;

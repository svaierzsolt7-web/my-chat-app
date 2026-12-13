-- Disable moderation/support email only. Authentication email is unaffected.
drop trigger if exists nx_queue_notice_email on nexus_private.nx_safety_cases;
revoke all on function public.nx_email_claim() from public,anon,authenticated,service_role;
revoke all on function public.nx_email_finish(uuid,uuid,text) from public,anon,authenticated,service_role;
update nexus_private.nx_notice_email_outbox set state='skipped',lease=null,updated_at=now() where state in ('pending','sending');
-- Preserve closed requests and link follow-up requests to the original.
alter table nexus_private.nx_support_tickets add column if not exists parent_ticket_id uuid references nexus_private.nx_support_tickets(id);
create index if not exists nx_support_parent_idx on nexus_private.nx_support_tickets(parent_ticket_id);
create or replace function nexus_private.nx_support_followup(p_ticket uuid,p_message text) returns uuid language plpgsql security definer set search_path='' as $fn$
declare t nexus_private.nx_support_tickets%rowtype; uid uuid:=auth.uid(); v_id uuid; msg text:=btrim(coalesce(p_message,''));begin
 if uid is null then raise exception 'Sign in required' using errcode='42501';end if;
 select * into t from nexus_private.nx_support_tickets where id=p_ticket and user_id=uid and state='closed' for update;
 if not found then raise exception 'Closed ticket unavailable' using errcode='42501';end if;
 if char_length(msg) not between 5 and 2000 then raise exception 'Enter a message of 5–2000 characters';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,241));
 if (select count(*) from nexus_private.nx_support_tickets where user_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'Daily ticket limit reached';end if;
 if exists(select 1 from nexus_private.nx_support_tickets where parent_ticket_id=t.id and state='open') then raise exception 'A follow-up is already open';end if;
 insert into nexus_private.nx_support_tickets(user_id,kind,subject,message,parent_ticket_id) values(uid,'support',left('Follow-up: '||t.subject,100),msg,t.id) returning id into v_id;
 return v_id;end $fn$;
revoke all on function nexus_private.nx_support_followup(uuid,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_support_followup(uuid,text) to authenticated;
create or replace function public.nx_support_followup(p_ticket uuid,p_message text) returns uuid language sql security invoker set search_path='' as $fn$ select nexus_private.nx_support_followup(p_ticket,p_message) $fn$;
revoke all on function public.nx_support_followup(uuid,text) from public,anon,authenticated;
grant execute on function public.nx_support_followup(uuid,text) to authenticated;
-- Account-specific inbox counts include older notices beyond the 100-item list.
create or replace function nexus_private.nx_official_counts() returns jsonb language plpgsql security definer set search_path='' as $fn$
begin
 if auth.uid() is null then raise exception 'Sign in required' using errcode='42501';end if;
 return jsonb_build_object('unread',(select count(*) from nexus_private.nx_safety_cases where subject_id=auth.uid() and acknowledged_at is null and revoked_at is null),'open_tickets',(select count(*) from nexus_private.nx_support_tickets where user_id=auth.uid() and state='open'));
end $fn$;
revoke all on function nexus_private.nx_official_counts() from public,anon,authenticated;
grant execute on function nexus_private.nx_official_counts() to authenticated;
create or replace function public.nx_official_counts() returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_official_counts() $fn$;
revoke all on function public.nx_official_counts() from public,anon,authenticated;
grant execute on function public.nx_official_counts() to authenticated;

CREATE OR REPLACE FUNCTION nexus_private.nx_support_list(p_staff boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare uid uuid:=auth.uid(); begin
 if uid is null or p_staff is null or (p_staff and not nexus_private.nx_platform_owner()) then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select id,user_id,kind,subject,message,case_id,state,response,created_at,updated_at,parent_ticket_id from nexus_private.nx_support_tickets where (p_staff or user_id=uid) order by (state='open') desc,created_at desc limit 100) x),'[]'::jsonb);
 end; $function$;

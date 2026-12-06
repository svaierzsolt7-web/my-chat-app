alter table nexus_private.nx_safety_cases add column if not exists revoked_at timestamptz, add column if not exists revocation_reason text, add column if not exists revoked_by uuid;
alter table nexus_private.nx_safety_cases drop constraint if exists nx_safety_cases_action_check;
alter table nexus_private.nx_safety_cases add constraint nx_safety_cases_action_check check(action in ('rename','clear_avatar','clear_banner','clear_bio','clear_status','warning','violation','platform_ban','platform_suspend','platform_restore','server_rename','server_kick','server_ban','server_unban','server_timeout','server_timeout_end','server_admin','server_member','case_revoked','appeal_upheld'));
CREATE OR REPLACE FUNCTION nexus_private.nx_safety_cases_list(p_user uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare uid uuid:=auth.uid(); begin
 if uid is null or p_user is null or (uid<>p_user and not nexus_private.nx_platform_owner()) then raise exception 'Not permitted' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select id,action,reason,created_at,details,revoked_at,revocation_reason from nexus_private.nx_safety_cases where subject_id=p_user order by created_at desc limit 100) x),'[]'::jsonb);
 end; $function$;
CREATE OR REPLACE FUNCTION nexus_private.nx_notice_list(p_unread boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ begin if auth.uid() is null then raise exception 'Sign in required' using errcode='42501';end if; return coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (select id,action,reason,details,created_at,acknowledged_at,revoked_at,revocation_reason from nexus_private.nx_safety_cases where subject_id=auth.uid() and (not coalesce(p_unread,false) or (acknowledged_at is null and revoked_at is null)) order by created_at desc limit 100) q),'[]'::jsonb);end; $function$;
CREATE OR REPLACE FUNCTION nexus_private.nx_support_create(p_kind text, p_subject text, p_message text, p_case uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare uid uuid:=auth.uid(); v_id uuid; begin
 if uid is null then raise exception 'Sign in required' using errcode='42501'; end if;
 if p_kind is null or p_kind not in ('support','appeal','safety') or char_length(btrim(coalesce(p_subject,''))) not between 3 and 100 or char_length(btrim(coalesce(p_message,''))) not between 5 and 2000 then raise exception 'Check your subject and message'; end if;
 if p_kind='appeal' and not exists(select 1 from nexus_private.nx_safety_cases where id=p_case and subject_id=uid and revoked_at is null and action not in ('case_revoked','platform_restore','server_unban','server_timeout_end')) then raise exception 'Select one of your own cases'; end if;
 if p_kind<>'appeal' and p_case is not null then raise exception 'Invalid case'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,241));
 if (select count(*) from nexus_private.nx_support_tickets where user_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'Daily ticket limit reached'; end if;
 if p_case is not null and exists(select 1 from nexus_private.nx_support_tickets where user_id=uid and case_id=p_case and state='open') then raise exception 'An appeal is already open'; end if;
 insert into nexus_private.nx_support_tickets(user_id,kind,subject,message,case_id) values(uid,p_kind,btrim(p_subject),btrim(p_message),p_case) returning id into v_id;return v_id;
 end; $function$;
create or replace function nexus_private.nx_safety_revoke(p_case uuid,p_reason text) returns jsonb language plpgsql security definer set search_path='' as $fn$ declare c nexus_private.nx_safety_cases%rowtype; v_reason text:=btrim(coalesce(p_reason,'')); outcome text:='Case revoked. No automatic content restoration.'; n integer:=0; s uuid; v_id uuid; begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;
 if char_length(v_reason) not between 3 and 300 then raise exception 'Enter a reason (3–300 characters)';end if;
 select * into c from nexus_private.nx_safety_cases where id=p_case for update;
 if not found or c.subject_id=auth.uid() or c.revoked_at is not null or c.action in ('case_revoked','platform_restore','server_unban','server_timeout_end') then raise exception 'Case unavailable for revocation';end if;
 if c.action in ('platform_ban','platform_suspend') then
  perform pg_advisory_xact_lock(hashtextextended(c.subject_id::text,812));
  delete from nexus_private.nx_account_bans where user_id=c.subject_id and actor=c.actor_id and created_at=c.created_at and reason=c.reason;
  get diagnostics n=row_count;outcome:=case when n>0 then 'Matching platform restriction removed.' else 'Matching restriction no longer exists or was replaced; other restrictions were not changed.' end;
 elsif c.action in ('server_ban','server_timeout','server_rename','server_kick','server_admin','server_member') then
  s:=nullif(c.details->>'server_id','')::uuid;
  if s is not null then perform pg_advisory_xact_lock(hashtextextended('nx-member:'||s::text,0));end if;
  if c.action='server_ban' then
   delete from nexus_private.nx_server_bans where server_id=s and user_id=c.subject_id and actor=c.actor_id and reason=c.reason and created_at=c.created_at;
   get diagnostics n=row_count;outcome:=case when n>0 then 'Matching server ban removed. The member may rejoin if eligible.' else 'No matching server ban removed; newer restrictions remain intact.' end;
  elsif c.action='server_timeout' then
   delete from nexus_private.nx_server_timeouts where server_id=s and user_id=c.subject_id and actor=c.actor_id and reason=c.reason and until_at=(c.details->>'until_at')::timestamptz;
   get diagnostics n=row_count;outcome:=case when n>0 then 'Matching server timeout removed.' else 'No matching server timeout removed; newer restrictions remain intact.' end;
  else outcome:='Case revoked. Server membership, role or nickname requires manual correction.';end if;
 elsif c.action='rename' then
  if char_length(coalesce(c.details->>'old_name','')) between 2 and 32 and not exists(select 1 from nexus_private.nx_safety_cases x where x.subject_id=c.subject_id and x.action='rename' and x.created_at>c.created_at) then
   update public.profiles set username=c.details->>'old_name' where id=c.subject_id and username=c.details->>'new_name';
   get diagnostics n=row_count;
  end if;
  outcome:=case when n>0 then 'Previous display name restored.' else 'Case revoked. Display name unchanged because previous data is unavailable or the name has since changed.' end;
 elsif c.action in ('warning','violation') then outcome:='Warning or violation removed from active account standing.';
 elsif c.action in ('clear_avatar','clear_banner','clear_bio','clear_status') then outcome:='Case revoked. Removed profile content is not retained for restoration; the user can upload or enter a replacement.';end if;
 update nexus_private.nx_safety_cases set revoked_at=now(),revocation_reason=v_reason,revoked_by=auth.uid(),acknowledged_at=coalesce(acknowledged_at,now()) where id=c.id;
 insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(c.subject_id,auth.uid(),'case_revoked',v_reason,jsonb_build_object('original_case',c.id,'original_action',c.action,'outcome',outcome)) returning id into v_id;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'revoked case '||c.id::text||': '||v_reason,c.subject_id);
 return jsonb_build_object('id',v_id,'outcome',outcome);
 end; $fn$;
revoke all on function nexus_private.nx_safety_revoke(uuid,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_revoke(uuid,text) to authenticated;
create or replace function public.nx_safety_revoke(p_case uuid,p_reason text) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_revoke(p_case,p_reason) $fn$;
revoke all on function public.nx_safety_revoke(uuid,text) from public,anon,authenticated;
grant execute on function public.nx_safety_revoke(uuid,text) to authenticated;
create or replace function nexus_private.nx_safety_review_appeal(p_ticket uuid,p_overturn boolean,p_reason text) returns jsonb language plpgsql security definer set search_path='' as $fn$ declare t nexus_private.nx_support_tickets%rowtype; v jsonb; msg text:=btrim(coalesce(p_reason,'')); begin
 perform nexus_private.nx_require_active();if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;
 if p_overturn is null or char_length(msg) not between 3 and 300 then raise exception 'Enter a decision reason (3–300 characters)';end if;
 select * into t from nexus_private.nx_support_tickets where id=p_ticket and kind='appeal' and state='open' for update;
 if not found or t.case_id is null then raise exception 'Open appeal unavailable';end if;
 if p_overturn then
  if exists(select 1 from nexus_private.nx_safety_cases where id=t.case_id and revoked_at is not null) then v:=jsonb_build_object('outcome','Case already revoked.');
  else v:=nexus_private.nx_safety_revoke(t.case_id,msg);end if;
 else
  if exists(select 1 from nexus_private.nx_safety_cases where id=t.case_id and revoked_at is not null) then raise exception 'Case is already revoked; approve the appeal instead';end if;
  v:=jsonb_build_object('outcome','Original decision upheld.');
 end if;
 perform nexus_private.nx_support_resolve(p_ticket,(case when p_overturn then 'Appeal approved: ' else 'Appeal denied: ' end)||msg||' — '||(v->>'outcome'));
 if not p_overturn then insert into nexus_private.nx_safety_cases(subject_id,actor_id,action,reason,details) values(t.user_id,auth.uid(),'appeal_upheld',msg,jsonb_build_object('original_case',t.case_id,'outcome',v->>'outcome'));end if;
 return v;end; $fn$;
revoke all on function nexus_private.nx_safety_review_appeal(uuid,boolean,text) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_review_appeal(uuid,boolean,text) to authenticated;
create or replace function public.nx_safety_review_appeal(p_ticket uuid,p_overturn boolean,p_reason text) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_review_appeal(p_ticket,p_overturn,p_reason) $fn$;
revoke all on function public.nx_safety_review_appeal(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.nx_safety_review_appeal(uuid,boolean,text) to authenticated;
create or replace function nexus_private.nx_safety_case_queue(p_offset integer,p_revoked boolean) returns jsonb language plpgsql security definer set search_path='' as $fn$ begin perform nexus_private.nx_require_active();if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc,x.id desc) from (select c.id,c.subject_id,c.action,c.reason,c.created_at,c.revoked_at,c.revocation_reason,p.username from nexus_private.nx_safety_cases c left join public.profiles p on p.id=c.subject_id where c.action not in ('case_revoked','appeal_upheld','platform_restore','server_unban','server_timeout_end') and (p_revoked is null or (c.revoked_at is not null)=p_revoked) order by c.created_at desc,c.id desc limit 40 offset greatest(0,least(coalesce(p_offset,0),10000))) x),'[]'::jsonb);end; $fn$;
revoke all on function nexus_private.nx_safety_case_queue(integer,boolean) from public,anon,authenticated;
grant execute on function nexus_private.nx_safety_case_queue(integer,boolean) to authenticated;
create or replace function public.nx_safety_case_queue(p_offset integer,p_revoked boolean) returns jsonb language sql security invoker set search_path='' as $fn$ select nexus_private.nx_safety_case_queue(p_offset,p_revoked) $fn$;
revoke all on function public.nx_safety_case_queue(integer,boolean) from public,anon,authenticated;
grant execute on function public.nx_safety_case_queue(integer,boolean) to authenticated;
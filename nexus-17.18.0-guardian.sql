-- Nexus Guardian: reporter-selected, bounded context for existing reports.
begin;
create table nexus_private.nx_guardian_context (
 id uuid primary key default gen_random_uuid(),
 server_report uuid unique references public.nx_reports(id) on delete cascade,
 user_report uuid unique references public.nx_user_reports(id) on delete cascade,
 kind text not null check(kind in ('server','dm','group')),
 anchor uuid not null,
 evidence jsonb not null check(jsonb_typeof(evidence)='array' and jsonb_array_length(evidence) between 1 and 6),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '30 days'),
 check ((server_report is not null and user_report is null and kind='server') or (server_report is null and user_report is not null and kind in ('dm','group')))
);
create index nx_guardian_context_expiry on nexus_private.nx_guardian_context(expires_at);
alter table nexus_private.nx_guardian_context enable row level security;
revoke all on nexus_private.nx_guardian_context from public,anon,authenticated;

-- Only messages the reporter can currently read. At most three either side, within 15 minutes.
create function nexus_private.nx_guardian_candidates(p_kind text,p_message uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope_id uuid; author uuid; anchor_at timestamptz; evidence jsonb;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete account authentication first' using errcode='42501';end if;
 case p_kind
 when 'server' then
  select channel_id,user_id,created_at into scope_id,author,anchor_at from public.nx_messages where id=p_message;
 when 'dm' then
  select friendship_id,sender_id,created_at into scope_id,author,anchor_at from public.nx_dm_messages where id=p_message;
 when 'group' then
  select group_id,sender_id,created_at into scope_id,author,anchor_at from nexus_private.nx_gmsg where id=p_message;
 else raise exception 'Conversation unavailable' using errcode='42501';
 end case;
 if scope_id is null or author=auth.uid() or not coalesce(nexus_private.nx_maccess(p_kind,scope_id,false),false) then raise exception 'Message unavailable' using errcode='42501';end if;
 with candidates as not materialized (
  select m.id,m.user_id as author_id,m.body,m.created_at,m.edited_at,(m.attachment is not null or m.image_data<>'') as has_attachment
  from public.nx_messages m where p_kind='server' and m.channel_id=scope_id
  union all
  select m.id,m.sender_id,m.body,m.created_at,m.edited_at,(m.attachment is not null or m.image_data<>'')
  from public.nx_dm_messages m where p_kind='dm' and m.friendship_id=scope_id
  union all
  select m.id,m.sender_id,m.body,m.created_at,m.edited_at,(m.attachment is not null)
  from nexus_private.nx_gmsg m where p_kind='group' and m.group_id=scope_id
 ), nearest as (
  (select * from candidates where (created_at,id)<(anchor_at,p_message) and created_at>=anchor_at-interval '15 minutes' order by created_at desc,id desc limit 3)
  union all
  (select * from candidates where (created_at,id)>(anchor_at,p_message) and created_at<=anchor_at+interval '15 minutes' order by created_at,id limit 3)
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'author_id',x.author_id,'author_name',coalesce(p.username,'Former member'),'body',left(x.body,10000),'created_at',x.created_at,'edited_at',x.edited_at,'has_attachment',x.has_attachment) order by x.created_at,x.id),'[]'::jsonb)
 into evidence from nearest x left join public.profiles p on p.id=x.author_id;
 return jsonb_build_object('scope',scope_id,'author',author,'items',evidence);
end $$;

create function nexus_private.nx_guardian_report(p_kind text,p_message uuid,p_reason text,p_ids uuid[])
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); snapshot jsonb; selected jsonb; scope_id uuid; author uuid; rid uuid;
begin
 perform nexus_private.nx_require_active();
 if p_reason is null or char_length(btrim(p_reason)) not between 3 and 480 or p_ids is null or cardinality(p_ids) not between 1 and 6 or (select count(distinct x) from unnest(p_ids) x)<>cardinality(p_ids) then raise exception 'Choose 1–6 messages and enter a reason';end if;
 -- Serialize reports by the same account and count both legacy report tables.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('nx_guardian:'||uid::text,0));
 if (select count(*) from public.nx_reports where reporter_id=uid and created_at>now()-interval '1 day')+(select count(*) from public.nx_user_reports where reporter_id=uid and created_at>now()-interval '1 day')>=20 then raise exception 'Daily report limit reached';end if;
 snapshot:=nexus_private.nx_guardian_candidates(p_kind,p_message);
 scope_id:=(snapshot->>'scope')::uuid;author:=(snapshot->>'author')::uuid;
 select coalesce(jsonb_agg(x.value order by x.ord),'[]'::jsonb) into selected
 from jsonb_array_elements(snapshot->'items') with ordinality x(value,ord)
 where (x.value->>'id')::uuid=any(p_ids);
 if jsonb_array_length(selected)<>cardinality(p_ids) then raise exception 'Context changed or is unavailable. Reload and select again.';end if;
 case p_kind
 when 'server' then
  insert into public.nx_reports(server_id,message_id,reporter_id,author_id,excerpt,reason,image_data)
  select c.server_id,m.id,uid,m.user_id,m.body,btrim(p_reason),m.image_data from public.nx_messages m join public.nx_channels c on c.id=m.channel_id where m.id=p_message and m.channel_id=scope_id and m.user_id=author and nexus_private.nx_can_read(m.channel_id)
  on conflict(message_id,reporter_id) do nothing returning id into rid;
 when 'dm' then
  insert into public.nx_user_reports(reporter_id,target_id,target_name,reason,dm_id,excerpt,image_data)
  select uid,m.sender_id,p.username,btrim(p_reason),m.id,m.body,m.image_data from public.nx_dm_messages m join public.profiles p on p.id=m.sender_id where m.id=p_message and m.friendship_id=scope_id and m.sender_id=author and nexus_private.nx_dm_allowed(m.friendship_id)
  returning id into rid;
 when 'group' then
  insert into public.nx_user_reports(reporter_id,target_id,target_name,reason,excerpt,image_data)
  select uid,m.sender_id,p.username,'Group message: '||btrim(p_reason),m.body,'' from nexus_private.nx_gmsg m join public.profiles p on p.id=m.sender_id where m.id=p_message and m.group_id=scope_id and m.sender_id=author and nexus_private.nx_gjoined(m.group_id)
  returning id into rid;
 end case;
 if rid is null then raise exception 'Message unavailable or already reported';end if;
 insert into nexus_private.nx_guardian_context(server_report,user_report,kind,anchor,evidence)
 values(case when p_kind='server' then rid end,case when p_kind<>'server' then rid end,p_kind,p_message,selected);
 return rid;
end $$;

-- Additional context is never returned from the ordinary report listing.
-- Only the platform owner, with an AAL2 token and a live session, can open it.
create function nexus_private.nx_guardian_require_reviewer()
returns void language plpgsql stable security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or coalesce(auth.jwt()->>'aal','')<>'aal2' or not exists(
  select 1 from auth.sessions s where s.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now())
 ) then raise exception 'Guardian evidence requires the platform owner and a current two-factor authenticated session' using errcode='42501';end if;
end $$;

create function nexus_private.nx_guardian_read(p_report uuid,p_server boolean,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 perform nexus_private.nx_guardian_require_reviewer();
 if p_report is null or p_server is null or p_reason is null or char_length(btrim(p_reason)) not between 3 and 300 then raise exception 'Enter a case-specific reason (3–300 characters)';end if;
 -- Lock the report first; closing waits for this request, or this request sees a closed report.
 if p_server then
  perform 1 from public.nx_reports where id=p_report and status='open' for update;
 else
  perform 1 from public.nx_user_reports where id=p_report and status='open' for update;
 end if;
 if not found then raise exception 'This report is not open or is unavailable';end if;
 select jsonb_build_object('kind',c.kind,'anchor',c.anchor,'items',c.evidence,'captured_at',c.created_at,'expires_at',c.expires_at) into result
 from nexus_private.nx_guardian_context c where c.expires_at>now() and ((p_server and c.server_report=p_report) or (not p_server and c.user_report=p_report));
 if result is null then return jsonb_build_object('items','[]'::jsonb);end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'Guardian context viewed: '||btrim(p_reason),p_report);
 return result;
end $$;

create function nexus_private.nx_guardian_drop_closed()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='resolved' and old.status is distinct from new.status then
  if tg_table_name='nx_reports' then delete from nexus_private.nx_guardian_context where server_report=new.id;
  else delete from nexus_private.nx_guardian_context where user_report=new.id;end if;
 end if;
 return new;
end $$;
create trigger nx_guardian_close_server after update of status on public.nx_reports for each row execute function nexus_private.nx_guardian_drop_closed();
create trigger nx_guardian_close_user after update of status on public.nx_user_reports for each row execute function nexus_private.nx_guardian_drop_closed();

-- Existing scheduler removes expired context daily; access expires exactly at the deadline.
select cron.schedule('nexus-guardian-context-expiry','17 3 * * *',$job$delete from nexus_private.nx_guardian_context where expires_at<=now()$job$);

create function public.nx_guardian_candidates(p_kind text,p_message uuid)
returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_guardian_candidates(p_kind,p_message)-'scope'-'author'$$;
create function public.nx_guardian_report(p_kind text,p_message uuid,p_reason text,p_ids uuid[])
returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_guardian_report(p_kind,p_message,p_reason,p_ids)$$;
create function public.nx_guardian_read(p_report uuid,p_server boolean,p_reason text)
returns jsonb language sql security invoker set search_path='' as $$select nexus_private.nx_guardian_read(p_report,p_server,p_reason)$$;
do $$declare s text; f text; begin
 foreach s in array array['nexus_private','public'] loop
 foreach f in array array['nx_guardian_candidates(text,uuid)','nx_guardian_report(text,uuid,text,uuid[])','nx_guardian_read(uuid,boolean,text)'] loop
 execute 'revoke all on function '||quote_ident(s)||'.'||f||' from public,anon,authenticated';
 execute 'grant execute on function '||quote_ident(s)||'.'||f||' to authenticated';
 end loop;end loop;
end$$;
revoke all on function nexus_private.nx_guardian_require_reviewer() from public,anon,authenticated;
revoke all on function nexus_private.nx_guardian_drop_closed() from public,anon,authenticated;
commit;

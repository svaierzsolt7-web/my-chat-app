-- Nexus 18.0: immutable bot submissions, owner review, no execution or installation.
begin;
create table nexus_private.nx_developer_submissions (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 title text not null check(char_length(btrim(title)) between 3 and 60),
 summary text not null check(char_length(btrim(summary)) between 10 and 1000),
 mode text not null check(mode in ('visual','code')),
 source text not null check(char_length(source) between 1 and 12000),
 permissions text[] not null default '{}' check(cardinality(permissions)<=5 and permissions <@ array['read_channel','send_message','manage_messages','manage_roles','read_members']::text[]),
 status text not null default 'submitted' check(status in ('submitted','approved','declined','withdrawn')),
 decision text not null default '' check(char_length(decision)<=500),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index nx_dev_author_idx on nexus_private.nx_developer_submissions(author_id,created_at desc);
create index nx_dev_status_idx on nexus_private.nx_developer_submissions(status,created_at desc);
alter table nexus_private.nx_developer_submissions enable row level security;
revoke all on nexus_private.nx_developer_submissions from public,anon,authenticated;

create function nexus_private.nx_dev_submit(p_title text,p_summary text,p_mode text,p_source text,p_permissions text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); item uuid; spec jsonb;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete account authentication first' using errcode='42501'; end if;
 if p_title is null or char_length(btrim(p_title)) not between 3 and 60 or p_summary is null or char_length(btrim(p_summary)) not between 10 and 1000 or p_mode is null or p_mode not in ('visual','code') or p_source is null or char_length(btrim(p_source)) not between 1 and 12000 or p_permissions is null or cardinality(p_permissions)>5 or array_position(p_permissions,null) is not null or not (p_permissions <@ array['read_channel','send_message','manage_messages','manage_roles','read_members']::text[]) or (select count(distinct x) from unnest(p_permissions) x)<>cardinality(p_permissions) then raise exception 'Invalid submission';end if;
 if p_mode='visual' then
  begin spec:=p_source::jsonb; exception when others then raise exception 'Invalid visual rule';end;
  if jsonb_typeof(spec) is distinct from 'object' then raise exception 'Invalid visual rule';end if;
  if (spec-'trigger'-'match'-'response')<>'{}'::jsonb or coalesce(spec->>'trigger','') not in ('keyword','command','member_join') or jsonb_typeof(spec->'match') is distinct from 'string' or jsonb_typeof(spec->'response') is distinct from 'string' or char_length(spec->>'match')>100 or char_length(btrim(spec->>'response')) not between 1 and 1000 or (spec->>'trigger'<>'member_join' and char_length(btrim(spec->>'match'))<1) or not ('send_message'=any(p_permissions)) or (spec->>'trigger'<>'member_join' and not ('read_channel'=any(p_permissions))) then raise exception 'Invalid visual rule or missing declared permission';end if;
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('nx_dev:'||uid::text,0));
 if (select count(*) from nexus_private.nx_developer_submissions where author_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'Maximum five submissions per 24 hours';end if;
 if (select count(*) from nexus_private.nx_developer_submissions where author_id=uid)>=100 then raise exception 'Submission limit reached; contact support';end if;
 insert into nexus_private.nx_developer_submissions(author_id,title,summary,mode,source,permissions) values(uid,btrim(p_title),btrim(p_summary),p_mode,p_source,p_permissions) returning id into item;
 return item;
end $$;

create function nexus_private.nx_dev_list(p_queue boolean,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); own boolean:=nexus_private.nx_platform_owner(); rows jsonb;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete account authentication first' using errcode='42501';end if;
 if p_queue is null or p_offset is null or p_offset<0 or p_offset>5000 then raise exception 'Invalid page';end if;
 if p_queue and not own then raise exception 'Owner only' using errcode='42501';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id desc),'[]'::jsonb) into rows from (
 select s.id,s.title,s.summary,s.mode,s.permissions,s.status,s.decision,s.created_at,s.updated_at,coalesce(p.username,'Former member') as author_name
 from nexus_private.nx_developer_submissions s left join public.profiles p on p.id=s.author_id
 where (p_queue and s.status='submitted') or (not p_queue and s.author_id=uid)
 order by s.created_at desc,s.id desc limit 25 offset p_offset
 )q;
 return jsonb_build_object('owner',own,'items',rows);
end $$;

create function nexus_private.nx_dev_detail(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rowdata nexus_private.nx_developer_submissions%rowtype;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete account authentication first' using errcode='42501';end if;
 select * into rowdata from nexus_private.nx_developer_submissions where id=p_id and (author_id=uid or (nexus_private.nx_platform_owner() and status='submitted'));
 if not found then raise exception 'Submission unavailable' using errcode='42501';end if;
 if rowdata.author_id<>uid then insert into nexus_private.nx_audit(actor,action,target) values(uid,'Developer submission viewed',p_id);end if;
 return to_jsonb(rowdata)-'author_id';
end $$;

create function nexus_private.nx_dev_decide(p_id uuid,p_status text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then raise exception 'Owner authentication required' using errcode='42501';end if;
 if p_status is null or p_status not in ('approved','declined') or p_reason is null or char_length(btrim(p_reason)) not between 3 and 500 then raise exception 'Select a decision and provide a reason';end if;
 update nexus_private.nx_developer_submissions set status=p_status,decision=btrim(p_reason),updated_at=now() where id=p_id and status='submitted';
 if not found then raise exception 'Submission is no longer awaiting review';end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'Developer submission '||p_status,p_id);
end $$;

create function nexus_private.nx_dev_withdraw(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete account authentication first' using errcode='42501';end if;
 update nexus_private.nx_developer_submissions set status='withdrawn',updated_at=now() where id=p_id and author_id=auth.uid() and status='submitted';
 if not found then raise exception 'Submission unavailable or already reviewed';end if;
end $$;

create function public.nx_dev_submit(p_title text,p_summary text,p_mode text,p_source text,p_permissions text[])
returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_dev_submit(p_title,p_summary,p_mode,p_source,p_permissions)$$;
create function public.nx_dev_list(p_queue boolean,p_offset integer)
returns jsonb language sql security invoker set search_path='' as $$select nexus_private.nx_dev_list(p_queue,p_offset)$$;
create function public.nx_dev_detail(p_id uuid)
returns jsonb language sql security invoker set search_path='' as $$select nexus_private.nx_dev_detail(p_id)$$;
create function public.nx_dev_decide(p_id uuid,p_status text,p_reason text)
returns void language sql security invoker set search_path='' as $$select nexus_private.nx_dev_decide(p_id,p_status,p_reason)$$;
create function public.nx_dev_withdraw(p_id uuid)
returns void language sql security invoker set search_path='' as $$select nexus_private.nx_dev_withdraw(p_id)$$;
do $$declare s text; f text; begin
 foreach s in array array['nexus_private','public'] loop
 foreach f in array array['nx_dev_submit(text,text,text,text,text[])','nx_dev_list(boolean,integer)','nx_dev_detail(uuid)','nx_dev_decide(uuid,text,text)','nx_dev_withdraw(uuid)'] loop
 execute 'revoke all on function '||quote_ident(s)||'.'||f||' from public,anon,authenticated';
 execute 'grant execute on function '||quote_ident(s)||'.'||f||' to authenticated';
 end loop;end loop;
end $$;
commit;
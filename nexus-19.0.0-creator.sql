-- Free creator catalogue: only explicitly shared, approved visual bot designs.
begin;
create table nexus_private.nx_creator_listings(
 submission_id uuid primary key references nexus_private.nx_developer_submissions(id) on delete cascade,
 published_at timestamptz not null default now()
);
alter table nexus_private.nx_creator_listings enable row level security;
revoke all on nexus_private.nx_creator_listings from public,anon,authenticated;
create function nexus_private.nx_creator_publish(p_id uuid,p_publish boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete authentication first' using errcode='42501';end if;
 if p_publish is null or p_id is null then raise exception 'Invalid listing';end if;
 if p_publish then
  perform 1 from nexus_private.nx_developer_submissions where id=p_id and author_id=auth.uid() and status='approved' and mode='visual' for update;
  if not found then raise exception 'Only your approved visual designs can be published' using errcode='42501';end if;
  insert into nexus_private.nx_creator_listings(submission_id) values(p_id) on conflict do nothing;
 else
  delete from nexus_private.nx_creator_listings l where l.submission_id=p_id and (nexus_private.nx_platform_owner() or exists(select 1 from nexus_private.nx_developer_submissions s where s.id=p_id and s.author_id=auth.uid()));
  if not found then raise exception 'Listing unavailable' using errcode='42501';end if;
 end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),case when p_publish then 'Creator listing published' else 'Creator listing removed' end,p_id);
end $$;
create function nexus_private.nx_creator_list(p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare rows jsonb;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete authentication first' using errcode='42501';end if;
 if p_offset is null or p_offset<0 or p_offset>5000 then raise exception 'Invalid page';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.published_at desc,q.id desc),'[]'::jsonb) into rows from (
 select s.id,s.title,s.summary,s.permissions,s.source as visual_rule,l.published_at,coalesce(p.username,'Member') as creator,s.author_id=auth.uid() as mine
 from nexus_private.nx_creator_listings l join nexus_private.nx_developer_submissions s on s.id=l.submission_id left join public.profiles p on p.id=s.author_id
 where s.status='approved' and s.mode='visual' and nexus_private.nx_is_active(s.author_id)
 order by l.published_at desc,s.id desc limit 25 offset p_offset
 )q;
 return rows;
end $$;
create function public.nx_creator_publish(p_id uuid,p_publish boolean) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_creator_publish(p_id,p_publish)$$;
create function public.nx_creator_list(p_offset integer) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_creator_list(p_offset)$$;
do $$declare s text;f text;begin
 foreach s in array array['public','nexus_private'] loop
 foreach f in array array['nx_creator_publish(uuid,boolean)','nx_creator_list(integer)'] loop
 execute 'revoke all on function '||quote_ident(s)||'.'||f||' from public,anon,authenticated';
 execute 'grant execute on function '||quote_ident(s)||'.'||f||' to authenticated';
 end loop;end loop;
end $$;
commit;
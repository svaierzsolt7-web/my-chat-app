-- Nexus 17.17.0: platform-wide suggestions, private ballots and public decisions.
-- No changes to chat, server permissions, or existing records.
begin;
create table nexus_private.nx_feedback_items (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 3 and 100),
 detail text not null check (char_length(btrim(detail)) between 10 and 1500),
 category text not null check (category in ('feature','bug','accessibility','design','other')),
 status text not null default 'open' check (status in ('open','planned','in_progress','testing','completed','declined','hidden','withdrawn')),
 decision text not null default '' check (char_length(decision)<=1000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index nx_feedback_author_created on nexus_private.nx_feedback_items(author_id,created_at desc);
create index nx_feedback_status_created on nexus_private.nx_feedback_items(status,created_at desc);
create table nexus_private.nx_feedback_votes (
 item_id uuid not null references nexus_private.nx_feedback_items(id) on delete cascade,
 voter_id uuid not null references auth.users(id) on delete cascade,
 vote smallint not null check (vote in (-1,1)),
 primary key(item_id,voter_id)
);
create index nx_feedback_voter on nexus_private.nx_feedback_votes(voter_id);
alter table nexus_private.nx_feedback_items enable row level security;
alter table nexus_private.nx_feedback_votes enable row level security;
revoke all on nexus_private.nx_feedback_items,nexus_private.nx_feedback_votes from public,anon,authenticated;

create function nexus_private.nx_feedback_list(p_filter text,p_sort text,p_query text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); own boolean:=nexus_private.nx_platform_owner(); result jsonb;
begin
 perform nexus_private.nx_require_active();
 if p_filter is null or p_filter not in ('all','roadmap','open','planned','in_progress','testing','completed','declined','hidden','withdrawn') then raise exception 'Invalid filter'; end if;
 if p_sort is null or p_sort not in ('new','votes') or p_offset is null or p_offset<0 or p_offset>5000 then raise exception 'Invalid page'; end if;
 if p_filter='hidden' and not own then raise exception 'Owner only' using errcode='42501';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by case when p_sort='votes' then q.yes_count-q.no_count else 0 end desc,q.created_at desc,q.id desc),'[]'::jsonb)
 into result from (
  select i.id,i.title,i.detail,i.category,i.status,i.decision,i.created_at,i.updated_at,
    coalesce(p.username,'Former member') as author_name,i.author_id=uid as mine,
    coalesce(v.yes_count,0) as yes_count,coalesce(v.no_count,0) as no_count,coalesce(v.my_vote,0) as my_vote
  from nexus_private.nx_feedback_items i
  left join public.profiles p on p.id=i.author_id
  left join lateral (
    select count(*) filter(where x.vote=1) as yes_count,count(*) filter(where x.vote=-1) as no_count,
      max(x.vote) filter(where x.voter_id=uid) as my_vote from nexus_private.nx_feedback_votes x where x.item_id=i.id
  ) v on true
  where (i.status not in ('hidden','withdrawn') or (i.status='hidden' and own and p_filter='hidden') or (i.status='withdrawn' and (own or i.author_id=uid) and p_filter='withdrawn'))
   and (p_filter='all' or (p_filter='roadmap' and i.status in ('planned','in_progress','testing','completed')) or i.status=p_filter)
   and (coalesce(p_query,'')='' or strpos(lower(i.title||' '||i.detail||' '||i.category),lower(left(p_query,100)))>0)
  order by case when p_sort='votes' then coalesce(v.yes_count,0)-coalesce(v.no_count,0) else 0 end desc,i.created_at desc,i.id desc
  limit 50 offset p_offset
 ) q;
 return jsonb_build_object('owner',own,'items',result);
end $$;

create function nexus_private.nx_feedback_create(p_title text,p_detail text,p_category text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); item uuid;
begin
 perform nexus_private.nx_require_active();
 if p_title is null or p_detail is null or char_length(btrim(p_title)) not between 3 and 100 or char_length(btrim(p_detail)) not between 10 and 1500 or p_category is null or p_category not in ('feature','bug','accessibility','design','other') then raise exception 'Enter a valid title, description and category';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('nx_feedback:'||uid::text,0));
 if (select count(*) from nexus_private.nx_feedback_items where author_id=uid and created_at>now()-interval '24 hours')>=5 then raise exception 'Maximum five suggestions per 24 hours';end if;
 insert into nexus_private.nx_feedback_items(author_id,title,detail,category) values(uid,btrim(p_title),btrim(p_detail),p_category) returning id into item;
 return item;
end $$;

create function nexus_private.nx_feedback_vote(p_id uuid,p_vote integer)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); item_status text;
begin
 perform nexus_private.nx_require_active();
 if p_vote is null or p_vote not in (-1,0,1) then raise exception 'Invalid vote';end if;
 select status into item_status from nexus_private.nx_feedback_items where id=p_id for update;
 if not found or item_status not in ('open','planned','in_progress','testing') then raise exception 'Voting is closed or this suggestion is unavailable';end if;
 if p_vote=0 then delete from nexus_private.nx_feedback_votes where item_id=p_id and voter_id=uid;
 else insert into nexus_private.nx_feedback_votes(item_id,voter_id,vote) values(p_id,uid,p_vote)
 on conflict(item_id,voter_id) do update set vote=excluded.vote;end if;
end $$;

create function nexus_private.nx_feedback_decide(p_id uuid,p_status text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() then raise exception 'Owner only' using errcode='42501';end if;
 if p_status is null or p_status not in ('open','planned','in_progress','testing','completed','declined','hidden') or p_reason is null or char_length(btrim(p_reason)) not between 3 and 1000 then raise exception 'Select a status and give a reason';end if;
 update nexus_private.nx_feedback_items set status=p_status,decision=btrim(p_reason),updated_at=now() where id=p_id and status<>'withdrawn';
 if not found then raise exception 'Suggestion unavailable';end if;
end $$;

create function nexus_private.nx_feedback_withdraw(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 update nexus_private.nx_feedback_items set status='withdrawn',updated_at=now() where id=p_id and author_id=auth.uid() and status='open';
 if not found then raise exception 'Only your own open suggestion can be withdrawn';end if;
end $$;

-- Public RPCs are security invoker wrappers. Only the guarded private functions access data.
create function public.nx_feedback_list(p_filter text,p_sort text,p_query text,p_offset integer)
returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_feedback_list(p_filter,p_sort,p_query,p_offset)$$;
create function public.nx_feedback_create(p_title text,p_detail text,p_category text)
returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_feedback_create(p_title,p_detail,p_category)$$;
create function public.nx_feedback_vote(p_id uuid,p_vote integer)
returns void language sql security invoker set search_path='' as $$select nexus_private.nx_feedback_vote(p_id,p_vote)$$;
create function public.nx_feedback_decide(p_id uuid,p_status text,p_reason text)
returns void language sql security invoker set search_path='' as $$select nexus_private.nx_feedback_decide(p_id,p_status,p_reason)$$;
create function public.nx_feedback_withdraw(p_id uuid)
returns void language sql security invoker set search_path='' as $$select nexus_private.nx_feedback_withdraw(p_id)$$;

do $$declare s text; f text; begin
 foreach s in array array['nexus_private','public'] loop
 foreach f in array array['nx_feedback_list(text,text,text,integer)','nx_feedback_create(text,text,text)','nx_feedback_vote(uuid,integer)','nx_feedback_decide(uuid,text,text)','nx_feedback_withdraw(uuid)'] loop
 execute 'revoke all on function '||quote_ident(s)||'.'||f||' from public,anon,authenticated';
 execute 'grant execute on function '||quote_ident(s)||'.'||f||' to authenticated';
 end loop;
 end loop;
end$$;
commit;

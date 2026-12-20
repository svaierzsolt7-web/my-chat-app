-- Private, bounded project search. Only the scheduler can choose a network destination.
create table nx_learning.manuals (
 name text primary key, url text not null unique, body text check(octet_length(body)<=160000),
 verified_at timestamptz, attempted_at timestamptz, failed boolean not null default false,
 search tsvector generated always as (to_tsvector('simple',coalesce(body,''))) stored
);
create table nx_learning.project_docs (
 project text not null check(length(project) between 1 and 48),
 title text not null check(length(title) between 1 and 96),
 body text check(length(body) between 1 and 64000), manual text references nx_learning.manuals(name),
 updated_at timestamptz not null default now(),
 check((body is null) <> (manual is null)), primary key(project,title),
 search tsvector generated always as (to_tsvector('simple',coalesce(body,''))) stored
);
create index nx_doc_search on nx_learning.project_docs using gin(search);
alter table nx_learning.manuals enable row level security;
alter table nx_learning.project_docs enable row level security;
revoke all on nx_learning.manuals,nx_learning.project_docs from public,anon,authenticated;
grant select on nx_learning.manuals to authenticated;
grant select,insert,delete on nx_learning.project_docs to authenticated;
create policy manuals_owner on nx_learning.manuals for select to authenticated
 using ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid);
create policy docs_owner on nx_learning.project_docs for all to authenticated
 using ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid)
 with check ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid);
insert into nx_learning.manuals(name,url) values
 ('Roblox', 'https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/scripting/events/remote.md'),
 ('Blender', 'https://raw.githubusercontent.com/blender/blender/main/doc/python_api/rst/info_quickstart.rst'),
 ('Python', 'https://raw.githubusercontent.com/python/cpython/main/Doc/tutorial/controlflow.rst'),
 ('JavaScript', 'https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/javascript/guide/functions/index.md'),
 ('Nexus', 'https://raw.githubusercontent.com/svaierzsolt7-web/my-chat-app/main/integrations/blender/README.md'),
 ('Luau', 'https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/luau/functions.md');

create function nx_learning.refresh_manual() returns void language plpgsql security invoker set search_path='' as $$
declare doc nx_learning.manuals%rowtype; response record;
begin
 if not pg_try_advisory_xact_lock(401971194) or not exists(select from nx_learning.control where running) then return; end if;
 select * into doc from nx_learning.manuals where attempted_at is null or
   attempted_at<now()-case when failed then interval '2 hours' else interval '12 hours' end
   order by attempted_at nulls first,name limit 1;
 if not found then return; end if;
 update nx_learning.manuals set attempted_at=now(),failed=true where name=doc.name;
 begin
   select status,content into response from nx_feeds.http_get(doc.url::varchar);
   if response.status=200 and octet_length(response.content) between 512 and 160000
      and left(ltrim(response.content),1)<>'<' then
     update nx_learning.manuals set body=response.content,verified_at=now(),failed=false where name=doc.name;
   end if;
 exception when others then return;
 end;
end $$;
revoke execute on function nx_learning.refresh_manual() from public,anon,authenticated;
create function public.nx_ai_docs(p_action text, p_project text default '', p_key text default '',p_text text default '') returns jsonb
language plpgsql security invoker set search_path='' as $$
declare scope text:=lower(btrim(p_project)); name_key text:=btrim(p_key); matches jsonb; query tsquery; row_count int;
begin
 if (select auth.uid()) is distinct from '37181b5b-9893-4fa1-b358-781e10359bda'::uuid then
    raise exception 'Owner only' using errcode='42501'; end if;
 if scope is null or length(scope)>48 or name_key is null or length(name_key)>3000 or p_text is null or length(p_text)>64000 then raise exception 'Invalid input'; end if;
 if p_action='catalog' then
    return (select jsonb_agg(jsonb_build_object('name',name,'url',url,'checked',verified_at,'failed',failed) order by name) from nx_learning.manuals);
 end if;
 if scope='' and p_action<>'search' then raise exception 'Select a project'; end if;
 if p_action in ('add','link') then
    if length(name_key) not between 1 and 96 or name_key ~ '[[:cntrl:]]' then raise exception 'Choose a short title'; end if;
    perform pg_advisory_xact_lock(401971195);
    if (select count(*) from nx_learning.project_docs)>=100 then raise exception '100 document limit'; end if;
    if p_action='link' then
       insert into nx_learning.project_docs(project,title,manual)
       select scope,name,name from nx_learning.manuals where lower(name)=lower(name_key) and verified_at>now()-interval '24 hours';
       if not found then raise exception 'Reference missing or stale'; end if;
    else
       if btrim(p_text)='' then raise exception 'Empty document';end if;
       insert into nx_learning.project_docs(project,title,body) values(scope,name_key,p_text);
    end if;
    return jsonb_build_object('saved',true);
 elsif p_action='remove' then
    delete from nx_learning.project_docs where project=scope and title=name_key;
    get diagnostics row_count = row_count;
    return jsonb_build_object('removed',row_count);
 elsif p_action='list' then
    return (select coalesce(jsonb_agg(jsonb_build_object('name',d.title,'checked',case when d.manual is null then d.updated_at else m.verified_at end,
      'url',m.url) order by d.title),'[]') from nx_learning.project_docs d left join nx_learning.manuals m on m.name=d.manual where project=scope);
 elsif p_action in ('search','recall') then
    if p_action='recall' and not exists(select from nx_learning.control where running) then return '[]'; end if;
    select to_tsquery('simple',string_agg(quote_literal(word),' | ')) into query from (
       select distinct word from regexp_split_to_table(lower(left(name_key,450)),'[^a-z0-9_]+') as word
       where length(word) between 2 and 60 and word not in ('what','is','the','do','for','how','that','are','can','and','with','please','my','me','to','you','explain','about','from','of','in','this','use') limit 16) t;
    if query is null then return '[]'; end if;
    with docs as (
       select title,body,updated_at checked,null::text url,search from nx_learning.project_docs where project=scope and manual is null
       union all
       select m.name,m.body,m.verified_at,m.url,m.search from nx_learning.manuals m
        where m.verified_at>now()-interval '24 hours' and (scope='' or exists(select from nx_learning.project_docs d where d.project=scope and d.manual=m.name))
    ), hits as (
       select *,ts_rank_cd(search,query) score from docs where search @@ query order by score desc,title limit 3
    )
    select coalesce(jsonb_agg(jsonb_build_object('name',title,'checked',checked,'url',url,
      'passage',left(ts_headline('simple',body,query,'MaxWords=50,MinWords=15,MaxFragments=2,StartSel="",StopSel=""'),680)) order by score desc,title),'[]')
      into matches from hits;
    return matches;
 end if;
 raise exception 'Unknown document command';
end $$;
revoke all on function public.nx_ai_docs(text,text,text,text) from public,anon;
grant execute on function public.nx_ai_docs(text,text,text,text) to authenticated;
select cron.schedule('nexus-ai-manuals','7,37 * * * *','select nx_learning.refresh_manual()');

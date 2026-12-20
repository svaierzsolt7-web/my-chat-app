-- Continuity is derived from the owner's surviving history. No duplicate chat archive.
-- Only explicit study requests can add a topic. Scheduled HTTP has one fixed origin.
create table nx_learning.topics (
 topic text primary key check(length(topic) between 2 and 116),
 manuals text[] not null default '{}' check(cardinality(manuals)<=6),
 links jsonb not null default '[]' check(jsonb_typeof(links)='array' and octet_length(links::text)<=5400),
 article text check(article ~ '^[A-Za-z0-9][A-Za-z0-9_()-]{1,100}$'),
 studied timestamptz not null default now(),
 attempted timestamptz, checked timestamptz, revision text, passage text check(length(passage)<=600)
);
create table nx_learning.decisions (
 issue text primary key check(issue ~ '^(python|javascript|luau):(name|syntax|runtime|assertion)$|^feedback:[a-f0-9]{32}$'),
 accepted boolean not null, guideline text not null check(length(guideline)<=320),
 changed timestamptz not null default now()
);
alter table nx_learning.topics enable row level security;
alter table nx_learning.decisions enable row level security;
revoke all on nx_learning.topics,nx_learning.decisions from public,anon,authenticated;
grant select,insert,update,delete on nx_learning.topics,nx_learning.decisions to authenticated;
create policy study_owner on nx_learning.topics for all to authenticated
 using ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid)
 with check ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid);
create policy decision_owner on nx_learning.decisions for all to authenticated
 using ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid)
 with check ((select auth.uid())='37181b5b-9893-4fa1-b358-781e10359bda'::uuid);

create function nx_learning.refresh_topic() returns void language plpgsql security invoker set search_path='' as $$
declare rec record; response record; doc jsonb;
begin
 if not pg_try_advisory_xact_lock(401971195) or not exists(select from nx_learning.control where running) then return; end if;
 select topic,article into rec from nx_learning.topics where article is not null
    and (attempted is null or attempted<now()-interval '24 hours')
    order by attempted nulls first,studied limit 1;
 if not found then return; end if;
 update nx_learning.topics set attempted=now() where topic=rec.topic;
 begin
  select status,content into response from nx_feeds.http_get(('https://en.wikipedia.org/api/rest_v1/page/summary/'||rec.article)::varchar);
  if response.status<>200 or octet_length(response.content)>100000 then return; end if;
  doc=response.content::jsonb;
  if doc->>'type'='standard' and doc->>'revision' ~ '^[1-9][0-9]{1,15}$' and length(doc->>'extract')>40 then
    update nx_learning.topics set revision=doc->>'revision',passage=left(doc->>'extract',600),checked=now()
      where topic=rec.topic and article=rec.article;
  end if;
 exception when others then return;
 end;
end $$;
revoke all on function nx_learning.refresh_topic() from public,anon,authenticated;

create function public.nx_ai_lab(p_action text, p_key text default '', p_data jsonb default '{}')
 returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 uid uuid := (select auth.uid()); k text := lower(btrim(p_key)); enabled boolean;
 q tsquery; hits jsonb := '[]'; rules jsonb := '[]'; docs jsonb := '[]'; subjects jsonb := '[]';
 picked text[]; article_key text; item jsonb; changes integer;
begin
 if uid is distinct from '37181b5b-9893-4fa1-b358-781e10359bda'::uuid then raise insufficient_privilege; end if;
 if k is null or length(k)>3000 or p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>7600 then raise exception 'Bad request'; end if;
 enabled := exists(select from nx_learning.control where running);
 if p_action='decision' then
   if (p_data->>'choice') not in ('approve','reject','revoke') or p_data->>'choice' is null then raise exception 'Choose a review outcome'; end if;
   if p_data->>'choice'='approve' and coalesce(length(btrim(p_data->>'text')),0) not between 4 and 320 then raise exception 'Invalid guideline'; end if;
   insert into nx_learning.decisions(issue,accepted,guideline) values(k,p_data->>'choice'='approve',case when p_data->>'choice'='approve' then btrim(p_data->>'text') else '' end)
     on conflict(issue) do update set accepted=excluded.accepted,guideline=excluded.guideline,changed=now();
   return '{"saved":true}';
 elsif p_action='remove' then
   delete from nx_learning.topics where topic=k;
   get diagnostics changes=row_count;
   return jsonb_build_object('removed',changes);
 elsif p_action='save' then
   if not enabled then return '{"paused":true}'; end if;
   if k !~ '^[[:alnum:]][[:alnum:] +#,''’()&-]{1,115}$' or k ~ '[0-9]{7}' then raise exception 'Choose a short public topic'; end if;
   perform pg_advisory_xact_lock(401971195);
   if (select count(*) from nx_learning.topics)>=48 and not exists(select from nx_learning.topics where topic=k) then return '{"full":true}'; end if;
   picked:=array(select name from nx_learning.manuals where verified_at>now()-interval '24 hours' and (p_data->'manuals') ? name);
   article_key:=nullif(p_data->>'article','');
   for item in select value from jsonb_array_elements(p_data->'links') loop
     if length(item->>'name') between 1 and 140 and item->>'url' ~ '^https://[a-zA-Z0-9.-]+/[^[:space:]]{0,490}$' and jsonb_array_length(hits)<5 then
       hits:=hits||jsonb_build_array(jsonb_build_object('name',item->>'name','url',item->>'url'));
     end if;
   end loop;
   if cardinality(picked)=0 and hits='[]' then return '{"empty":true}'; end if;
   insert into nx_learning.topics(topic,manuals,links,article) values(k,picked,hits,article_key)
    on conflict(topic) do update set studied=now(),manuals=excluded.manuals,links=excluded.links,article=excluded.article,
     attempted=case when topics.article=excluded.article then topics.attempted end,
     checked=case when topics.article=excluded.article then topics.checked end,
     passage=case when topics.article=excluded.article then topics.passage end,
     revision=case when topics.article=excluded.article then topics.revision end;
   return '{"saved":true}';
 elsif p_action='review' then
   -- Only execution metadata is aggregated. Never persist stdout, program inputs or raw errors.
   with recent as (select messages from public.nx_ai_conversations where owner_id=uid order by updated_at desc limit 200),
    runs as (select m->'runCheck'->>'lang' lang,m->'runCheck'->>'first' kind,m->'runCheck'->>'passed'='true' ok
       from recent cross join lateral jsonb_array_elements(messages) m
       where m->>'role'='assistant' and m->>'privateWork' is null and m->>'projectSession' is null and m ? 'runCheck'),
    stats as (select lang,count(*) total,count(*) filter(where kind='') first_pass,count(*) filter(where ok) final_pass from runs group by lang),
    problems as (select lang||':'||kind issue,lang,kind,count(*) n,null::text note from runs
       where kind in ('name','syntax','runtime','assertion') group by lang,kind having count(*)>=2
      union all
      select 'feedback:'||md5(lower(btrim(note))),null,'feedback',count(*),left(max(note),320)
      from public.nx_ai_feedback where owner_id=uid and rating='unhelpful' and length(btrim(note))>3 group by lower(btrim(note))),
    proposals as (select coalesce(p.issue,d.issue) issue,p.lang,p.kind,p.n,p.note,d.accepted,d.guideline,d.changed from problems p
      full join nx_learning.decisions d using(issue) where p.issue is not null or d.accepted order by d.changed desc nulls first,p.n desc limit 100)
   select coalesce((select jsonb_agg(s) from stats s),'[]'),coalesce((select jsonb_agg(p) from proposals p),'[]') into hits,rules;
   select coalesce(jsonb_agg(t order by t.studied desc),'[]') into subjects from nx_learning.topics t;
   return jsonb_build_object('enabled',enabled,'stats',hits,'issues',rules,'topics',subjects);
 elsif p_action not in ('recall','study','history') or p_action is null then raise exception 'Unknown action'; end if;
 select to_tsquery('simple',string_agg(quote_literal(word),' | ')) into q from (
    select distinct word from regexp_split_to_table(left(k,450),'[^[:alnum:]_]+') word
    where length(word) between 2 and 50 and word not in ('what','is','the','do','for','how','that','are','can','and','with','please','my','me','to','you','explain','about','from','of','in','this','use','write','give','some','our','did','we','show') limit 16) terms;
 if p_action in ('history','recall') and q is not null then
   with matches as (
    select c.id,c.updated_at,m->>'at' stamp,m->>'content' body,ts_rank_cd(to_tsvector('simple',m->>'content'),q) score
      from public.nx_ai_conversations c cross join lateral jsonb_array_elements(c.messages) m
      where c.owner_id=uid and c.id::text<>coalesce(p_data->>'exclude','')
       and m->>'role'='user' and m->>'context'='true' and length(m->>'content') between 2 and 500
       and not (m ?| array['attachmentName','privateWork','projectSession','usedMemory']) and m->>'pendingRequest' is distinct from 'true'
       and to_tsvector('simple',m->>'content') @@ q
      order by score desc,updated_at desc limit 60)
   select coalesce(jsonb_agg(jsonb_build_object('id',id,'updated_at',updated_at,'messages',jsonb_build_array(
     jsonb_build_object('role','user','context',true,'content',body,'at',stamp))) order by score desc),'[]') into hits from matches;
 end if;
 if enabled and p_action='recall' and q is not null then
   select coalesce(jsonb_agg(guideline),'[]') into rules from (
     select guideline from nx_learning.decisions where accepted and
       (to_tsvector('simple',guideline) @@ q or split_part(issue,':',1) in ('feedback',case when k ~ '\m(js|javascript)\M' then 'javascript' when k ~ '\m(python|py)\M' then 'python' when k ~ '\m(luau|lua|roblox)\M' then 'luau' else '' end))
       order by changed desc limit 2) g;
   select coalesce(jsonb_agg(s),'[]') into subjects from (
     select topic,manuals,revision,checked,case when checked>now()-interval '48 hours' then passage end passage
      from nx_learning.topics where to_tsvector('simple',topic||' '||array_to_string(manuals,' ')) @@ q order by studied desc limit 2) s;
 end if;
 if p_action='study' or subjects<>'[]' then
  if p_action='study' then picked:=array(select jsonb_array_elements_text(p_data->'manuals'));
  else picked:=array(select distinct jsonb_array_elements_text(value->'manuals') from jsonb_array_elements(subjects)); end if;
  if q is null then q:=plainto_tsquery('simple','function'); end if;
  with chosen as (
    select name,url,verified_at,body,case when search @@ q then q else plainto_tsquery('simple','function') end query
      from nx_learning.manuals where verified_at>now()-interval '24 hours' and (name=any(picked) or
        (p_action='study' and cardinality(picked)=0 and search @@ q)) order by ts_rank_cd(search,q) desc,name limit 3)
  select coalesce(jsonb_agg(jsonb_build_object('name',name,'url',url,'checked',verified_at,
    'passage',left(ts_headline('simple',body,query,'MaxWords=44,MinWords=10,MaxFragments=2,StartSel="",StopSel=""'),480))),'[]') into docs from chosen;
 end if;
 return jsonb_build_object('enabled',enabled,'hits',hits,'guides',docs,'topics',subjects,'rules',rules);
end $$;
revoke all on function public.nx_ai_lab(text,text,jsonb) from public,anon;
grant execute on function public.nx_ai_lab(text,text,jsonb) to authenticated;
select cron.schedule('nexus-ai-study','21,51 * * * *','select nx_learning.refresh_topic()');

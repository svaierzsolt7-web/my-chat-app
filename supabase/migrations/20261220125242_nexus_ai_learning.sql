-- Install the HTTP client in its own non-exposed schema. Require isolation.
create schema nx_feeds;
revoke all on schema nx_feeds from public, anon, authenticated;
create extension http with schema nx_feeds;
do $$begin
 if has_schema_privilege('anon','nx_feeds','usage') or has_schema_privilege('authenticated','nx_feeds','usage')
 then raise exception 'Release feeds must be private'; end if;
end $$;

create schema nx_learning;
revoke all on schema nx_learning from public, anon, authenticated;
grant usage on schema nx_learning to authenticated;
create table nx_learning.control (
 singleton boolean primary key default true check(singleton),
 running boolean not null default true, heartbeat timestamptz, ticks bigint not null default 0
);
insert into nx_learning.control(singleton) values(true);
create table nx_learning.sources (
 label text primary key, url text unique not null, path text[] not null,
 version text, previous text, changed_at timestamptz, verified_at timestamptz, attempted_at timestamptz,
 operators text[], failures int not null default 0, last_error text
);
-- Every request is to a fixed public URL. Retain versions and validated API names only.
insert into nx_learning.sources(label,url,path) values
 ('Blender mesh API','https://docs.blender.org/api/current/bpy.ops.mesh.html','{mesh}'),
 ('Blender object API','https://docs.blender.org/api/current/bpy.ops.object.html','{object}'),
 ('Blender Python (bpy)','https://pypi.org/pypi/bpy/json','{info,version}'),
 ('OpenAI Python SDK','https://pypi.org/pypi/openai/json','{info,version}'),
 ('Codex CLI','https://registry.npmjs.org/@openai%2fcodex/latest','{version}'),
 ('TypeScript','https://registry.npmjs.org/typescript/latest','{version}'),
 ('Three.js','https://registry.npmjs.org/three/latest','{version}'),
 ('React','https://registry.npmjs.org/react/latest','{version}'),
 ('Vite','https://registry.npmjs.org/vite/latest','{version}'),
 ('Nexus','https://svaierzsolt7-web.github.io/my-chat-app/version.json','{version}');

create table nx_learning.lessons (
 question text primary key check(char_length(question) between 1 and 320),
 answer text not null check(char_length(answer) between 1 and 2000),
 updated_at timestamptz not null default now()
);
-- Keep only aggregate success and failure counts. No prompts, chat IDs or user data.
create table nx_learning.routes (
 bucket timestamptz not null,
 model text not null check(char_length(model)<=120 and model ~ '^[a-zA-Z0-9._-]+/[a-zA-Z0-9._-]+:free$'),
 ok int not null default 0, failed int not null default 0, primary key(bucket,model)
);
create table nx_learning.ranking (
 model text primary key, successes bigint not null, failures bigint not null, score numeric not null
);
revoke all on all tables in schema nx_learning from public,anon,authenticated;
grant select on all tables in schema nx_learning to authenticated;
grant update(running) on nx_learning.control to authenticated;
grant insert,update,delete on nx_learning.lessons to authenticated;
grant insert,update on nx_learning.routes to authenticated;
do $$
declare t text;
begin
 foreach t in array array['control','sources','lessons','routes','ranking'] loop
   execute format('alter table nx_learning.%I enable row level security',t);
   execute format('create policy only_owner on nx_learning.%I to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)',t,
     '37181b5b-9893-4fa1-b358-781e10359bda','37181b5b-9893-4fa1-b358-781e10359bda');
 end loop;
end $$;

create function nx_learning.tick() returns void
language plpgsql security invoker set search_path='' as $$
declare
 src nx_learning.sources%rowtype;
 reply record;
 value text; ops text[];
 failure text;
begin
 if not pg_try_advisory_xact_lock(401971192) then return; end if;
 update nx_learning.control set heartbeat=clock_timestamp(),ticks=ticks+1 where running;
 if not found then return; end if;
 delete from nx_learning.routes where bucket < now()-interval '7 days';
 delete from nx_learning.ranking;
 insert into nx_learning.ranking(model,successes,failures,score)
 select model,sum(ok),sum(failed),(sum(ok)+1.0)/(sum(ok)+sum(failed)+2.0)
 from nx_learning.routes where bucket>=now()-interval '24 hours' group by model;
 -- One due feed per cycle. Slow or malformed responses leave the previous snapshot intact.
 for src in select * from nx_learning.sources where
   attempted_at is null or attempted_at < now()-case when failures in (1,2) then interval '1 hour' else interval '6 hours' end
   order by attempted_at nulls first,label limit 1 loop
   begin
     select status,content into reply from nx_feeds.http_get(src.url::varchar);
     if reply.status is distinct from 200 then
       failure:='HTTP '||coalesce(reply.status::text,'unavailable');
     elsif octet_length(reply.content)>2500000 then failure:='oversize';
     elsif src.path[1] in ('mesh','object') then
       select array_agg(distinct m[1] order by m[1]) into ops from regexp_matches(reply.content,
          'id="(bpy[.]ops[.]'||src.path[1]||'[.][a-z_0-9]{1,60})"','g') m;
       if coalesce(cardinality(ops),0) not between 5 and 1000 then failure:='unrecognised API';
       else value:=cardinality(ops)::text||' operators'; end if;
     else
       value:=reply.content::jsonb #>> src.path;
       if value is null or value !~ '^[0-9]{1,5}([.][0-9]{1,6}){1,3}([.-][0-9A-Za-z.-]{1,24})?$' then failure:='invalid version'; end if;
     end if;
   exception when others then failure:='unreadable'; end;
   if failure is null then
     update nx_learning.sources set attempted_at=now(),operators=ops,verified_at=now(),failures=0,last_error=null,
       previous=case when version is distinct from value then version else previous end,
       changed_at=case when version is distinct from value or operators is distinct from ops then now() else changed_at end,
       version=value where label=src.label;
   else
     update nx_learning.sources set attempted_at=now(),failures=failures+1,last_error=failure where label=src.label;
   end if;
 end loop;
end $$;
revoke execute on function nx_learning.tick() from public,anon,authenticated;

create function public.nx_ai_learning(p_action text,p_key text default '',p_value text default '') returns jsonb
language plpgsql security invoker set search_path='' as $$
declare enabled boolean; learned text; recent jsonb; ranked jsonb; updated int;
begin
 if auth.uid() is distinct from '37181b5b-9893-4fa1-b358-781e10359bda'::uuid then
   raise exception 'Owner only' using errcode='42501';
 end if;
 if p_key is null or p_value is null or char_length(p_key)>3000 or char_length(p_value)>2000 then raise exception 'Invalid input'; end if;
 if p_action in ('pause','resume') then
   update nx_learning.control set running=(p_action='resume');
 end if;
 select running into enabled from nx_learning.control;
 if p_action='teach' then
   if not enabled then return jsonb_build_object('paused',true); end if;
   if char_length(btrim(p_key)) not between 1 and 320 or btrim(p_value)='' then raise exception 'Invalid lesson'; end if;
   perform pg_advisory_xact_lock(401971193);
   if (select count(*) from nx_learning.lessons)>=200 and not exists(select from nx_learning.lessons where question=btrim(p_key)) then return jsonb_build_object('full',true); end if;
   insert into nx_learning.lessons(question,answer) values(btrim(p_key),btrim(p_value))
    on conflict(question) do update set answer=excluded.answer,updated_at=now();
   return jsonb_build_object('saved',true);
 elsif p_action='forget' then
   delete from nx_learning.lessons where question=btrim(p_key);
   get diagnostics updated=row_count;
   return jsonb_build_object('removed',updated);
 elsif p_action='lessons' then
   return jsonb_build_object('items',coalesce((select jsonb_agg(question order by updated_at desc) from nx_learning.lessons),'[]'::jsonb));
 elsif p_action='operators' then
   if p_key !~ '^[a-z0-9_.]{2,50}$' then raise exception 'Invalid operator';end if;
   return jsonb_build_object('items',coalesce((select jsonb_agg(row_to_json(m)) from (
     select op,url,verified_at from nx_learning.sources cross join lateral unnest(operators) as op
     where verified_at > now()-interval '24 hours' and strpos(op,p_key)>0 order by op limit 12
   ) m),'[]'::jsonb));
 elsif p_action='observe' then
   if enabled and p_value in ('ok','failed') then
     insert into nx_learning.routes as r(bucket,model,ok,failed)
     values(date_trunc('hour',now()),p_key,(p_value='ok')::int,(p_value='failed')::int)
     on conflict(bucket,model) do update set ok=r.ok+excluded.ok,failed=r.failed+excluded.failed;
   end if;
   return '{}'::jsonb;
 elsif p_action not in ('recall','status','pause','resume','updates') or p_action is null then raise exception 'Unknown action';
 end if;
 if p_action='recall' and not enabled then return '{}'::jsonb; end if;
 select coalesce(jsonb_agg(jsonb_build_object('label',label,'version',version,'url',url,'checked',verified_at,'previous',previous) order by label),'[]'::jsonb)
   into recent from nx_learning.sources where verified_at>now()-interval '24 hours';
 select coalesce(jsonb_agg(jsonb_build_object('model',model,'ok',successes,'fail',failures) order by score desc,model),'[]'::jsonb)
   into ranked from (select * from nx_learning.ranking order by score desc limit 32) r;
 if p_action='recall' then
   select answer into learned from nx_learning.lessons where question=btrim(p_key);
   return jsonb_build_object('answer',learned,'facts',recent,'routes',ranked);
 end if;
 return (select jsonb_build_object('enabled',running,'heartbeat',heartbeat,'ticks',ticks,'lessons',(select count(*) from nx_learning.lessons),
   'facts',recent,'routes',ranked,'feeds',(select count(*) from nx_learning.sources),'failures',(select count(*) from nx_learning.sources where last_error is not null)) from nx_learning.control);
end $$;
revoke execute on function public.nx_ai_learning(text,text,text) from public,anon;
grant execute on function public.nx_ai_learning(text,text,text) to authenticated;
select cron.schedule('nexus-ai-learn','*/5 * * * *','select nx_learning.tick()');

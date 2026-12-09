-- Creator theme catalogue: data-only appearance presets; no external assets or executable code.
begin;
create table nexus_private.nx_creator_themes (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 title text not null check(char_length(btrim(title)) between 3 and 60),
 summary text not null check(char_length(btrim(summary)) between 10 and 500),
 preset jsonb not null check(jsonb_typeof(preset)='object' and octet_length(preset::text)<=3000),
 status text not null default 'submitted' check(status in ('submitted','approved','declined','withdrawn')),
 decision text not null default '' check(char_length(decision)<=500),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index nx_creator_theme_author on nexus_private.nx_creator_themes(author_id,created_at desc);
create index nx_creator_theme_status on nexus_private.nx_creator_themes(status,updated_at desc);
alter table nexus_private.nx_creator_themes enable row level security;
revoke all on nexus_private.nx_creator_themes from public,anon,authenticated;
create function nexus_private.nx_creator_luminance(p text) returns double precision language sql immutable strict set search_path='' as $$
 select sum(weight*case when c<=0.04045 then c/12.92 else power((c+0.055)/1.055,2.4) end)
 from (select get_byte(decode(substr(p,2),'hex'),n)::double precision/255.0 as c,weight from (values(0,0.2126),(1,0.7152),(2,0.0722)) v(n,weight)) q
$$;
create function nexus_private.nx_creator_theme_valid(p jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare k text; surface text; ink text; a double precision; b double precision; palette jsonb;
begin
 if p is null or jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>3000 then return false;end if;
 if (p-array['theme','density','font','reduce','accent','palette','profileMotion','chatStyle','chatBackdrop','cornerStyle','sidebarWidth','messageAvatars','lineSpacing','chatWidth','strongFocus','underlineLinks','chatFont','bubbleTint'])<>'{}'::jsonb then return false;end if;
 if coalesce(p->>'theme','') not in ('dark','light','ash','onyx') or coalesce(p->>'density','') not in ('compact','default','spacious') or coalesce(p->>'chatStyle','') not in ('classic','bubbles','cards') or coalesce(p->>'chatBackdrop','') not in ('plain','dots','grid','glow','diagonal','gradient') or coalesce(p->>'cornerStyle','') not in ('sharp','soft','round') or coalesce(p->>'chatFont','') not in ('system','rounded','serif','mono','readable') or coalesce(p->>'lineSpacing','') not in ('normal','relaxed','wide') or coalesce(p->>'chatWidth','') not in ('full','comfortable') then return false;end if;
 foreach k in array array['reduce','profileMotion','messageAvatars','strongFocus','underlineLinks'] loop
  if jsonb_typeof(p->k) is distinct from 'boolean' then return false;end if;
 end loop;
 if jsonb_typeof(p->'font') is distinct from 'number' or jsonb_typeof(p->'sidebarWidth') is distinct from 'number' then return false;end if;
 if (p->>'font')::numeric not between 13 and 26 or trunc((p->>'font')::numeric)<>(p->>'font')::numeric or (p->>'sidebarWidth')::numeric not between 200 and 320 then return false;end if;
 foreach k in array array['accent','bubbleTint'] loop
  if jsonb_typeof(p->k) is distinct from 'string' or coalesce(p->>k,'') !~ '^#[0-9a-fA-F]{6}$' then return false;end if;
 end loop;
 palette:=p->'palette';
 if palette is null or palette='null'::jsonb then return true;end if;
 if jsonb_typeof(palette) is distinct from 'object' or (palette-array['bg','panel','card','text','muted','line'])<>'{}'::jsonb then return false;end if;
 foreach k in array array['bg','panel','card','text','muted','line'] loop
  if jsonb_typeof(palette->k) is distinct from 'string' or coalesce(palette->>k,'') !~ '^#[0-9a-fA-F]{6}$' then return false;end if;
 end loop;
 foreach surface in array array['bg','panel','card'] loop
  foreach ink in array array['text','muted'] loop
   a:=nexus_private.nx_creator_luminance(palette->>surface);b:=nexus_private.nx_creator_luminance(palette->>ink);
   if (greatest(a,b)+0.05)/(least(a,b)+0.05)<4.5 then return false;end if;
  end loop;
 end loop;
 return true;
end $$;
create function nexus_private.nx_creator_theme_submit(p_title text,p_summary text,p_preset jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rid uuid;
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete authentication first' using errcode='42501';end if;
 if p_title is null or char_length(btrim(p_title)) not between 3 and 60 or p_summary is null or char_length(btrim(p_summary)) not between 10 and 500 or not coalesce(nexus_private.nx_creator_theme_valid(p_preset),false) then raise exception 'Invalid theme name, description or preset';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('nx_creator_theme:'||uid::text,0));
 if (select count(*) from nexus_private.nx_creator_themes where author_id=uid and created_at>now()-interval '1 day')>=5 or (select count(*) from nexus_private.nx_creator_themes where author_id=uid)>=100 then raise exception 'Theme submission limit reached';end if;
 insert into nexus_private.nx_creator_themes(author_id,title,summary,preset) values(uid,btrim(p_title),btrim(p_summary),p_preset) returning id into rid;
 return rid;
end $$;
create function nexus_private.nx_creator_theme_list(p_scope text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare rows jsonb; uid uuid:=auth.uid(); own boolean:=nexus_private.nx_platform_owner();
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete authentication first' using errcode='42501';end if;
 if p_scope is null or p_scope not in ('catalogue','mine','review') or p_offset is null or p_offset<0 or p_offset>5000 then raise exception 'Invalid list request';end if;
 if p_scope='review' and not own then raise exception 'Owner only' using errcode='42501';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.updated_at desc,q.id desc),'[]'::jsonb) into rows from(
 select t.id,t.title,t.summary,t.preset,t.status,t.decision,t.updated_at,coalesce(p.username,'Member') as creator,t.author_id=uid as mine
 from nexus_private.nx_creator_themes t left join public.profiles p on p.id=t.author_id
 where (p_scope='catalogue' and t.status='approved' and nexus_private.nx_is_active(t.author_id)) or (p_scope='mine' and t.author_id=uid) or (p_scope='review' and t.status='submitted')
 order by t.updated_at desc,t.id desc limit 25 offset p_offset
 )q;return rows;
end $$;
create function nexus_private.nx_creator_theme_decide(p_id uuid,p_status text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not nexus_private.nx_platform_owner() or not public.nx_mfa_allowed() then raise exception 'Owner authentication required' using errcode='42501';end if;
 if p_status is null or p_status not in ('approved','declined') or p_reason is null or char_length(btrim(p_reason)) not between 3 and 500 then raise exception 'Enter a decision and reason';end if;
 update nexus_private.nx_creator_themes set status=p_status,decision=btrim(p_reason),updated_at=now() where id=p_id and status='submitted';
 if not found then raise exception 'Submission no longer awaits review';end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'Creator theme '||p_status,p_id);
end $$;
create function nexus_private.nx_creator_theme_withdraw(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Complete authentication first' using errcode='42501';end if;
 update nexus_private.nx_creator_themes set status='withdrawn',updated_at=now() where id=p_id and status in ('submitted','approved') and (author_id=auth.uid() or nexus_private.nx_platform_owner());
 if not found then raise exception 'Theme unavailable' using errcode='42501';end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'Creator theme withdrawn',p_id);
end $$;
create function public.nx_creator_theme_submit(p_title text,p_summary text,p_preset jsonb) returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_creator_theme_submit(p_title,p_summary,p_preset)$$;
create function public.nx_creator_theme_list(p_scope text,p_offset integer) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.nx_creator_theme_list(p_scope,p_offset)$$;
create function public.nx_creator_theme_decide(p_id uuid,p_status text,p_reason text) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_creator_theme_decide(p_id,p_status,p_reason)$$;
create function public.nx_creator_theme_withdraw(p_id uuid) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_creator_theme_withdraw(p_id)$$;
do $$declare s text; f text; begin
 foreach s in array array['nexus_private','public'] loop
 foreach f in array array['nx_creator_theme_submit(text,text,jsonb)','nx_creator_theme_list(text,integer)','nx_creator_theme_decide(uuid,text,text)','nx_creator_theme_withdraw(uuid)'] loop
 execute 'revoke all on function '||quote_ident(s)||'.'||f||' from public,anon,authenticated';
 execute 'grant execute on function '||quote_ident(s)||'.'||f||' to authenticated';
 end loop;end loop;
end $$;
revoke all on function nexus_private.nx_creator_luminance(text),nexus_private.nx_creator_theme_valid(jsonb) from public,anon,authenticated;
commit;
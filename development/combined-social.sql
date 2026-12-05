-- Combined experience candidate; review and test on a separate database before applying.
begin;
create table nexus_private.nx_social_items (
 id uuid primary key default gen_random_uuid(),
 author uuid not null references public.profiles(id) on delete cascade,
 kind text not null check(kind in ('moment','design')),
 title text not null check(char_length(title) between 1 and 60),
 body text not null check(char_length(body)<=500),
 preset jsonb,
 created_at timestamptz not null default now(),
 expires_at timestamptz,
 hidden boolean not null default false,
 check((kind='moment' and preset is null and expires_at is not null and char_length(btrim(body))>0) or (kind='design' and preset is not null and expires_at is null and octet_length(preset::text)<=1600))
);
create index nx_social_author on nexus_private.nx_social_items(author,kind,created_at);
create index nx_social_browse on nexus_private.nx_social_items(kind,created_at desc);
create table nexus_private.nx_social_votes(
 item uuid references nexus_private.nx_social_items(id) on delete cascade,
 voter uuid references public.profiles(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),
 primary key(item,voter)
);
create table nexus_private.nx_social_reports(
 id uuid primary key default gen_random_uuid(),
 item uuid not null,
 reporter uuid references public.profiles(id) on delete set null,
 author uuid not null,
 kind text not null,
 title text not null,
 body text not null,
 reason text not null check(char_length(reason) between 3 and 300),
 created_at timestamptz not null default now(),
 resolved boolean not null default false,
 unique(item,reporter)
);
alter table nexus_private.nx_social_items enable row level security;
alter table nexus_private.nx_social_votes enable row level security;
alter table nexus_private.nx_social_reports enable row level security;
revoke all on nexus_private.nx_social_items,nexus_private.nx_social_votes,nexus_private.nx_social_reports from public,anon,authenticated;
-- Validate a fixed data-only schema. Contrast is additionally checked by the existing UI.
create function nexus_private.nx_social_preset_valid(p jsonb) returns boolean
language plpgsql immutable security invoker set search_path='' as $$
declare k text; v jsonb;
begin
 if p is null or jsonb_typeof(p)<>'object' or octet_length(p::text)>1600 then return false;end if;
 if not (p ?& array['theme','density','font','reduce','accent']) then return false;end if;
 for k,v in select key,value from jsonb_each(p) loop
  if k='palette' then
   if v='null'::jsonb then continue;end if;
   if jsonb_typeof(v)<>'object' or not (v ?& array['bg','panel','card','text','muted','line']) or (select count(*) from jsonb_object_keys(v))<>6 or exists(select 1 from jsonb_each_text(v) x where x.value !~ '^#[0-9a-fA-F]{6}$') then return false;end if;
  elsif k in ('accent','bubbleTint') then if jsonb_typeof(v)<>'string' or (v#>>'{}') !~ '^#[0-9a-fA-F]{6}$' then return false;end if;
  elsif k in ('reduce','profileMotion','messageAvatars') then if jsonb_typeof(v)<>'boolean' then return false;end if;
  elsif k='font' then if jsonb_typeof(v)<>'number' or (v#>>'{}') !~ '^(1[3-9]|20)$' then return false;end if;
  elsif k='sidebarWidth' then if jsonb_typeof(v)<>'number' or (v#>>'{}') !~ '^(2[0-9]{2}|3[01][0-9]|320)$' then return false;end if;
  elsif k='theme' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('dark','light','ash','onyx') then return false;end if;
  elsif k='density' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('compact','default','spacious') then return false;end if;
  elsif k='chatStyle' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('classic','bubbles','cards') then return false;end if;
  elsif k='chatBackdrop' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('plain','dots','grid','glow') then return false;end if;
  elsif k='cornerStyle' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('sharp','soft','round') then return false;end if;
  elsif k='chatFont' then if jsonb_typeof(v)<>'string' or (v#>>'{}') not in ('system','rounded','serif','mono') then return false;end if;
  else return false;end if;
 end loop;
 return true;
end $$;
create function nexus_private.nx_social_require() returns void language plpgsql stable security invoker set search_path='' as $$
begin
 perform nexus_private.nx_require_active();
 if not public.nx_mfa_allowed() then raise exception 'Verify your session first' using errcode='42501';end if;
end $$;
create function nexus_private.nx_social_visible(i nexus_private.nx_social_items,u uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select u is not null and nexus_private.nx_is_active(u) and nexus_private.nx_is_active(i.author)
 and not i.hidden and (i.expires_at is null or i.expires_at>now())
 and (i.author=u or (not nexus_private.nx_bp(i.author,u) and (i.kind='design' or exists(
 select 1 from public.nx_friends f where f.state='accepted' and ((f.requester=u and f.recipient=i.author) or (f.recipient=u and f.requester=i.author)))))
$$;
create function nexus_private.nx_social_list(p_kind text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 perform nexus_private.nx_social_require();
 if p_kind not in ('moment','design') or p_kind is null then raise exception 'Invalid collection';end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc,x.id) from (
 select i.id,i.author,p.username,i.kind,i.title,i.body,i.preset,i.created_at,i.expires_at,
 (select count(*) from nexus_private.nx_social_votes v where v.item=i.id) as votes,
 (select round(avg(v.rating),1) from nexus_private.nx_social_votes v where v.item=i.id) as rating,
 (select v.rating from nexus_private.nx_social_votes v where v.item=i.id and v.voter=u) as mine
 from nexus_private.nx_social_items i join public.profiles p on p.id=i.author
 where i.kind=p_kind and nexus_private.nx_social_visible(i,u) order by i.created_at desc,i.id limit 100
 ) x),'[]'::jsonb);
end $$;
create function nexus_private.nx_social_publish(p_kind text,p_title text,p_body text,p_preset jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); id0 uuid;
begin
 perform nexus_private.nx_social_require();
 if p_kind is null or p_kind not in ('moment','design') or coalesce(char_length(btrim(p_title)),0) not between 1 and 60 or coalesce(char_length(p_body),501)>500 then raise exception 'Invalid post';end if;
 if (p_kind='moment' and (p_preset is not null or char_length(btrim(p_body))=0)) or (p_kind='design' and not nexus_private.nx_social_preset_valid(p_preset)) then raise exception 'Invalid content';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-social-quota',0));
 delete from nexus_private.nx_social_items where expires_at<=now();
 if (select count(*) from nexus_private.nx_social_items where author=u and kind=p_kind)>=case when p_kind='moment' then 5 else 20 end or (select count(*) from nexus_private.nx_social_items)>=5000 then raise exception 'Collection limit reached';end if;
 if (select count(*) from nexus_private.nx_social_items where author=u and created_at>now()-interval '1 minute')>=3 then raise exception 'Please wait before publishing again';end if;
 insert into nexus_private.nx_social_items(author,kind,title,body,preset,expires_at) values(u,p_kind,btrim(p_title),btrim(p_body),p_preset,case when p_kind='moment' then now()+interval '24 hours' else null end) returning id into id0;
 return id0;
end $$;
create function nexus_private.nx_social_remove(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform nexus_private.nx_social_require();
 delete from nexus_private.nx_social_items where id=p_id and author=auth.uid();
 if not found then raise exception 'Post not found or not yours' using errcode='42501';end if;
end $$;
create function nexus_private.nx_social_rate(p_id uuid,p_rating integer) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 perform nexus_private.nx_social_require();
 if p_rating is null or p_rating not between 0 and 5 or not exists(select 1 from nexus_private.nx_social_items i where i.id=p_id and i.kind='design' and i.author<>u and nexus_private.nx_social_visible(i,u)) then raise exception 'Rating unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-social-vote:'||u::text,0));
 if p_rating=0 then delete from nexus_private.nx_social_votes where item=p_id and voter=u;
 else
 if not exists(select 1 from nexus_private.nx_social_votes where item=p_id and voter=u) and (select count(*) from nexus_private.nx_social_votes where voter=u)>=200 then raise exception 'Rating limit reached';end if;
 insert into nexus_private.nx_social_votes(item,voter,rating) values(p_id,u,p_rating) on conflict(item,voter) do update set rating=excluded.rating;
 end if;
end $$;
create function nexus_private.nx_social_report(p_id uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();i nexus_private.nx_social_items%rowtype;
begin
 perform nexus_private.nx_social_require();
 if coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Enter a reason';end if;
 select * into i from nexus_private.nx_social_items x where x.id=p_id and x.author<>u and nexus_private.nx_social_visible(x,u);
 if not found then raise exception 'Post unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended('nx-social-reports',0));
 if (select count(*) from nexus_private.nx_social_reports where reporter=u and created_at>now()-interval '1 day')>=10 or (select count(*) from nexus_private.nx_social_reports)>=10000 then raise exception 'Report limit reached; contact support';end if;
 insert into nexus_private.nx_social_reports(item,reporter,author,kind,title,body,reason) values(i.id,u,i.author,i.kind,i.title,i.body,btrim(p_reason)) on conflict(item,reporter) do nothing;
end $$;
create function nexus_private.nx_social_moderate(p_report uuid default null,p_hide boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare item0 uuid;
begin
 perform nexus_private.nx_social_require();
 if not nexus_private.nx_platform_owner() then raise exception 'Not permitted' using errcode='42501';end if;
 if p_report is not null then
 select item into item0 from nexus_private.nx_social_reports where id=p_report and not resolved for update;
 if not found then raise exception 'Report unavailable';end if;
 if p_hide then update nexus_private.nx_social_items set hidden=true where id=item0;end if;
 update nexus_private.nx_social_reports set resolved=true where id=p_report;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),case when p_hide then 'social report resolved: post hidden' else 'social report resolved' end,item0);
 end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select * from nexus_private.nx_social_reports where not resolved order by created_at desc limit 100)x),'[]'::jsonb);
end $$;
-- Only invoker wrappers are exposed to the Data API. Internal entrypoints enforce identity.
create function public.nx_social_list(p_kind text) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.nx_social_list(p_kind)$$;
create function public.nx_social_publish(p_kind text,p_title text,p_body text,p_preset jsonb) returns uuid language sql security invoker set search_path='' as $$select nexus_private.nx_social_publish(p_kind,p_title,p_body,p_preset)$$;
create function public.nx_social_remove(p_id uuid) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_social_remove(p_id)$$;
create function public.nx_social_rate(p_id uuid,p_rating integer) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_social_rate(p_id,p_rating)$$;
create function public.nx_social_report(p_id uuid,p_reason text) returns void language sql security invoker set search_path='' as $$select nexus_private.nx_social_report(p_id,p_reason)$$;
create function public.nx_social_moderate(p_report uuid default null,p_hide boolean default false) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.nx_social_moderate(p_report,p_hide)$$;
do $grants$
declare f record;
begin
 for f in select p.oid::regprocedure as sig,n.nspname,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','nexus_private') and p.proname in ('nx_social_list','nx_social_publish','nx_social_remove','nx_social_rate','nx_social_report','nx_social_moderate','nx_social_visible','nx_social_require','nx_social_preset_valid') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.sig);
 if f.proname in ('nx_social_list','nx_social_publish','nx_social_remove','nx_social_rate','nx_social_report','nx_social_moderate') then execute format('grant execute on function %s to authenticated',f.sig);end if;
 end loop;
end $grants$;
commit;

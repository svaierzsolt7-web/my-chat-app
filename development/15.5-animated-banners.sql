-- Animated profile banner candidate. Preserves existing owner/access checks and 25 MiB quota.
begin;
set local lock_timeout = '5s';
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='nexus_private.nx_cosmetics'::regclass and conname='nx_cosmetics_banner_check' and pg_get_constraintdef(oid) = 'CHECK (((octet_length(banner) <= 120000) AND ((banner = ''''::text) OR (banner ~ ''^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$''::text))))') then
    raise exception 'Unexpected banner constraint; review schema before installing';
  end if;
end $$;
-- Decode only bounded GIF payloads. Header checks do not certify every GIF frame.
create function nexus_private.nx_banner_gif_valid(v text)
returns boolean language plpgsql immutable strict security invoker set search_path=''
as $$
declare b bytea; w integer; h integer;
begin
  if octet_length(v)>120000 or v !~ '^data:image/gif;base64,[A-Za-z0-9+/]+={0,2}$' then return false; end if;
  b:=pg_catalog.decode(pg_catalog.substr(v,23),'base64');
  if pg_catalog.octet_length(b)<14 or pg_catalog.substring(b,1,6) not in ('GIF87a'::bytea,'GIF89a'::bytea) then return false; end if;
  w:=pg_catalog.get_byte(b,6)+256*pg_catalog.get_byte(b,7);
  h:=pg_catalog.get_byte(b,8)+256*pg_catalog.get_byte(b,9);
  return w between 1 and 960 and h between 1 and 480;
exception when data_exception then return false;
end $$;
alter table nexus_private.nx_cosmetics drop constraint nx_cosmetics_banner_check,
 add constraint nx_cosmetics_banner_check check (
  octet_length(banner)<=120000 and (banner='' or banner ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' or nexus_private.nx_banner_gif_valid(banner))
 );
-- Existing save RPC serializes the same quota; no new grants or RPCs required.
commit;

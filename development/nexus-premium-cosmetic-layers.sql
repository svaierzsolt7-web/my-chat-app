
alter table nexus_private.nx_cosmetics add column if not exists profile_frame text not null default 'none';
do $nx$
declare k text; old_expr text; constraint_name text;
begin
 for k in select unnest(array['frame','nameplate','effect']) loop
  constraint_name := 'nx_cosmetics_'||k||'_check';
  select pg_get_expr(conbin,conrelid) into strict old_expr from pg_constraint where conrelid='nexus_private.nx_cosmetics'::regclass and conname=constraint_name;
  if position('midnight_hare' in old_expr)=0 then
   execute format('alter table nexus_private.nx_cosmetics drop constraint %I, add constraint %I check ((%s) or %I in (''midnight_hare'',''snow_bloom'',''solar_crown'',''neon_phantom'',''ocean_bloom'',''royal_cathedral''))',constraint_name,constraint_name,old_expr,k);
  end if;
 end loop;
 if not exists(select 1 from pg_constraint where conrelid='nexus_private.nx_cosmetics'::regclass and conname='nx_cosmetics_profile_frame_check') then
  alter table nexus_private.nx_cosmetics add constraint nx_cosmetics_profile_frame_check check (profile_frame in ('none','midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral'));
 end if;
end $nx$;
create or replace function public.nx_cosmetics_save_v2(p_banner text,p_avatar text,p_gradient text,p_frame text,p_nameplate text,p_effect text,p_profile_frame text)
returns void language plpgsql security definer set search_path='' as $nx$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Sign in first' using errcode='42501'; end if;
 perform nexus_private.nx_require_active();
 if p_profile_frame is null or p_profile_frame not in ('none','midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral') then raise exception 'Invalid profile frame'; end if;
 perform public.nx_cosmetics_save(p_banner,p_avatar,p_gradient,p_frame,p_nameplate,p_effect);
 update nexus_private.nx_cosmetics set profile_frame=p_profile_frame,updated_at=now() where user_id=u;
end $nx$;
revoke all on function public.nx_cosmetics_save_v2(text,text,text,text,text,text,text) from public,anon;
grant execute on function public.nx_cosmetics_save_v2(text,text,text,text,text,text,text) to authenticated;
notify pgrst,'reload schema';

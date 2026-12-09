begin;

create table nexus_private.nx_turn_issuance (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  window_started timestamptz not null,
  issued integer not null check (issued between 1 and 8)
);
alter table nexus_private.nx_turn_issuance enable row level security;
revoke all on nexus_private.nx_turn_issuance from public, anon, authenticated;

create function nexus_private.nx_voice_turn_authorize(p_session uuid)
returns boolean
language plpgsql security definer set search_path=''
as $function$
declare
  caller uuid := auth.uid();
  issued_count integer;
begin
  if caller is null or not exists (
    select 1
    from nexus_private.nx_voice_sessions as v
    where v.id = p_session and v.user_id = caller
      and v.touched_at >= now() - interval '45 seconds'
      and nexus_private.nx_voice_scope_allowed(
        nexus_private.nx_voice_kind(v), coalesce(v.channel_id, v.dm_id, v.group_id), caller
      )
  ) then
    raise exception 'Active voice session required' using errcode='42501';
  end if;

  insert into nexus_private.nx_turn_issuance as q(user_id, window_started, issued)
  values (caller, now(), 1)
  on conflict (user_id) do update set
    window_started = case when q.window_started <= now() - interval '1 hour'
      then now() else q.window_started end,
    issued = case when q.window_started <= now() - interval '1 hour'
      then 1 else q.issued + 1 end
  where q.issued < 8 or q.window_started <= now() - interval '1 hour'
  returning issued into issued_count;

  return issued_count is not null;
end;
$function$;

create function public.nx_voice_turn_authorize(p_session uuid)
returns boolean language sql security invoker set search_path=''
as $function$ select nexus_private.nx_voice_turn_authorize(p_session); $function$;

revoke all on function nexus_private.nx_voice_turn_authorize(uuid) from public, anon, authenticated;
revoke all on function public.nx_voice_turn_authorize(uuid) from public, anon, authenticated;
grant execute on function nexus_private.nx_voice_turn_authorize(uuid) to authenticated;
grant execute on function public.nx_voice_turn_authorize(uuid) to authenticated;
notify pgrst, 'reload schema';

commit;

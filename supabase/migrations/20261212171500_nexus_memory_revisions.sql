-- Existing notes keep their creation date. Null means the note has not been revised.
alter table public.nx_ai_personal_memory add column updated_at timestamptz;
alter table public.nx_ai_personal_memory alter column updated_at set default now();

-- Never copy deleted text or vectors. Only the cutoff for a known category
-- survives, so forgetting a correction cannot silently revive its predecessor.
create table public.nx_ai_memory_cutoffs (
  owner_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in
    ('last_change','name','location','job','timezone','language','length','format','tone',
     'units','diet','colour','coding','currency','theme')),
  through_time timestamptz not null,
  primary key (owner_id, category)
);
alter table public.nx_ai_memory_cutoffs enable row level security;
revoke all on public.nx_ai_memory_cutoffs from anon, public, authenticated;
grant select, insert, update on public.nx_ai_memory_cutoffs to authenticated;
create policy own_memory_cutoffs on public.nx_ai_memory_cutoffs for all to authenticated
  using (owner_id = (select auth.uid()) and owner_id = '37181b5b-9893-4fa1-b358-781e10359bda'::uuid)
  with check (owner_id = (select auth.uid()) and owner_id = '37181b5b-9893-4fa1-b358-781e10359bda'::uuid);

-- Edit (or explicitly delete with null) only the version visible in the editor.
create function public.nx_ai_revise_memory(
  note_id uuid, expected_revision timestamptz, replacement text, old_categories text[]
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  previous timestamptz;
  who uuid := auth.uid();
begin
  select coalesce(updated_at, created_at) into previous
    from public.nx_ai_personal_memory where id = note_id and owner_id = who for update;
  if not found or previous is distinct from expected_revision then
    raise exception 'Memory changed. Reopen saved preferences.';
  end if;
  insert into public.nx_ai_memory_cutoffs (owner_id, category, through_time)
    select distinct who, entry, previous from unnest(old_categories) as categories(entry)
    on conflict (owner_id, category) do update
      set through_time = greatest(public.nx_ai_memory_cutoffs.through_time, excluded.through_time);
  -- Exclude older model replies which incorporated recalled data after an edit.
  insert into public.nx_ai_memory_cutoffs (owner_id, category, through_time)
    values (who, 'last_change', clock_timestamp())
    on conflict (owner_id, category) do update
      set through_time = greatest(public.nx_ai_memory_cutoffs.through_time, excluded.through_time);
  if replacement is null then
    delete from public.nx_ai_personal_memory where id = note_id and owner_id = who;
  else
    update public.nx_ai_personal_memory set note = btrim(replacement), updated_at = clock_timestamp()
      where id = note_id and owner_id = who;
  end if;
end;
$$;
revoke all on function public.nx_ai_revise_memory(uuid,timestamptz,text,text[]) from public,anon;
grant execute on function public.nx_ai_revise_memory(uuid,timestamptz,text,text[]) to authenticated;

-- Optional owner-only index of independently checked public source revisions.
-- The existing knowledge table owns all text and provenance.
begin;
create table public.nx_ai_examples (
  owner_id uuid not null,
  source_url text not null check (source_url ~ '^https://en[.]wikipedia[.]org/w/index[.]php[?]oldid=[1-9][0-9]{0,15}$'),
  verified_at timestamptz not null,
  primary key (owner_id, source_url),
  foreign key (owner_id, source_url)
    references public.nx_ai_knowledge (owner_id, source_url) on delete cascade
);
create index nx_ai_examples_recent on public.nx_ai_examples(owner_id,verified_at desc);
alter table public.nx_ai_examples enable row level security;
revoke all on public.nx_ai_examples from public, anon, authenticated;
grant select, insert, update, delete on public.nx_ai_examples to authenticated;
create policy nx_ai_examples_owner on public.nx_ai_examples for all to authenticated
  using (owner_id = (select auth.uid()) and owner_id = '37181b5b-9893-4fa1-b358-781e10359bda'::uuid)
  with check (owner_id = (select auth.uid()) and owner_id = '37181b5b-9893-4fa1-b358-781e10359bda'::uuid);
commit;

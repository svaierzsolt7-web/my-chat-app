// Run with @electric-sql/pglite 0.3.14 installed. No live user rows.
const assert = require('node:assert/strict');
const { PGlite } = require('@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const sql = readFileSync(
  path.join(__dirname, '../supabase/migrations/20261212171500_nexus_memory_revisions.sql'),
  'utf8',
);

(async () => {
  const pg = new PGlite();
  try {
    const owner = '37181b5b-9893-4fa1-b358-781e10359bda';
    await pg.exec(`
    create schema auth;
    create role anon; create role authenticated;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
    grant usage on schema auth to authenticated;
    insert into auth.users values ('${owner}');
    create table nx_ai_personal_memory (
      id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id),
      note text not null check(char_length(note) between 1 and 500), created_at timestamptz default now()
    );
    alter table nx_ai_personal_memory enable row level security;
    grant select,update,insert,delete on nx_ai_personal_memory to authenticated;
    create policy own on nx_ai_personal_memory for all to authenticated using(owner_id=auth.uid()) with check (owner_id=auth.uid());
    insert into nx_ai_personal_memory(owner_id,note,created_at) values ('${owner}','I live in Berlin','2025-01-01');
  `);
    await pg.exec(sql);
    await pg.exec(`set role authenticated; set test.uid='${owner}';`);
    const get = async () =>
      (await pg.query(
        'select id,note,coalesce(updated_at,created_at)::text as stamp from nx_ai_personal_memory',
      )).rows;
    const [first] = await get();
    const revise = (r, content, keys) =>
      pg.query('select nx_ai_revise_memory($1,$2,$3,$4)', [r.id, r.stamp, content, keys]);
    await revise(first, 'I live in Oslo', ['location']);
    const [second] = await get();
    assert.equal(second.note, 'I live in Oslo');
    assert.notEqual(second.stamp, first.stamp);
    await assert.rejects(revise(first, null, ['location']), /Memory changed/);
    await assert.rejects(revise(second, null, ['private text']), /constraint/);
    assert.equal((await get())[0].note, second.note);
    await pg.exec("set test.uid='00000000-0000-0000-0000-000000000001'");
    assert.equal((await pg.query('select * from nx_ai_memory_cutoffs')).rows.length, 0);
    await assert.rejects(revise(second, null, ['location']), /Memory changed/);
    await pg.exec(`set test.uid='${owner}'`);
    await revise(second, null, ['location']);
    assert.deepEqual(await get(), []);
    const marks =
      (await pg.query('select category,through_time::text as stamp from nx_ai_memory_cutoffs')).rows;
    assert.deepEqual(marks.filter((r) => r.category === 'location'), [{
      category: 'location',
      stamp: second.stamp,
    }]);
    assert.equal(marks.filter((r) => r.category === 'last_change').length, 1);
    await pg.exec('set role anon');
    await assert.rejects(revise(second, null, []), /permission denied/);
    console.log('Memory migration, revision guard, owner access, rollback and deletion passed.');
  } finally {
    await pg.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

const assert = require('node:assert/strict');
const { PGlite } = require('@electric-sql/pglite');
const { readFileSync } = require('node:fs');
const read = file => readFileSync(require.resolve('../supabase/' + file), 'utf8');

(async () => {
  const db = new PGlite();
  const owner = '37181b5b-9893-4fa1-b358-781e10359bda';
  const other = '00000000-0000-4000-8000-000000000001';
  const source = 'https://en.wikipedia.org/w/index.php?oldid=123';
  const run = sql => db.exec(sql);
  const rows = async table => (await db.query('select * from ' + table)).rows.length;
  const insert = (who, url=source) => db.query(
    'insert into nx_ai_examples values ($1, $2, now()) on conflict (owner_id,source_url) do update set verified_at=excluded.verified_at',
    [who, url],
  );
  try {
    await run("create role authenticated; create role anon; create schema auth; " +
      "create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid',true)::uuid $$; " +
      "grant usage on schema auth to authenticated; " +
      "create table nx_ai_knowledge(owner_id uuid,source_url text,primary key(owner_id,source_url));");
    await db.query('insert into nx_ai_knowledge values ($1,$3),($2,$3)', [owner,other,source]);
    const migration = read('migrations/20261218172000_nexus_ai_examples.sql');
    await run(migration);
    await run("set role authenticated; set test.uid='" + owner + "'");
    await insert(owner);
    await insert(owner);
    assert.equal(await rows('nx_ai_examples'), 1);
    await assert.rejects(insert(other), /row-level security/);
    await assert.rejects(insert(owner,'https://example.org/private'), /check constraint/);
    await assert.rejects(insert(owner,source+'4'), /foreign key/);
    await assert.rejects(db.query('update nx_ai_examples set owner_id=$1',[other]), /row-level security/);
    await run("set test.uid='" + other + "'");
    assert.equal(await rows('nx_ai_examples'), 0);
    await assert.rejects(insert(other), /row-level security/);
    await assert.rejects(insert(owner), /row-level security/);
    for (const sql of ['delete from nx_ai_examples', 'update nx_ai_examples set verified_at=now()']) {
      assert.equal((await db.query(sql+' returning owner_id')).rows.length, 0);
    }
    await run('set role anon');
    await assert.rejects(rows('nx_ai_examples'), /permission denied/);
    await assert.rejects(insert(owner), /permission denied/);
    await run('reset role');
    assert.equal(await rows('nx_ai_examples'),1);
    await db.query('delete from nx_ai_knowledge where owner_id=$1',[owner]);
    assert.equal(await rows('nx_ai_examples'),0);
    const down = read('fixes/rollback_nexus_ai_examples.sql');
    await run(down);
    assert.equal(await rows('nx_ai_knowledge'),1);
    await run(migration);
    assert.equal(await rows('nx_ai_examples'),0);
    await run(down);
    console.log('PASS: isolated migration, owner upsert, RLS, anonymous denial, cascade, rollback and reapply.');
  } finally { await db.close(); }
})().catch(e => { console.error(e.message); process.exitCode=1; });

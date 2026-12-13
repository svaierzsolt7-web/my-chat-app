import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeProjectNote, isProjectNote, projectContext } from '../nexus-projects.mjs';

const now = Date.parse('2026-12-12T12:00:00Z');
const day = 86400000;
function entry(id, name, key, value, age = 1, kind = 'Decision') {
  return {
    id,
    note: encodeProjectNote(id, { name, key, value, kind }),
    created_at: new Date(now - age * day).toISOString(),
  };
}
const select = (rows, name = 'Work', q = 'What database are we using?') =>
  projectContext(rows, name, q, now);
const storage = entry('first', 'Work', 'Database', 'SQLite');
const other = entry('second', 'Home', 'Database', 'Postgres');

test('nothing is selected by default, personal notes and other projects stay out', () => {
  const rows = [other, storage, { id: 'n', note: 'My name is Lee' }];
  assert.deepEqual(select(rows, ''), { memories: [], stale: false, conflict: false });
  const { memories } = select(rows, ' work ');
  assert.equal(memories.length, 1);
  assert.match(memories[0], /SQLite/);
  assert.doesNotMatch(JSON.stringify(memories), /Postgres|Lee|@nexus.project/);
  assert.ok(isProjectNote(storage.note));
  assert.equal(isProjectNote(rows[2].note), false);
});

test('reserved syntax never becomes an ordinary memory or a project entry with a different ID', () => {
  const forged = { ...storage, id: 'generated-by-server' };
  const broken = { ...storage, note: ' @nexus.project:invalid' };
  assert.ok(isProjectNote(forged.note) && isProjectNote(broken.note));
  assert.deepEqual(select([forged, broken]).memories, []);
});

test('concurrent first saves are withheld by topic until explicitly reconciled', () => {
  const concurrent = entry('c', 'WORK', '  ＤＡＴＡＢＡＳＥ  ', 'MariaDB', 0, 'Requirement');
  const result = select([storage, other, concurrent]);
  assert.ok(result.conflict);
  assert.deepEqual(result.memories, []);
  assert.ok(!select([storage, other, concurrent], 'Home').conflict);
  const after = select([other, concurrent]);
  assert.ok(!after.conflict);
  assert.match(after.memories[0], /requirement.*MariaDB/);
});

test('revisions replace earlier values, renew expiry and never recall missing rows', () => {
  const stale = entry('x', 'Work', 'Database', 'SQLite', 181);
  assert.deepEqual(select([stale]), { memories: [], stale: true, conflict: false });
  const edited = {
    ...stale,
    note: entry('x', 'Work', 'Database', 'DuckDB').note,
    updated_at: new Date(now).toISOString(),
  };
  const r = select([edited]);
  assert.match(r.memories[0], /DuckDB/);
  assert.doesNotMatch(r.memories[0], /SQLite/);
  assert.ok(!r.stale);
  assert.deepEqual(select([]).memories, []);
});

test('matching topics rank ahead of unrelated recent decisions, capped at three', () => {
  const rows = [
    storage,
    ...['Build', 'Documentation', 'Testing', 'Tools'].map((topic, i) =>
      entry('id' + i, 'Work', topic, 'Choice ' + i, 0)
    ),
  ];
  const { memories } = select(rows);
  assert.equal(memories.length, 3);
  assert.match(memories[0], /SQLite/);
  assert.ok(memories.every((s) => s.length <= 500));
});

test('sensitive assignments, links and overlong or untyped values cannot become project entries', () => {
  for (
    const value of [
      '',
      'x'.repeat(261),
      'api-key=fixture',
      'My password is fixture',
      'https://example.org',
      'hello@example.org',
      'Bearer abcd123456',
    ]
  ) {
    assert.throws(() => entry('z', 'Project', 'Config', value));
  }
  assert.throws(() => entry('z', 'Project', 'Config', 'OK', 1, 'Unreviewed'));
  assert.doesNotThrow(() =>
    entry('z', 'Project', 'Security', 'Require encrypted secret storage and access token rotation')
  );
});

test('long escaped text never becomes truncated context', () => {
  assert.throws(() => entry('id', 'Work', 'Storage', '"'.repeat(210)));
});

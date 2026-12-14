const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {stripTypeScriptTypes} = require('node:module');

// Load the exported detector without starting the Deno gateway.
const source = readFileSync(require.resolve('../supabase/functions/nexus-ai-research/index.ts'), 'utf8');
const detector = source.match(/const REFUSAL\s*=[\s\S]*?export const refused\s*=[\s\S]*?;/);
assert.ok(detector, 'Expected the exported refusal detector');
const gateway = import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes(detector[0])));

test('short refusal', async () => {
  const {refused} = await gateway;
  assert.equal(refused("I'm sorry, I cannot help with that."), true);
});

test('long answer that mentions a limit', async () => {
  const {refused} = await gateway;
  assert.equal(refused("I can't help with the licence question, but here is how the cache works. " + 'x'.repeat(700)), false);
});

test('empty answer', async () => {
  const {refused} = await gateway;
  assert.equal(refused(''), false);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {stripTypeScriptTypes} = require('node:module');

const source = readFileSync(require.resolve('../src/ai/prompt.ts'), 'utf8');
const prompt = import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes(source)));

test('provider refusal fields are recognised even if the response is empty', async () => {
  const {explicitRefusal} = await prompt;
  assert.equal(explicitRefusal({finish_reason: 'content_filter'}), true);
  assert.equal(explicitRefusal({message: {content: '', refusal: 'Policy'}}), true);
  assert.equal(explicitRefusal({message: {refusal: true}}), true);
});

test('an ordinary response mentioning a limit is preserved regardless of length', async () => {
  const {explicitRefusal} = await prompt;
  const prefix = "I can't help with the licence question, but here is how the cache works. ";
  for (const content of [prefix, prefix + 'x'.repeat(700), "I'm sorry, I cannot help with that."]) {
    assert.equal(explicitRefusal({finish_reason: 'stop', message: {content}}), false);
  }
});

test('empty provider text can still enter normal recovery', async () => {
  const {explicitRefusal} = await prompt;
  assert.equal(explicitRefusal(undefined), false);
  assert.equal(explicitRefusal({finish_reason:'stop', message:{content:'', refusal:' '}}), false);
});

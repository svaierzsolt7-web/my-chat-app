const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('index.html');
assert.doesNotMatch(page, /nxResearchAi|nexus-ai[.-]|nexus-studio[.-]/i);
assert.match(page, /nx-rail-home/);
for (const [,src] of page.matchAll(/<script[^>]*src="\.\/([^"?]+)/g)) {
  assert.doesNotMatch(read(src), /nxResearchAiBtn|functions\/v1\/nexus-ai|nexus-ai-research\.js/);
}
const code = read('supabase/functions/nexus-ai-research/index.ts');
let handle;
vm.runInNewContext(code.replace('request: Request','request'), {Response,Deno:{serve(fn){handle=fn}}});
assert.equal(handle({method:'OPTIONS'}).status,204);
assert.equal(handle({method:'POST'}).status,410);
console.log('PASS: Nexus website and retired gateway');

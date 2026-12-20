// Run with node tests/nexus-page.cjs. All requests are handled locally.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

const link = 'https://github.com/svaierzsolt7-web/my-chat-app/blob/main/NEXUS-AI-ARCHITECTURE.md';
const title = 'Nexus AI architecture and verification';
const passages = [
  'The review covered the Nexus AI entry points, request path, tools, persistence, verification, cost controls, tests and deployment.',
  'The engineering route plans and checks language-model proposals. It still needs an external model to generate a general solution.',
  'OpenRouter supplies language generation. Requests use zero prompt and completion price ceilings and deny provider data collection.',
];
const data = {
  research: true, adviserCount: 0, usage: { attempts: 1, today: 9, dailyLimit: null, unlimited: true },
  answers: [{ answer: '**' + title + '** [1]\n\n' + passages[0] +
    '\n\n**Verification limits and technical references**\n' + passages[1] +
    '\n\n**Dependencies and cost boundaries**\n' + passages[2] }],
  toolsUsed: ['Public page reader'],
  verification: { pageMode: 'summary', extractive: true },
  sources: [{
    title, source_url: link, source_type: 'website', license: 'Public page excerpt',
    retrieved_at: '2026-12-13T11:00:00Z', passages,
  }],
};
const root = 'https://fixture.example.org/';
const index = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const styles = index.match(/<link rel="stylesheet" [^>]*>/g);
const entry = index.match(/<script type="module" src="\.\/nexus-ai-research\.js[^"]*"><\/script>/)[0];
const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
  styles.join('') + '<div id="app"><button id="nxResearchAiBtn">Open Nexus</button></div>' + entry;

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 600 });
  page.setDefaultTimeout(5000);
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.user = { id: '37181b5b-9893-4fa1-b358-781e10359bda' };
    window.SUPABASE_URL = location.origin;
    window.KEY = 'fixture';
    window.db = {
      auth: { getSession: async () => ({ data: { session: { access_token: 'fixture' } } }) },
      from: (table) => ({
        select() { return this; },
        order() { return this; },
        limit() {
          return { data: table === 'nx_ai_conversations' ? JSON.parse(localStorage.getItem('chat') || '[]') : [] };
        },
        upsert(row) { localStorage.setItem('chat', JSON.stringify([row])); return {}; },
      }),
    };
  });
  await page.route('**/*', (route) => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin + '/' !== root) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
    if (url.pathname === '/functions/v1/nexus-ai-research') {
      requests.push(req.postDataJSON());
      return route.fulfill({ json: data });
    }
    const file = url.pathname.slice(1);
    if (['nexus-ai-research.js', 'nexus-memory.mjs', 'nexus-projects.mjs', 'nexus-studio.mjs', 'nexus-learning.mjs','nexus-lab.mjs'].includes(file) ||
        styles.some((s) => s.includes('./' + file + '?'))) {
      return route.fulfill({ path: require.resolve('../' + file),
        contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript' });
    }
    return route.abort();
  });
  const input = page.getByLabel('Message Nexus AI');
  const size = () => input.evaluate((q) => [q.clientHeight, q.scrollHeight, q.scrollTop]);
  const details = page.locator('.nxa-page');
  const reply = page.locator('.nxa-assistant');
  for (const restore of [false, true]) {
    await page.goto(root);
    await page.getByText('Open Nexus').click();
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    const [initial, scroll, top] = await size();
    assert.equal(scroll, initial, 'Placeholder must fit without clipping at width ' + width);
    assert.equal(top, 0);
    if (!restore) {
      await input.fill('An example\nwith three\nlines of text');
      const [grown, content] = await size();
      assert.ok(grown > initial && grown >= content, 'Input must grow to fit three lines');
      await input.fill('A long message\n'.repeat(35));
      assert.ok((await size())[0] <= 128);
      await input.fill(link);
      await page.getByRole('button', { name: 'Send' }).click();
    }
    await details.waitFor({ state: 'visible' });
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    assert.deepEqual(await size(), [initial, initial, 0]);
    assert.equal(await input.inputValue(), '');
    assert.equal(requests.length, 1);
    assert.equal(requests[0].question, link);
    assert.deepEqual(requests[0].memories, []);
    const refs = reply.locator('.nxa-msgbody a');
    assert.equal(await refs.count(), 1);
    assert.equal(await refs.getAttribute('href'), link);
    assert.equal(await refs.getAttribute('rel'), 'noopener noreferrer');
    assert.equal(await details.getAttribute('open'), null);
    assert.equal(await details.locator('summary').innerText(), 'Source · github.com');
    assert.doesNotMatch(await reply.innerText(), /0 eligible|1 public references|1 AI reservations|Tools used|Evidence check/);
    assert.ok(await reply.evaluate((el) => el.getBoundingClientRect().top >= el.parentElement.getBoundingClientRect().top - 1),
      'Start of a long answer must be visible');
    assert.ok(await page.locator('#nxResearchAiDialog').evaluate((d) =>
      d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight));
    await details.locator('summary').click();
    await page.waitForFunction(() => {
      const first = document.querySelector('.nxa-page p').getBoundingClientRect();
      const thread = document.querySelector('[role=log]').getBoundingClientRect();
      return first.top >= thread.top && first.top < thread.bottom;
    });
    assert.deepEqual(await details.locator('p').allTextContents(), passages);
    if (!restore) {
      assert.match(await details.innerText(), /Hosted · Free provider · 1 attempt/);
      assert.doesNotMatch(await details.innerText(), /9 \/ 45 today/);
    }
    assert.equal(await details.locator('a').getAttribute('href'), link);
    await page.locator('.nxa-privacy summary').click();
    assert.match(await page.locator('.nxa-privacy').innerText(), /Mwmbl, Wiby.*Free routes only/);
  }
  assert.deepEqual(errors, []);
  console.log(width + ' × ' + height + ' composer, page summary, citation, privacy and reload passed.');
  await page.close();
}

(async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/chromium') ? { executablePath: '/usr/bin/chromium' } : {});
  try {
    for (const [width, height] of [[320, 640], [360, 740], [393, 773], [1366, 900]]) {
      await check(browser, width, height);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });

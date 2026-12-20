// Run with node tests/nexus-style.cjs. All requests are handled locally.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

const root = 'https://fixture.example.org/';
const index = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const styles = index.match(/<link rel="stylesheet" [^>]*>/g);
const entry = index.match(/<script type="module" src="\.\/nexus-ai-research\.js[^"]*"><\/script>/)[0];
const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">' +
  styles.join('') + '<div id="app"><button id="nxResearchAiBtn">Open Nexus</button></div>' + entry;
const partial = 'Opening paragraph.\n'.padEnd(31990, 'More text. ') + 'Last line.';
const preferences = { style: 'raw', personality: 'dark', length: 'detailed' };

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
        limit() { return { data: table === 'nx_ai_conversations' ? JSON.parse(localStorage.getItem('chat') || '[]') : [] }; },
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
      const answer = requests.length === 1 ? { code: 'partial', answer: partial } : { code: 'ok', answer: 'Closing paragraph.' };
      return route.fulfill({ json: { answers: [answer] } });
    }
    const file = url.pathname.slice(1);
    if (['nexus-ai-research.js', 'nexus-memory.mjs', 'nexus-projects.mjs', 'nexus-studio.mjs', 'nexus-learning.mjs','nexus-lab.mjs'].includes(file) ||
        styles.some((s) => s.includes('./' + file + '?'))) {
      return route.fulfill({ path: require.resolve('../' + file),
        contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript' });
    }
    return route.abort();
  });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const input = page.getByLabel('Message Nexus AI');
  const dialog = page.getByRole('dialog', { name: 'Reply style' });
  const radio = (name) => dialog.getByRole('radio', { name, exact: true });
  const open = async () => {
    await page.goto(root);
    await button('Open Nexus').click();
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
  };
  await open();
  await input.fill('My unsent draft');
  await button('Style').click();
  assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth && d.offsetHeight <= innerHeight));
  for (const name of ['Direct', 'Natural', 'Detailed']) assert.ok(await radio(name).isChecked());
  for (const name of ['Raw', 'Dark humour', 'Brief', 'Detailed']) await radio(name).check();
  assert.ok(await dialog.evaluate((d) => d.scrollHeight <= d.clientHeight));
  await button('Save').click();
  assert.equal(await input.inputValue(), 'My unsent draft');
  await button('Style').click();
  await button('Reset').click();
  for (const name of ['Direct', 'Natural', 'Detailed']) assert.ok(await radio(name).isChecked());
  await button('Cancel').click();
  await open();
  await button('Style').click();
  for (const name of ['Raw', 'Dark humour', 'Detailed']) assert.ok(await radio(name).isChecked());
  await button('Cancel').click();

  await input.fill('Write a long story.');
  await button('Send').click();
  const more = button('Continue reply');
  await more.waitFor();
  assert.equal(requests[0].mode, 'chat');
  assert.deepEqual(requests[0].preferences, preferences);
  await open();
  await more.waitFor();
  const reply = page.locator('.nxa-assistant');
  assert.equal(await reply.locator('.nxa-msgbody').textContent(), partial);
  assert.ok(await reply.evaluate((el) => el.getBoundingClientRect().top >= el.parentElement.getBoundingClientRect().top - 1));
  await input.fill('My unsent draft');
  await more.click();
  assert.equal(await input.inputValue(), 'My unsent draft');
  assert.equal(requests.length, 1);
  await input.fill('');
  await more.click();
  await page.getByText('Closing paragraph.', { exact: true }).waitFor();
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[1].preferences, preferences);
  assert.deepEqual(requests[1].history.at(-1), { role: 'assistant', content: partial.slice(-1500) });
  assert.equal(await more.count(), 0);
  for (const [mode, name] of [['research', 'Research'], ['engineering', 'Engineer']]) {
    await button(name).click();
    await input.fill('Tell me about queueing theory.');
    await button('Send').click();
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    assert.equal(requests.at(-1).mode, mode);
    assert.deepEqual(requests.at(-1).preferences, preferences);
    assert.equal(await button(name).getAttribute('aria-pressed'), 'false');
    assert.match(await page.locator('.nxa-style-summary').textContent(), /^Raw/);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width + ' × ' + height + ' reply styles, reload and continuation passed.');
}

(async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/chromium') ? { executablePath: '/usr/bin/chromium' } : {});
  try {
    await check(browser, 320, 640);
    await check(browser, 1366, 900);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });

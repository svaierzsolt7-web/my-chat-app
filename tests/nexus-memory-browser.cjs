// Run with Playwright and Chromium. Only the database and the AI gateway are
// fixtures. The app, model, browser hashing and ranking code run as shipped.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch(
    fs.existsSync('/usr/bin/chromium') ? { executablePath: '/usr/bin/chromium' } : {},
  );
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 750 } });
    page.setDefaultTimeout(5000);
    const errors = [], requests = [], calls = [], revisions = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const origin = 'https://fixture.example.org', base = '/my-chat-app/';
    const old = '2024-01-01T00:00:00Z', recent = '2025-01-02T00:00:00Z';
    const notes = [
      { id: 'vehicle', note: 'I recently purchased a new automobile', created_at: old },
      { id: 'old', note: 'I live in Rome', created_at: old },
      { id: 'home', note: 'I live in London', created_at: recent },
    ];
    const chats = [{
      id: 'prior',
      title: 'Prior',
      updated_at: old,
      messages: [
        { role: 'user', content: 'I ride a bicycle to work', context: true },
        { role: 'user', content: 'How do I organise my files?', context: true },
        { role: 'user', content: 'How do I review a confidential project?', context: true, projectSession: 'other-project' },
        { role: 'user', content: 'Remember that I live in Rome', context: true },
        { role: 'assistant', content: 'Saved Rome', context: true },
      ],
    }];
    const cutoffs = [];
    let broken = false, downloads = 0, reads = 0, failNext = false;
    const tables = {
      nx_ai_personal_memory: notes,
      nx_ai_conversations: chats,
      nx_ai_memory_cutoffs: cutoffs,
    };
    await page.exposeFunction('selectFixture', (table, limit, offset=0) => {
      if (table === 'nx_ai_personal_memory') reads++;
      return { data: tables[table].slice(offset, offset+limit) };
    });
    await page.exposeFunction('upsertFixture', (row) => {
      const i = chats.findIndex((c) => c.id === row.id);
      if (i !== -1) chats.splice(i, 1);
      chats.unshift(row);
      return {};
    });
    await page.exposeFunction('chatRowFixture', (id) => ({data:chats.find(c=>c.id===id)||null}));
    await page.exposeFunction('renameFixture', (id,old,title) => {const row=chats.find(c=>c.id===id&&c.title===old);if(!row)return {data:null};row.title=title;return {data:{id,title}};});
    await page.exposeFunction('insertFixture', (row) => {
      notes.push({ ...row, created_at: new Date().toISOString(), id: row.id || 'new' });
      return {};
    });
    await page.exposeFunction('rpcFixture', (name, args) => {
      if(name==='nx_ai_lab')return {data:{enabled:true,hits:[],rules:[],guides:[],topics:[]}};
      assert.equal(name, 'nx_ai_revise_memory');
      revisions.push(args);
      const index = notes.findIndex((n) => n.id === args.note_id), note = notes[index];
      if (!note || args.expected_revision !== (note.updated_at || note.created_at)) {
        return { error: 'stale' };
      }
      const now = new Date().toISOString();
      for (const category of args.old_categories) {
        cutoffs.push({ category, through_time: args.expected_revision });
      }
      cutoffs.push({ category: 'last_change', through_time: now });
      if (args.replacement === null) notes.splice(index, 1);
      else Object.assign(note, { note: args.replacement, updated_at: now });
      return {};
    });
    await page.addInitScript(() => {
      window.user = { id: '37181b5b-9893-4fa1-b358-781e10359bda' };
      window.SUPABASE_URL = location.origin;
      window.KEY = 'fixture';
      window.db = {
        auth: { getSession: async () => ({ data: { session: { access_token: 'fixture' } } }) },
        from: (table) => ({
          select() {
            return this;
          },
          order() {
            return this;
          },
          limit: (n) => selectFixture(table, n, 0),
          range: (a,b) => selectFixture(table,b-a+1,a),
          eq(key,value){this.filters={...this.filters,[key]:value};return this;},
          single(){return chatRowFixture(this.filters.id);},
          update(patch){this.patch=patch;return this;},
          maybeSingle(){return renameFixture(this.filters.id,this.filters.title,this.patch.title);},
          upsert: upsertFixture,
          insert: insertFixture,
        }),
        rpc: rpcFixture,
      };
    });
    const entry = fs.readFileSync(require.resolve('../index.html'), 'utf8').match(
      /<script type="module" src="\.\/nexus-ai-research\.js[^"]*"><\/script>/,
    )[0];
    await page.route('**/*', async (route) => {
      const req = route.request(), url = new URL(req.url());
      requests.push(req.url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === base) {
        return route.fulfill({
          contentType: 'text/html',
          body: '<div id="app"><button id="nxResearchAiBtn">Open Nexus</button></div>' + entry,
        });
      }
      const path = url.pathname.slice(base.length);
      if (['nexus-ai-research.js', 'nexus-memory.mjs', 'nexus-projects.mjs', 'nexus-studio.mjs', 'nexus-learning.mjs','nexus-lab.mjs'].includes(path)) {
        return route.fulfill({
          path: require.resolve('../' + path),
          contentType: 'application/javascript',
        });
      }
      if (path === 'assets/memory/potion-2m-q8.bin') {
        downloads++;
        assert.equal(req.method(), 'GET');
        assert.equal(req.headers().referer, undefined);
        assert.equal(url.search, '');
        return route.fulfill(
          broken
            ? { body: 'wrong checksum' }
            : { path: require.resolve('../' + path), contentType: 'application/octet-stream' },
        );
      }
      if (url.pathname === '/functions/v1/nexus-ai-research') {
        const payload = req.postDataJSON();
        calls.push(payload);
        if(failNext==='stop'){
          failNext=false;
          return route.fulfill({json:{answers:[{code:'stop',answer:'',error:'Free model recovery unsuccessful: The model returned no answer (stop). (first route: model_timeout)'}],usage:{attempts:2,fallbackUsed:true}}});
        }
        if(failNext){failNext=false;return route.fulfill({status:503,body:'temporary fixture failure'});}
        if (payload.mode === 'engineering') {
          const answer = 'Example\n```js\nconst a = [1]; const b = a[0] ** 2; // <img> **more**\n```';
          return route.fulfill({
            json: {
              memoryCount: 0,
              answers: [{ answer }],
              engineering: {
                goal: 'implement',
                checks: [{ kind: 'JavaScript', ok: true, detail: 'Parsed as an ES2025 module.' }],
                missing: [],
              },
            },
          });
        }
        const answer = payload.memories.join(' ') || 'No remembered facts';
        return route.fulfill({ json: { memoryCount: payload.memories.length, answers: [{ answer }] } });
      }
      return route.abort();
    });
    const button = (name) => page.getByRole('button', { name, exact: true });
    const click = (name) => button(name).click();
    async function open() {
      await page.goto(origin + base);
      await click('Open Nexus');
      await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    }
    async function ask(question) {
      const n = calls.length;
      await page.getByLabel('Message Nexus AI').fill(question);
      await click('Send');
      await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
      assert.equal(calls.length, n + 1);
      return calls.at(-1);
    }
    const saved = async () => {
      await click('Memory');
      await click('Saved preferences and facts');
      await page.getByLabel('Preference to remember').waitFor();
    };
    await open();
    await click('New chat');
    const overviewQuestion = 'What do you remember of our past conversations?';
    const beforeOverview = calls.length;
    await page.getByLabel('Message Nexus AI').fill(overviewQuestion);
    await click('Send');
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    await page.getByText(/Recent discussion topics/).waitFor();
    assert.equal(calls.length, beforeOverview);
    const recap=chats[0].messages.at(-1);
    assert.match(recap.content,/bicycle|automobile|London/);
    assert.match(recap.content,/organise my files/);
    assert.doesNotMatch(recap.content,/confidential project|Rome/);
    assert.equal(recap.privateWork,true);
    assert.equal(recap.context,false);
    assert.equal(chats[0].messages.at(-2).privateWork,true);
    await click('New chat');
    const beforeTopic=calls.length;
    await page.getByLabel('Message Nexus AI').fill('What did we discuss about files?');
    await click('Send');
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    await page.getByText(/I found these earlier messages/).waitFor();
    assert.equal(calls.length,beforeTopic);
    assert.match(chats[0].messages.at(-1).content,/organise my files/);
    assert.doesNotMatch(chats[0].messages.at(-1).content,/confidential project|automobile/);
    assert.equal(chats[0].messages.at(-1).privateWork,true);
    await click('New chat');
    assert.match((await ask('How do I commute?')).memories[0], /bicycle/);
    assert.match((await ask('What vehicle did I buy?')).memories[0], /automobile/);
    await page.getByText(/includes a match by meaning/).first().waitFor();
    assert.equal(downloads, 1);
    await click('Memory');
    await page.getByLabel('Search memories').fill('vehicle');
    await page.getByText('I live in Rome', { exact: true }).waitFor({ state: 'detached' });
    await page.getByText('I recently purchased a new automobile', { exact: true }).waitFor();
    await click('Review note');
    assert.match(await page.getByLabel('Edit saved memory').first().inputValue(), /automobile/);
    await click('Back to chat');
    const where = 'Where do I live?';
    assert.match((await ask(where)).memories[0], /London/);
    await saved();
    const home = page.locator('.nxa-card').filter({
      has: page.getByRole('button', { name: 'Forget note' }),
    }).last();
    assert.match(await home.getByLabel('Edit saved memory').inputValue(), /London/);
    await home.getByLabel('Edit saved memory').fill('I live in Paris');
    await home.getByText('Save changes').click();
    await page.waitForFunction(() =>
      document.querySelector('[aria-label="Edit saved memory"]')?.value === 'I live in Paris'
    );
    assert.deepEqual(revisions[0].old_categories, ['location']);
    await click('Back to chat');
    const edited = await ask(where);
    assert.match(edited.memories[0], /Paris/);
    assert.doesNotMatch(JSON.stringify(edited), /London|Rome/);
    await saved();
    page.once('dialog', (d) => d.dismiss());
    await button('Forget note').last().click();
    assert.equal(notes.length, 3);
    page.once('dialog', (d) => d.accept());
    await button('Forget note').last().click();
    await button('Forget note').nth(2).waitFor({ state: 'detached' });
    await click('Back to chat');
    assert.doesNotMatch(JSON.stringify(await ask(where)), /Rome|London|Paris/);
    await saved();
    await page.getByLabel('Preference to remember').fill('I prefer vegan meals');
    await click('Save memory');
    await button('Forget note').nth(2).waitFor();
    await click('Back to chat');
    const dinner = 'Can you plan my dinner?';
    assert.match((await ask(dinner)).memories[0], /vegan/);
    await click('Memory');
    await click('Recall across chats: On');
    await click('Back to chat');
    await open();
    const before = reads;
    const beforeOffOverview = calls.length;
    await page.getByLabel('Message Nexus AI').fill(overviewQuestion);
    await click('Send');
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    await page.getByText(/Recall across chats is turned off in this browser/).waitFor();
    assert.equal(calls.length,beforeOffOverview);
    assert.equal(reads,before);
    const off = await ask(dinner);
    assert.equal(off.memoryEnabled, false);
    assert.deepEqual(off.memories, []);
    assert.doesNotMatch(JSON.stringify(off.history), /vegan|London|Paris|automobile/);
    assert.equal(reads, before);
    assert.equal(downloads, 1);
    await click('Memory');
    await click('Recall across chats: Off');
    await click('Back to chat');
    broken = true;
    const fallback = await ask(dinner);
    assert.match(fallback.memories[0], /vegan/);
    await page.getByText(/Local memory model unavailable/).waitFor();
    assert.equal(downloads, 2);
    broken = false;
    await click('Memory');
    const expandProject = async () =>
      page.locator('summary').filter({ hasText: 'Project memory' }).click();
    await expandProject();
    await page.getByLabel('Review project').selectOption({ label: 'New project' });
    await page.getByLabel('Project name').fill('Atlas');
    await page.getByLabel('Project topic').fill('Storage');
    const value = page.getByLabel('Project decision or requirement');
    await value.fill('Use SQLite');
    await click('Save project entry');
    await page.getByText(/Confirm that the entry is current/).waitFor();
    const confirmEntry = () => page.getByRole('checkbox').check();
    await confirmEntry();
    await click('Save project entry');
    await click('Use for this chat');
    await click('Back to chat');
    const scoped = await ask('Design the storage layer for my private dataset');
    assert.equal(scoped.projectActive, true);
    assert.deepEqual(scoped.history, []);
    assert.equal(scoped.memories.length, 1);
    assert.match(scoped.memories[0], /SQLite/);
    await click('Memory');
    await expandProject();
    await click('Edit or renew');
    await value.fill('Use PostgreSQL');
    await confirmEntry();
    await click('Save project changes');
    await page.getByText('Project entry saved.').waitFor();
    await click('Back to chat');
    const revised = await ask('Review the storage choice');
    assert.match(revised.memories[0], /PostgreSQL/);
    assert.doesNotMatch(JSON.stringify(revised), /SQLite/);
    await click('Memory');
    await expandProject();
    await click('Stop using project');
    await click('Back to chat');
    const ordinary = await ask('What do you remember about me?');
    assert.equal(ordinary.projectActive, false);
    assert.doesNotMatch(JSON.stringify(ordinary), /SQLite|Atlas|PostgreSQL|private dataset/);
    await click('New chat');
    await click('Engineer');
    const proposal = await ask('Implement a square function');
    assert.equal(proposal.mode, 'engineering');
    assert.match(await page.locator('pre code').innerText(), /a = \[1\].*\*\* 2.*<img> \*\*more\*\*/);
    assert.equal(await page.locator('pre img,pre strong,pre a').count(), 0);
    await page.locator('summary').filter({ hasText: 'Engineering' }).click();
    await page.getByText(/Parsed as an ES2025/).waitFor();
    await open();
    await page.locator('summary').filter({ hasText: 'Engineering' }).waitFor();
    await click('Memory');
    await expandProject();
    await page.getByLabel('Review project').selectOption({ label: 'Atlas' });
    page.once('dialog', (d) => d.accept());
    await click('Forget entry');
    await page.getByText('Project entry removed.').waitFor();
    assert.ok(!notes.some((n) => n.note.includes('@nexus.project:')));
    await click('Back to chat');
    const countBefore = calls.length;
    await page.getByLabel('Message Nexus AI').fill('api_key=syntheticexample123');
    await click('Send');
    await page.getByText(/Remove credential-like values before sending/).waitFor();
    assert.equal(calls.length, countBefore);
    assert.doesNotMatch(JSON.stringify(chats), /syntheticexample123/);
    page.once('dialog',d=>d.accept());
    await click('New chat');
    failNext=true;
    const recoveryQuestion='Explain the water cycle.';
    await ask(recoveryQuestion);
    await button('Retry').waitFor();
    assert.equal(chats[0].messages.length,1);
    assert.equal(chats[0].messages[0].pendingRequest,true);
    await open();
    await button('Retry').waitFor();
    const beforeRetry=calls.length;
    await page.getByLabel('Message Nexus AI').fill('My unsent draft');
    await click('Retry');
    assert.equal(await page.getByLabel('Message Nexus AI').inputValue(),'My unsent draft');
    assert.equal(calls.length,beforeRetry);
    await page.getByLabel('Message Nexus AI').fill('');
    failNext='stop';
    await click('Retry');
    await page.getByText('No reply came back. Your question is saved. Select Retry to try again.').waitFor();
    assert.equal(chats[0].messages.length,1);
    assert.equal(chats[0].messages[0].pendingRequest,true);
    await click('Retry');
    await page.waitForFunction(() => !document.querySelector('.nxa-primary').disabled);
    assert.equal(calls.length,beforeRetry+2);
    assert.equal(chats[0].messages.length,2);
    assert.equal(chats[0].messages[0].pendingRequest,false);
    assert.equal(chats[0].messages[0].content,recoveryQuestion);
    assert.equal(await button('Retry').count(),0);
    await open();
    assert.equal(await button('Retry').count(),0);
    const historyCalls=calls.length;
    const originalChat=chats[0].id;
    for(let i=0;i<55;i++)chats.push({id:'older-'+i,title:'Archive example '+i,updated_at:old,messages:[{role:'user',content:'Archive example '+i,context:true}]});
    await click('Chats');
    const titleSearch=page.getByLabel('Search chat titles');
    await titleSearch.fill('water CYCLE');
    assert.equal(await page.locator('.nxa-library-card').count(),1);
    await page.locator('.nxa-library-card').getByRole('button',{name:'Rename',exact:true}).click();
    await page.getByLabel('New chat title').fill('Water cycle revision');
    await click('Save title');
    await page.getByText('Chat title saved.',{exact:true}).waitFor();
    assert.equal(chats.find(c=>c.id===originalChat).title,'Water cycle revision');
    assert.equal(chats.find(c=>c.id===originalChat).messages.length,2);
    await titleSearch.fill('Archive example 54');
    await page.getByText('No loaded chat titles match your search.',{exact:true}).waitFor();
    await click('Load older chats');
    await page.locator('.nxa-library-card').getByText('Archive example 54',{exact:true}).waitFor();
    await click('Back to chat');
    await page.getByLabel('Message Nexus AI').fill('Unsent history draft');
    await click('Chats');
    await page.getByLabel('Search chat titles').fill('Archive example 0');
    page.once('dialog',d=>d.dismiss());
    const exactArchiveCard=page.locator('.nxa-library-card').filter({has:page.getByText('Archive example 0',{exact:true})});
    assert.equal(await exactArchiveCard.count(),1);
    await exactArchiveCard.getByRole('button',{name:'Open',exact:true}).click();
    await click('Back to chat');
    assert.equal(await page.getByLabel('Message Nexus AI').inputValue(),'Unsent history draft');
    await page.getByLabel('Message Nexus AI').fill('');
    await open();
    await click('Chats');
    await page.getByLabel('Search chat titles').fill('water cycle revision');
    await page.locator('.nxa-library-card').getByText('Water cycle revision',{exact:true}).waitFor();
    assert.equal(calls.length,historyCalls);
    assert.ok(requests.every((r) => new URL(r).origin === origin));
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), [
      'nexus-ai-recall-37181b5b-9893-4fa1-b358-781e10359bda',
    ]);
    assert.deepEqual(errors, []);
    console.log(
      'Memory, reload, opt-out, fallback, project isolation, edits, deletion, literal code and pre-save checks passed.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

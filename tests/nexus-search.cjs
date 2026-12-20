// Run with node tests/nexus-search.cjs. All chat data and replies are fixtures.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const script=fs.readFileSync(require.resolve('../nexus-ai-research.js'),'utf8');

(async()=>{
 const browser=await chromium.launch(fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:375,height:750}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const html='<div id="app"><button id="nxResearchAiBtn">Open Nexus</button></div>';
  await page.route('**/*',route=>route.fulfill(['/nexus-memory.mjs','/nexus-projects.mjs','/nexus-studio.mjs','/nexus-learning.mjs','/nexus-lab.mjs'].includes(new URL(route.request().url()).pathname)
   ?{contentType:'application/javascript',path:require.resolve('..'+new URL(route.request().url()).pathname)}
   :{contentType:'text/html',body:html}));
  await page.addInitScript(()=>{
   window.user={id:'37181b5b-9893-4fa1-b358-781e10359bda'};
   window.SUPABASE_URL='https://db.example.org';window.KEY='fixture';
   window.db={
    auth:{getSession:async()=>({data:{session:{access_token:'fixture'}}})},
    from:table=>({
     select(){return this},order(){return this},
     limit(){return {data:table==='nx_ai_conversations'?JSON.parse(localStorage.getItem('chat')||'[]'):[]}},
     upsert(row){localStorage.setItem('chat',JSON.stringify([row]));return {}}
    })
   };
   const results={
    answers:[{answer:'A **solar eclipse [3]** occurs [1]. Unknown [2] and [7]. <img src=x>'}],
    sources:['https://first.org/page','javascript:alert(1)','https://second.org/page','https://127.0.0.1/'].map(source_url=>({title:'<sample>',source_url,source_type:'website',license:'Public page excerpt',preview:'<script>ignored</script>',passages:['Cited evidence <img src=x> from '+source_url]})),
    verification:{checked:1,multiple:1,differences:1,withheld:1},
    webSearch:{providers:['Mwmbl','Wiby','https://invalid.org'],status:'read',read:2}
   };
   window.modes=[];
   window.fetch=async(url,init)=>{
    const {mode}=JSON.parse(init.body);
    window.modes.push(mode);
    return Response.json(mode==='chat'?{answers:[{answer:'Surely this is a direct reply.'}]}:results);
   };
  });
  for(const restoring of [false,true]){
   await page.goto('https://fixture.example.org/');
   await page.addScriptTag({content:script,type:'module'});
   await page.waitForSelector('#nxResearchAiDialog',{state:'attached',timeout:4000});
   await page.getByText('Open Nexus').click();
   if(!restoring){
    const input=page.getByLabel('Message Nexus AI');
    const research=page.getByRole('button',{name:'Research',exact:true});
    assert.equal(await research.getAttribute('aria-pressed'),'false');
    await input.fill('How does a solar eclipse work?');
    await page.locator('button[type=submit]').click();
    await page.getByText('Surely this is a direct reply.').waitFor({timeout:4000});
    assert.equal(await page.locator('.nxa-search').count(),0);
    await research.click();
    assert.equal(await research.getAttribute('aria-pressed'),'true');
    assert.equal(await input.getAttribute('placeholder'),'Search the web…');
    await input.fill('How does a solar eclipse work?');
    await page.locator('button[type=submit]').click();
   }
   await page.waitForSelector('.nxa-search',{timeout:4000});
   if(!restoring){
    assert.deepEqual(await page.evaluate(()=>window.modes),['chat','research']);
    assert.equal(await page.getByRole('button',{name:'Research',exact:true}).getAttribute('aria-pressed'),'false');
   }
   const links=page.locator('.nxa-msgbody a');
   assert.deepEqual(await links.evaluateAll(a=>a.map(n=>n.href)),['https://second.org/page','https://first.org/page']);
   assert.equal(await page.locator('.nxa-card a').count(),2);
   assert.deepEqual(await page.locator('.nxa-card a').allTextContents(),['1. <sample>','3. <sample>']);
   assert.match(await page.locator('.nxa-check').textContent(),/matched across sites.*Possible disagreement.*withheld/);
   const detail=page.locator('.nxa-card details').last();
   await detail.locator('summary').click();
   assert.match(await detail.locator('p').innerText(),/Cited evidence <img src=x> from https:\/\/second.org/);
   assert.equal(await page.locator('.nxa-search a[href="https://wiby.me/"]').count(),1);
   assert.equal(await page.locator('.nxa-search a[href="https://mwmbl.org/"]').count(),1);
   assert.equal(await page.locator('.nxa-msg a:not([rel="noopener noreferrer"]), .nxa-msg img, .nxa-msg script').count(),0);
   assert.deepEqual(errors,[]);
  }
  console.log('Inline references, attribution, unsafe URLs and saved chat restoration passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

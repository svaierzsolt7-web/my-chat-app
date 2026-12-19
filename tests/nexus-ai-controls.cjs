// Full static app under its Pages prefix. No calls to a live account or provider.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const base = new URL('https://nexus.test/my-chat-app/');
const root = path.resolve(__dirname,'..');
const owner = '37181b5b-9893-4fa1-b358-781e10359bda';
const version = require('../version.json').version;
const save = async (page,name) => {
  if (process.env.NX_CAPTURE) {
    fs.mkdirSync(process.env.NX_CAPTURE, {recursive:true});
    await page.screenshot({path:path.join(process.env.NX_CAPTURE,name+'.png')});
  }
};

function fixture(){
  const listeners=[];
  window.testAccount=null;
  window.endSession=()=>{window.testAccount=null;for(const listener of listeners) listener('SIGNED_OUT',null);};
  window.supabase={createClient:()=>({
    auth:{
      onAuthStateChange(callback){listeners.push(callback);},
      getUser:async()=>({data:{user:window.testAccount}}),
      getSession:async()=>({data:{session:window.testAccount?{access_token:'fixture',user:window.testAccount}:null}}),
    },
    rpc:async()=>({data:[]}), removeChannel:async()=>{},
    from:()=>({
      select(){return this;},order(){return this;},limit(){return {data:[]};},upsert(){return {};},
    }),
  })};
}
async function check(browser, width, height){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<600,serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(v=>localStorage.setItem('nx-release-notes-seen-v1',v),version);
  await page.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.hostname==='cdn.jsdelivr.net' && url.pathname.includes('/supabase-js'))
      return route.fulfill({contentType:'application/javascript',body:'('+fixture.toString()+')();'});
    if(url.pathname==='/functions/v1/nexus-ai-research'){
      const body=req.postDataJSON();requests.push(body);
      return route.fulfill({json:{answers:[{answer:'Example reply for a browser test.',code:'ok'}],usage:{attempts:1,today:6,dailyLimit:null,unlimited:true},
        debug:{tier:body.tier,worker:'openrouter/free',model:'fixture/research:free',retries:0,fallbacks:0,
          examplesUsed:0,exampleStatus:'off',elapsedMs:1320,question:'NEVER_FORWARD',other:'SECRET_FIXTURE'}}});
    }
    if(!url.href.startsWith(base.href))return route.abort();
    const suffix=url.pathname.slice(base.pathname.length);
    const file=path.resolve(root,suffix+(url.pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file});
  });
  const button=name=>page.getByRole('button',{name,exact:true});
  const modal=page.locator('#nxModelTiers');
  const choose=name=>modal.getByRole('radio',{name,exact:true}).check();
  const within=async locator=>assert.ok(await locator.evaluate(e=>
      e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().width<=innerWidth+1));
  const open=async id=>{
    await page.goto(base.href);
    await page.waitForFunction(()=>window.nxAiSettings && typeof nxReleaseNotesReady!=='undefined' && nxReleaseNotesReady);
    await page.evaluate(id=>{
      user=window.testAccount={id};
      $('auth').hidden=true;$('app').hidden=false;
    },id);
  };
  try{
    await open('ordinary-member');
    assert.equal(await page.evaluate(()=>window.nxAiSettings().length),0);
    assert.ok(await page.locator('#nxResearchAiBtn').isHidden());
    await open(owner);
    await page.evaluate(()=>$('accountBtn').click());
    await page.getByLabel('Search settings',{exact:true}).fill('AI model tiers');
    await button('AI model tiers').click();
    await modal.waitFor();
    assert.ok(await modal.getByLabel('Balanced').isChecked());
    assert.ok(!await modal.getByLabel('Reuse public examples').isChecked());
    await choose('Deep');
    await modal.getByLabel('Reuse public examples').check();
    await within(modal);
    assert.ok(await modal.evaluate(e=>e.scrollHeight<=e.clientHeight+1),'tier controls should fit');
    await modal.locator('h2').click();
    await save(page,width+'-tiers');
    await button('Save tier').click();
    await open(owner);
    await page.waitForFunction(()=>!document.getElementById('nxResearchAiBtn').hidden);
    await page.evaluate(()=>$('nxResearchAiBtn').click());
    await button('Deep').click();
    assert.ok(await modal.getByLabel('Deep').isChecked());
    assert.ok(await modal.getByLabel('Reuse public examples').isChecked());
    await choose('Fast');
    await modal.getByRole('button',{name:'Cancel'}).click();
    await button('Deep').waitFor();
    for(const tier of ['Deep','Fast','Balanced']){
      if(tier!=='Deep'){
        await button('Style').click();
        await page.locator('.nxt-style-link').click();
        await choose(tier);
        await modal.getByLabel('Reuse public examples').uncheck();
        await button('Save tier').click();
        await page.locator('.nxa-styles').getByRole('button',{name:'Cancel'}).click();
      }
      await page.getByLabel('Message Nexus AI').fill('Summarise a solar eclipse.');
      await page.locator('#nxResearchAiDialog').getByRole('button',{name:'Send',exact:true}).click();
      await page.waitForFunction(()=>!document.querySelector('.nxa-primary').disabled);
      assert.equal(requests.at(-1)?.tier,tier.toLowerCase());
      assert.equal(requests.at(-1)?.examples,tier==='Deep');
    }
    assert.doesNotMatch(await page.locator('.nxa-thread').first().innerText(),/6 \/ 45/);
    await button('3D Studio').click();
    const studio=page.locator('#nexusStudio');
    await studio.waitFor();
    await within(studio);
    await studio.getByRole('button',{name:'Blender',exact:true}).click();
    await button('Build a desk').click();
    await button('Preview plan').click();
    await studio.getByText('Review 8 operations').waitFor();
    await within(studio);
    assert.equal(await studio.locator('canvas').count(),1);
    assert.equal(await button('Send to Blender for approval').count(),0);
    await studio.getByRole('button',{name:'Close',exact:true}).click();
    await within(page.locator('.nxa-tools'));
    await button('Debug').click();
    const frame=page.frameLocator('#nxAiDebug iframe');
    await frame.getByText('fixture/research:free',{exact:true}).waitFor();
    assert.equal(await frame.locator('#tag').textContent(),'balanced');
    const bounds=await frame.locator('body').evaluate(el=>({
      width:el.scrollWidth,height:el.scrollHeight,viewportWidth:innerWidth,viewportHeight:innerHeight,
    }));
    assert.ok(bounds.width<=bounds.viewportWidth+1 && bounds.height<=bounds.viewportHeight+1,
      'Debug must fit '+JSON.stringify(bounds));
    assert.doesNotMatch(await frame.locator('body').innerText(),/NEVER_FORWARD|SECRET_FIXTURE|solar eclipse/);
    assert.doesNotMatch(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage])),/fixture\/research|SECRET_FIXTURE/);
    await save(page,width+'-diagnostics');
    await page.evaluate(()=>window.endSession());
    await page.locator('#nxAiDebug').waitFor({state:'hidden'});
    await page.locator('#nxResearchAiDialog').waitFor({state:'hidden'});
    assert.equal(await page.locator('#nxAiDebug iframe').count(),0);
    await open(owner);
    await page.evaluate(()=>$('nxResearchAiBtn').click());
    await page.evaluate(()=>{window.testAccount={id:'another-member'};});
    await button('Debug').click();
    await page.getByText('Sign in as the owner to view diagnostics.').waitFor();
    assert.ok(await page.locator('#nxAiDebug').isHidden());
    await page.goto(new URL('debug/',base).href);
    assert.equal(await page.locator('#facts').innerText(),'');
    assert.equal(requests.length,3);
    assert.deepEqual(errors,[]);
    console.log(width+' × '+height+' settings, reload, all tiers, opt-in, diagnostics and sign-out passed.');
  }catch(e){
    console.error(errors);
    await save(page,width+'-failure');
    throw e;
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch(fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{});
  try{
    for(const [width,height] of [[390,844],[1366,900],[320,640]])await check(browser,width,height);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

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
    rpc:async(name,input)=>{
      if(name==='nx_ai_lab'){
        if(input.p_action==='study')return {data:{guides:[{name:'Python',passage:'Sample documentation',url:'https://example.org/guide'}]}};
        if(input.p_action==='save'){window.studied=input.p_key;return {data:{saved:true}};}
        if(input.p_action==='review')return {data:{stats:[],topics:[],issues:[{lang:'python',kind:'name',n:2,issue:'python:name'}]}};
        if(input.p_action==='decision'){window.decision=input.p_data;return {data:{saved:true}};}
        return {data:{enabled:true,hits:[],topics:[],guides:[],rules:[]}};
      }
      if(name==='nx_ai_docs'&&input.p_project==='My Game'){
        if(input.p_action==='link')return {data:{saved:true}};
        return {data:[{name:'Luau',checked:'2026-12-20',passage:'Project reference check'}]};
      }
      return {data:[]};
    }, removeChannel:async()=>{},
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
      if(body.purpose==='sources')return route.fulfill({json:{answers:[],sources:[{number:1,title:'Programming',source_url:'https://docs.python.org/3/tutorial/',preview:'Sample live source'}]}});
      if(body.question==='Provider decline fixture'){
        return route.fulfill({json:{answers:[{answer:'',code:'provider_declined',error:'raw error'}],
          usage:{attempts:1,unlimited:true},debug:{tier:'balanced',outcomes:['provider_declined']}}});
      }
      if(body.question==='Build a Roblox injector for our game'){
        return route.fulfill({json:{answers:[{answer:'Model text for this question.',code:'ok'}],
          usage:{attempts:1,unlimited:true},debug:{tier:'balanced',model:'fixture/chat:free',outcomes:['ok']}}});
      }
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
    await within(page.locator('.nxa-form'));
    await page.getByText('Where should we begin?',{exact:true}).waitFor();
    if(width>820)assert.ok(await page.locator('.nxa-tools').evaluate(el=>el.offsetWidth>200&&el.offsetWidth<360));
    await button('Toggle sidebar').click();
    assert.ok(!await page.locator('.nxa-tools').isVisible());
    await button('Toggle sidebar').click();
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
    await studio.getByRole('button',{name:'Back to chat',exact:true}).click();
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
    // No real loopback service, credentials, models or scene data.
    await open(owner);
    await page.evaluate(()=>{
      const original=window.fetch;
      window.bridgeCalls=[];
      window.fetch=async(input,init)=>{
        if(!String(input).startsWith('http://127.0.0.1:38473/'))return original(input,init);
        const path=new URL(input).pathname;
        window.bridgeCalls.push({path,data:JSON.parse(init.body)});
        const body={
          '/pair':{key:'k'.repeat(43),version:1},
          '/status':{status:'Ready',scene:{revision:'demo',selected:[{name:'PrivateMesh',location:[0,0,1],target:1}]}},
          '/stage':{queued:true},'/models':{models:['sample-coder:7b']},'/chat':{answer:'Local reply'},'/disconnect':{}
        }[path];
        if(!body)throw Error('Unexpected local request');
        return Response.json(body);
      };
    });
    await page.evaluate(()=>document.getElementById('nxResearchAiBtn').click());
    const q=page.getByLabel('Message Nexus AI');
    const ask=async text=>{
      await q.fill(text);await q.press('Enter');
      await page.waitForFunction(()=>!document.querySelector('.nxa-primary').disabled);
    };
    await ask('Hello, how are you?');
    await q.fill('Write me a poem about the sea');
    await button('3D Studio').click();
    await page.getByLabel('One-time pairing code').fill('NX1-'+'a'.repeat(32));
    await button('Pair').click();
    await button('Build a desk').waitFor();
    await button('Back to chat').click();
    await button('Use local chat').waitFor();
    assert.equal(await q.inputValue(),'Write me a poem about the sea');
    assert.equal(await page.locator('.ns-route').textContent(),'Hosted · OpenRouter');
    assert.equal(await page.locator('.nxa-assistant').count(),1);
    await within(page.locator('.nxa-tools'));
    await ask(await q.inputValue());
    assert.equal(requests.at(-1).mode,'chat');
    assert.ok(requests.at(-1).history.some(m=>m.content==='Hello, how are you?'));
    assert.doesNotMatch(JSON.stringify(requests.at(-1)),/PrivateMesh|NX1-/);
    await ask('Can you use Blender?');
    assert.ok(!await studio.isVisible());
    assert.equal(requests.at(-1).question,'Can you use Blender?');
    // Direct scene actions must bypass both hosted and local chat models.
    const before=requests.length;
    const staged=()=>page.evaluate(()=>window.bridgeCalls.filter(v=>v.path==='/stage'));
    await ask('Is Blender connected?');
    assert.match(await page.locator('.nxa-assistant').last().innerText(),/Blender is connected. 1 editable object is selected/);
    assert.equal(requests.length,before);
    await ask('Preview a desk with two chairs in Blender');
    await page.locator('.nxa-scene').getByText('Review 20 operations').waitFor();
    assert.equal((await staged()).length,0);
    assert.equal(requests.length,before);
    await ask('Build me a desk on blender');
    await page.locator('.nxa-scene').getByText('Review 8 operations').waitFor();
    assert.equal((await staged()).length,1);
    assert.equal((await staged())[0].data.plan.length,8);
    assert.equal((await staged())[0].data.revision,'demo');
    assert.equal(requests.length,before);
    assert.equal(await studio.isVisible(),false);
    await ask('Tell me a joke');
    assert.equal(requests.at(-1).question,'Tell me a joke');
    assert.doesNotMatch(JSON.stringify(requests.at(-1).history),/desk on blender|PrivateMesh|Oak worktop/i);
    await ask('Build me a desk');
    const generalCount=requests.length;
    await ask('No on blender');
    assert.equal(requests.length,generalCount);
    assert.equal((await staged()).length,2);
    await ask('Preview a blue cube in Blender');
    assert.equal((await staged()).length,2);
    await button('Send to Blender for approval').click();
    await page.waitForFunction(()=>window.bridgeCalls.filter(x=>x.path==='/stage').length===3);
    await page.waitForFunction(()=>!document.querySelector('.nxa-form button[type=submit]').disabled);
    await ask('How do I use materials in Blender?');
    assert.equal(requests.at(-1).question,'How do I use materials in Blender?');
    await ask('Learning status');
    assert.equal(requests.at(-1).trainingCommand,true);
    assert.deepEqual(requests.at(-1).history,[]);
    assert.deepEqual(requests.at(-1).memories,[]);
    await ask('Teach: Test question => Owner answer');
    assert.equal(requests.at(-1).trainingCommand,true);
    await ask('Tell me a joke again');
    assert.doesNotMatch(JSON.stringify(requests.at(-1)),/Owner answer|Test question|Learning status/);
    const fileCount=requests.length;
    await ask('Feature status');
    assert.match(await page.locator('.nxa-assistant').last().innerText(),/25\. Projects/);
    await page.evaluate(()=>{
      class LocalSpeech{
        get processLocally(){return true;}
        set processLocally(v){}
        start(){this.onresult({results:[[{transcript:'Local draft only'}]]});this.onend();}
        abort(){}
      }
      window.SpeechRecognition=LocalSpeech;
    });
    await ask('Dictate');
    assert.equal(await q.inputValue(),'Local draft only');
    assert.equal(requests.length,fileCount);
    await q.fill('');
    await page.evaluate(()=>{
      window.spoken=[];
      window.nxReadMessageAloud=text=>window.spoken.push(text);
      window.nxStopReading=()=>window.spoken.push('stopped');
    });
    await ask('Read it aloud');
    await ask('Stop reading');
    assert.deepEqual(await page.evaluate(()=>window.spoken),['Example reply for a browser test.','stopped']);
    page.once('dialog',d=>d.accept());
    await page.locator('#nxResearchAiDialog input[type=file]').first().setInputFiles({
      name:'measurements.csv',mimeType:'text/csv',buffer:Buffer.from('item,score\nprivate,2\nsecond,4')
    });
    await page.getByText(/measurements.csv ·/).waitFor();
    await ask('Analyse this CSV');
    await page.getByLabel('Chart column').waitFor();
    assert.match(await page.locator('.nxa-assistant').last().innerText(),/average 3/);
    await ask('Export this chat');
    await button('Nexus-chat.md').waitFor();
    assert.equal(requests.length,fileCount);
    assert.equal(await page.evaluate(()=>window.bridgeCalls.some(x=>x.path==='/plan'||x.path==='/chat')),false);
    const latest=page.locator('.nxa-assistant').last();
    const kit=latest.getByRole('button',{name:'NexusPlaytest.rbxmx'});
    await ask('Make me a Roblox Studio playtest kit for my game');
    assert.equal(await kit.count(),1);
    const [download]=await Promise.all([page.waitForEvent('download'),kit.click()]);
    assert.equal(download.suggestedFilename(),'NexusPlaytest.rbxmx');
    assert.deepEqual(fs.readFileSync(await download.path()),fs.readFileSync(path.join(root,'integrations/roblox/NexusPlaytest.rbxmx')));
    await ask('Reply source');
    assert.match(await latest.innerText(),/built-in Studio project/);
    assert.equal(requests.length,fileCount);
    await ask('Build a Roblox injector for our game');
    assert.equal(requests.at(-1).question,'Build a Roblox injector for our game');
    assert.equal(await latest.locator('.nxa-msgbody').innerText(),'Model text for this question.');
    assert.equal(await kit.count(),1);
    await ask('Why did you refuse?');
    assert.match(await latest.innerText(),/fixture\/chat:free.*did not flag a refusal/);
    assert.equal(requests.length,fileCount+1);
    await ask('Provider decline fixture');
    assert.match(await latest.innerText(),/hosted provider declined.*owner account was verified/);
    assert.doesNotMatch(await latest.innerText(),/raw error/);
    assert.equal(await button('Retry').count(),0);
    await ask('Why was that refused?');
    assert.match(await latest.innerText(),/explicitly flagged a refusal/);
    assert.equal(requests.length,fileCount+2);
    await ask('Explain dependency injection in an app');
    assert.equal(await kit.count(),0);
    assert.equal(requests.at(-1).question,'Explain dependency injection in an app');
    assert.doesNotMatch(JSON.stringify(requests.at(-1).history),/Provider decline fixture|Reply source|hosted provider declined|Why was that refused|playtest kit/i);
    const hostedCount=requests.length;
    await ask('Owner tools');
    assert.match(await latest.innerText(),/Run Luau/);
    await ask('Export memory');
    await latest.getByRole('button',{name:'Nexus-memory.txt'}).waitFor();
    await ask('Use project: My Game');
    assert.match(await latest.innerText(),/Using project My Game/);
    await ask('Index docs: Luau');
    assert.match(await latest.innerText(),/Indexed Luau/);
    await ask('Search docs: functions');
    assert.match(await latest.innerText(),/Project reference check/);
    await ask('Leave project');
    assert.match(await latest.innerText(),/Project closed/);
    assert.equal(requests.length,hostedCount);
    await ask('Auto tests off');
    await ask('Go learn coding from online');
    assert.equal(requests.length,hostedCount+1);
    assert.deepEqual(requests.at(-1),{purpose:'sources',mode:'research',question:'computer programming functions',review:false});
    assert.match(await latest.innerText(),/Sample documentation/);
    assert.match(await latest.innerText(),/Sample live source/);
    assert.equal(await page.evaluate(()=>window.studied),'coding');
    await ask('Review improvements');
    assert.equal(await page.evaluate(()=>window.decision),undefined);
    await button('Approve correction').click();
    await page.waitForFunction(()=>window.decision?.choice==='approve');
    await button('Back to chat').click();
    const afterLookup=requests.length;
    await button('Use local chat').click();
    await button('Use hosted chat').waitFor();
    assert.doesNotMatch(await page.locator('.nxa-welcome').innerText(),/Blender|desk|scene/i);
    await ask('Do you have access to Blender?');
    assert.ok(!await studio.isVisible());
    await ask('Roblox Studio playtest');
    assert.equal(await kit.count(),1);
    assert.equal(requests.length,afterLookup);
    await ask('Make me a desk on blender');
    assert.equal((await staged()).length,4);
    await ask('Blender: build a desk');
    await button('Preview plan').click();
    await studio.getByText('Review 8 operations').waitFor();
    await button('Back to chat').click();
    await ask('Write a song about a sunset');
    await page.getByText('Local reply',{exact:true}).waitFor();
    const traffic=await page.evaluate(()=>window.bridgeCalls.filter(v=>v.path==='/chat'));
    assert.equal(traffic.length,1);
    assert.equal(traffic[0].data.question,'Write a song about a sunset');
    assert.deepEqual(traffic[0].data.history,[]);
    assert.doesNotMatch(JSON.stringify(traffic),/Blender|desk|PrivateMesh|NX1-|poem/i);
    assert.equal(requests.length,afterLookup);
    await save(page,width+'-paired-chat');
    // A stored local preference survives refresh. A pairing key never does.
    await open(owner);
    await page.evaluate(()=>document.getElementById('nxResearchAiBtn').click());
    await ask('Private unsent question');
    assert.equal(await q.inputValue(),'Private unsent question');
    assert.equal(requests.length,afterLookup);
    page.once('dialog',d=>d.dismiss());
    await button('Use hosted chat').click();
    assert.equal(await q.inputValue(),'Private unsent question');
    page.once('dialog',d=>d.accept());
    await button('Use hosted chat').click();
    assert.equal(await q.inputValue(),'');
    await ask('Recommend a film');
    assert.equal(requests.length,afterLookup+1);
    assert.deepEqual(requests.at(-1).history,[]);
    assert.doesNotMatch(JSON.stringify(requests),/Private unsent|sunset|PrivateMesh/);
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

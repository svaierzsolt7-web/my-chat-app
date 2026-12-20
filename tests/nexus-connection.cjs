// Run with node tests/nexus-connection.cjs. No live gateway or database calls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const script=fs.readFileSync(require.resolve('../nexus-ai-research.js'),'utf8');

(async()=>{
 const browser=await chromium.launch(fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage({viewport:{width:375,height:750},isMobile:true});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:'<div id="app"><button id="nxResearchAiBtn">Open Nexus</button></div>'});
   if(['/nexus-memory.mjs','/nexus-projects.mjs','/nexus-studio.mjs','/nexus-learning.mjs','/nexus-lab.mjs'].includes(path))return route.fulfill({contentType:'application/javascript',path:require.resolve('..'+path)});
   return route.abort();
  });
  await page.addInitScript(()=>{
   Object.defineProperty(AbortSignal,'timeout',{value:undefined});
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
   window.calls=[];
   window.fetch=async(url,init)=>{
    const {mode,keepAlive,question}=JSON.parse(init.body);
    const saved=JSON.parse(localStorage.getItem('chat'))[0].messages;
    window.calls.push({mode,keepAlive,question,pending:saved.length===1&&saved[0].pendingRequest});
    if(window.calls.length===1)throw new TypeError('Failed to fetch');
    const headers={'Content-Type':'application/json'};
    if(window.calls.length===2)return new Response(new ReadableStream({
     start(controller){controller.enqueue(new TextEncoder().encode(' \n'))},
     pull(controller){window.bodyRead=true;controller.error(new TypeError('Connection interrupted'))}
    }),{headers});
    return new Response(' \n  \n'+JSON.stringify({answers:[{answer:'Fixture reply.'}]}),{headers});
   };
  });
  await page.goto('https://fixture.example.org/');
  await page.addScriptTag({content:script,type:'module'});
  await page.waitForSelector('#nxResearchAiDialog',{state:'attached'});
  await page.getByText('Open Nexus').click();
  const question='Write a short poem about rain.';
  const retry=page.getByRole('button',{name:'Retry',exact:true});
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('chat'))[0].messages);
  await page.getByLabel('Message Nexus AI').fill(question);
  await page.locator('button[type=submit]').click();
  for(const count of [1,2]){
   await retry.waitFor();
   const calls=await page.evaluate(()=>window.calls);
   assert.equal(calls.length,count,'Only an explicit retry may resend a question');
   assert.deepEqual(calls.at(-1),{mode:'chat',keepAlive:true,question,pending:true});
   const messages=await saved();
   assert.equal(messages.length,1);
   assert.equal(messages[0].pendingRequest,true);
   assert.equal(messages[0].content,question);
   if(count===1){
    await page.getByLabel('Message Nexus AI').fill(question);
    await page.locator('button[type=submit]').click();
   }else await retry.click();
  }
  await page.getByText('Fixture reply.',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.bodyRead),true);
  const calls=await page.evaluate(()=>window.calls);
  assert.equal(calls.length,3);
  assert.deepEqual(calls[2],calls[0]);
  const messages=await saved();
  assert.deepEqual(messages.map(m=>[m.role,m.content]),[['user',question],['assistant','Fixture reply.']]);
  assert.equal(messages[0].pendingRequest,false);
  assert.equal(await page.locator('.nxa-user').count(),1);
  assert.equal(await retry.count(),0);
  assert.deepEqual(errors,[]);
  console.log('Mobile connection failures, manual retries and whitespace-prefixed replies passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Real guest interpreters in a sandboxed iframe with a fixture app. No account or secrets.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
(async()=>{
 const {assets}=await import('../nexus-sandbox.mjs');
 const root='https://fixture.test/';
 const dist=new Map();
 await Promise.all(Object.entries(assets).map(async([id,[url,length,sha]])=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(35000)});
  assert.equal(response.status,200,id);
  const body=Buffer.from(await response.arrayBuffer());
  assert.equal(body.length,length,id);
  assert.equal(crypto.createHash('sha256').update(body).digest('hex'),sha,id);
  dist.set(url,body);
 }));
 const browser=await chromium.launch(fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{});
 try{
  const page=await browser.newPage();
  const unexpected=[];
  page.on('pageerror',e=>console.log('runtime page error',e.message.slice(0,182)));
  page.on('console',c=>{if(c.type()==='error')console.log('browser runtime error',c.text().slice(0,208))});
  await page.route('**/*',route=>{
   const u=route.request().url();
   if(u===root)return route.fulfill({contentType:'text/html',body:'<!doctype html><body>test</body>'});
   if(u===root+'nexus-lab.mjs')return route.fulfill({path:require.resolve('../nexus-lab.mjs'),contentType:'text/javascript'});
   if(u===root+'nexus-sandbox.mjs')return route.fulfill({path:require.resolve('../nexus-sandbox.mjs'),contentType:'text/javascript'});
   if(u===root+'integrations/roblox/inspect_model.py?v=1')return route.fulfill({path:require.resolve('../integrations/roblox/inspect_model.py'),contentType:'text/plain'});
   if(dist.has(u))return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},body:dist.get(u)});
   unexpected.push(u);return route.abort();
  });
  await page.goto(root);
  const run=(lang,code)=>page.evaluate(async([lang,code])=>{
   const {execute}=await import('/nexus-sandbox.mjs');
   return execute(lang,code).catch(e=>({error:e.message}));
  },[lang,code]);
  const cases=[
   ['javascript','console.log(6 * 7)','42'],
   ['python','import math\nprint(math.factorial(5))','120'],
   ['luau','local a: number = 12\nprint(a + 4)','16'],
   ['javascript','console.log(typeof document, typeof fetch)','undefined undefined'],
   ['javascript','while (true) {}','stopped after 3 seconds'],
   ['python','raise ValueError("sample")','ValueError: sample'],
   ['luau','local = ;','error']
  ];
  const integration=await page.evaluate(async()=>{
   const {execute,inspectImage}=await import('/nexus-sandbox.mjs');
   const {checkReply,examples}=await import('/nexus-lab.mjs');
   const checks=[];
   for(const [lang,{code}] of Object.entries(examples)){
    const r=await execute(lang,code);checks.push([lang,r.exit,r.output.trim()]);
   }
   const python=await checkReply('~~~python\nif True\n    print(42)\n~~~',{execute});
   const js=await checkReply('~~~js\nconosle.log(42)\n~~~',{execute});
   const c=document.createElement('canvas');c.width=600;c.height=150;
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,600,150);
   ctx.fillStyle='black';ctx.font='48px sans-serif';ctx.fillText('NEXUS TEST 123',20,90);
   const ocr=await inspectImage(ctx.getImageData(0,0,600,150),new AbortController().signal);
   return {checks,python,js,ocr};
  });
  console.log('Nexus integration',JSON.stringify(integration));
  for(const r of integration.checks)assert.deepEqual(r.slice(1),[0,'3 checks passed']);
  for(const r of [integration.python,integration.js]){
   assert.equal(r.check.passed,true);assert.equal(r.check.attempts,2);assert.equal(r.last,'42');
  }
  assert.match(integration.ocr.output,/NEXUS|TEST|123/i);
  const bad=[];
  for(const [lang,code,expected] of cases){
    const r=await run(lang,code);
    console.log('GUEST',lang,JSON.stringify(r).slice(0,330));
    if(expected==='error'?r.exit!==1:expected.includes('stopped')?!r.error?.includes(expected):
       expected.startsWith('ValueError')?r.exit!==1||!r.output?.includes(expected):r.exit!==0||r.output?.trim()!==expected)bad.push([lang,expected]);
  }
  for(const sample of ["PHJvYmxveCGJ/w0KGgoAAAEAAAABAAAAAAAAAAAAAABJTlNUAAAAABcAAAAAAAAAAAAAAAYAAABGb2xkZXIAAQAAAAAAAABQUk9QAAAAABgAAAAAAAAAAAAAAAQAAABOYW1lAQcAAABNeUxvYmJ5UFJOVAAAAAANAAAAAAAAAAABAAAAAAAAAAAAAAFFTkQAAAAAAAkAAAAAAAAAPC9yb2Jsb3g+","PHJvYmxveCGJ/w0KGgoAAAEAAAABAAAAAAAAAAAAAABJTlNUGQAAABcAAAAAAAAA8AgAAAAABgAAAEZvbGRlcgABAAAAAAAAAFBST1AaAAAAGAAAAAAAAADwCQAAAAAEAAAATmFtZQEHAAAATXlMb2JieVBSTlQOAAAADQAAAAAAAADQAAEAAAAAAAAAAAAAAUVORAAAAAAACQAAAAAAAAA8L3JvYmxveD4=","PHJvYmxveCGJ/w0KGgoAAAEAAAABAAAAAAAAAAAAAABJTlNUIAAAABcAAAAAAAAAKLUv/SAXuQAAAAAAAAYAAABGb2xkZXIAAQAAAAAAAABQUk9QIQAAABgAAAAAAAAAKLUv/SAYwQAAAAAAAAQAAABOYW1lAQcAAABNeUxvYmJ5UFJOVBMAAAANAAAAAAAAACi1L/0gDVUAACAAAQABAQAFGAJFTkQAAAAAAAkAAAAAAAAAPC9yb2Jsb3g+"]){
   const r=await page.evaluate(async bytes=>{
    const {inspectRoblox}=await import('/nexus-sandbox.mjs');
    const file=new File([Uint8Array.from(atob(bytes),s=>s.charCodeAt(0))],'map.rbxl');
    return inspectRoblox(file).catch(e=>({error:e.message}));
   },sample);
   console.log('MODEL',JSON.stringify(r).slice(0,260));
   if(r.exit!==0||!r.output.includes('/MyLobby'))bad.push(['parser','MyLobby']);
  }
  assert.deepEqual(unexpected,[]);
  assert.equal(await page.locator('iframe').count(),0);
  assert.deepEqual(bad,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

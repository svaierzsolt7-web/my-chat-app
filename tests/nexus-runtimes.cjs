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

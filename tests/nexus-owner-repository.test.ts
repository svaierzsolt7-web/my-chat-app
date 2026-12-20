import assert from "node:assert/strict";
import {changePath,ownerRepo} from "../supabase/functions/nexus-ai-research/owner-repository.ts";

Deno.test("Only a confirmed review at current main can publish a Nexus draft",async()=>{
 const orig=globalThis.fetch;
 const sha='a'.repeat(40), requests:string[]=[],draft={path:'docs/guide.md',text:'Owner update',action:'draft',base:sha,confirm:true};
 const send=(input:Parameters<typeof ownerRepo>[0],key="fixture")=>ownerRepo(input,key,t=>t.includes('fake-secret'));
 let branch='';
 try{
  globalThis.fetch=async(url,opt)=>{
   const u=new URL(String(url));
   assert.equal(u.origin,'https://api.github.com');
   assert.equal(opt?.redirect,'error');
   assert.ok(u.pathname.startsWith('/repos/svaierzsolt7-web/my-chat-app/'));
   const path=u.pathname.split('/my-chat-app/')[1];
   const body=opt?.body?JSON.parse(String(opt.body)):{};
   requests.push(opt?.method+' '+path);
   if(path==='commits/main')return Response.json({sha,commit:{tree:{sha}}});
   if(path.startsWith('git/trees/'))return Response.json({tree:[],truncated:false});
   if(path==='git/refs'){branch=body.ref.slice(11);assert.match(branch,/^nexus-review\//);return Response.json({ref:body.ref,object:{sha}});}
   if(path==='contents/docs/guide.md'){assert.equal(body.branch,branch);assert.equal(atob(body.content),draft.text);return Response.json({content:{path:draft.path},commit:{sha}});}
   if(path==='pulls'){assert.equal(body.draft,true);assert.equal(body.base,'main');assert.equal(body.head,branch);return Response.json({draft:true,number:12,head:{sha}});}
   if(path==='issues')return Response.json([{number:6,title:'Test issue',state:'open'},{number:7,pull_request:{}}]);
   throw Error('Unexpected call');
  };
  for(const path of ['.github/workflows/ci.yml','src/../app.js','docs/.env','src/secret.js','https://example.org/','docs/a.md?ref=main'])assert.equal(changePath(path),false);
  assert.ok((await send(draft,'')).error);
  assert.ok((await send({...draft,confirm:false})).error);
  assert.ok((await send({...draft,text:'fake-secret'})).error);
  assert.equal(requests.length,0);
  assert.ok((await send({...draft,base:'c'.repeat(40)})).error);
  const preview=await send({...draft,action:'review'},'');
  assert.equal(preview.connected,false);
  assert.equal((await send({action:'issues'})).items?.length,1);
  assert.ok(requests.every(s=>s.startsWith('GET ')));
  const result=await send(draft);
  assert.equal(result.number,12);
  assert.deepEqual(requests.slice(-3),['POST git/refs','PUT contents/docs/guide.md','POST pulls']);
 }finally{globalThis.fetch=orig;}
});

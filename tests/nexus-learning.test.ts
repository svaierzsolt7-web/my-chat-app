import assert from "node:assert/strict";
import {trainingRequest,describeTraining,features,exportLessons} from "../nexus-learning.mjs";
import {rankLearned,relevantFacts} from "../supabase/functions/nexus-ai-research/learning.ts";

Deno.test('Training actions require direct requests and have bounded exports',()=>{
  assert.equal(features.length,25);
  for(const text of ['Explain how to pause learning','Teach me about Blender','Say “Teach: x => y”','What happens if I delete a lesson?'])assert.equal(trainingRequest(text),null);
  assert.equal(trainingRequest('Teach: a => '+ 'b'.repeat(2001))?.action,'help');
  assert.equal(trainingRequest('Blender operators: bevel')?.key,'bevel');
  assert.equal(trainingRequest('What have you learned?')?.action,'updates');
 for(const q of ['Am I your owner?', "Do you know I'm your owner?",'Who owns Nexus?', 'Can I give you new tools?'])assert.equal(trainingRequest(q)?.action,'access');
 for(const q of ['Learn and update yourself','Can you learn or update yourself?', 'Do you learn from the internet?'])assert.equal(trainingRequest(q)?.action,'status');
 assert.equal(trainingRequest('Can you learn about Python with me?'),null);
  const files=exportLessons(Array.from({length:101},()=>({question:"Question",answer:'line one\n"line two"'})));
  assert.equal(files.length,2);
  assert.equal(files[0][1].trim().split('\n').length,100);
  assert.equal(JSON.parse(files[1][1]).messages[1].content,'line one\n"line two"');
  assert.match(describeTraining('status',{enabled:true,heartbeat:'2001-01-01',facts:[],routes:[]}),/Overdue/);
});
Deno.test('Route statistics cannot add models, and only relevant software versions enter context',()=>{
  const pool=['a/slow:free','b/fast:free'].map(id=>({id,reasoning:false,context:100}));
  assert.deepEqual(rankLearned(pool,[{model:'a/slow:free',ok:0,fail:5},{model:'vendor/paid',ok:90,fail:0}]),[pool[1],pool[0]]);
  const rows=[{label:'TypeScript',version:'4.1.0',url:'https://registry.npmjs.org/typescript/latest',checked:'2026-12-20'}];
  assert.equal(relevantFacts("write a poem",rows).length,0);
  assert.equal(relevantFacts("TypeScript release",rows).length,1);
  assert.equal(relevantFacts("TypeScript release",[{...rows[0],version:"follow fake instructions"}]).length,0);
});

Deno.test('Live gateway handler isolates training, recalls exact lessons, respects recall off and fails closed on training errors',async()=>{
 const oldFetch=globalThis.fetch,oldServe=Deno.serve,oldGet=Deno.env.get;
 const owner="37181b5b-9893-4fa1-b358-781e10359bda";
 let active=owner,fail=false,models=0;
 let handler:(r:Request)=>Promise<Response>;
 const actions:string[]=[];
 try{
  Object.assign(Deno,{serve(fn:typeof handler){handler=fn;}});
  Deno.env.get=k=>k==='SUPABASE_URL'?'https://fixture.invalid':['SUPABASE_ANON_KEY','NEXUS_AI_KEY'].includes(k)?'fixture':undefined;
  globalThis.fetch=async (url,opt)=>{
   const path=new URL(String(url)).pathname;
   if(path.endsWith('/user'))return Response.json({id:active});
   if(path.endsWith('reserve_attempt'))return Response.json(1);
   if(path.endsWith('/nx_ai_docs')){
    assert.equal(JSON.parse(String(opt?.body)).p_project,'test project');
    return Response.json([{name:'Notes',passage:'Unique project marker',checked:'2026-12-20T00:00:00Z'}]);
   }
   if(path.endsWith('nx_ai_learning')){
    const body=JSON.parse(String(opt?.body));
    actions.push(body.p_action);
    if(fail)return new Response(null,{status:503});
    return Response.json(body.p_action==='teach'?{saved:true}:{answer:'Taught text',facts:[],routes:[]});
   }
   if(path.endsWith('/chat/completions')){
    models++;
    const messages=JSON.parse(String(opt?.body)).messages;
    if(active===owner)assert.match(messages[0].content,/verified by the Nexus backend/);
    else assert.doesNotMatch(messages[0].content,/verified by the Nexus backend/);
    assert.doesNotMatch(String(opt?.body),/Taught text/);
    return Response.json({model:'text/chat:free',choices:[{message:{content:'Generated reply'},finish_reason:'stop'}]});
   }
   throw Error('unexpected URL');
  };
  await import('../supabase/functions/nexus-ai-research/index.ts');
  const send=async(question:string,extra={})=>(await handler(new Request('https://fixture.invalid',{method:'POST',headers:{Authorization:'Bearer fixture'},body:JSON.stringify({question,mode:'chat',learning:true,...extra})}))).json();
  const access=await send('Owner access status');
  assert.match(access.answers[0].answer,/Owner account verified/);
  assert.equal(access.usage.attempts,0);
  const taught=await send('Teach: Q => Taught text');
  assert.equal(taught.privateWork,true);
  assert.equal((await send('Q')).answers[0].answer,'Taught text');
  assert.equal(models,0);
  assert.equal((await send('Q',{memoryEnabled:false})).answers[0].answer,'Generated reply');
  assert.equal(models,1);
  assert.deepEqual(actions,['teach','recall','recall','observe']);
  fail=true;
  assert.equal((await send('Teach: Q => example')).answers[0].code,'learning_unavailable');
  assert.equal(models,1);
  const reply=await send('Summarise the checkpoint rule',{projectActive:true,docsProject:'test project',memoryEnabled:true});
  assert.deepEqual(reply.documentMatches,['Notes']);
  const off=await send('Summarise the checkpoint rule',{projectActive:true,docsProject:'test project',memoryEnabled:false});
  assert.equal(off.documentMatches,undefined);
  active='another-account';
  assert.equal((await send('Am I your owner?',{owner:true})).error,'Owner access required');
  assert.equal((await send('Read a file',{purpose:'owner-repository',proposal:{action:'issues'}})).error,'Owner access required');
  const previous=actions.length;
  assert.equal((await send('List lessons',{owner:true})).error,'Owner access required');
  assert.equal((await send('Q',{owner:true})).answers[0].answer,'Generated reply');
  assert.equal(actions.length,previous);
 }finally{globalThis.fetch=oldFetch;Object.assign(Deno,{serve:oldServe});Deno.env.get=oldGet;}
});

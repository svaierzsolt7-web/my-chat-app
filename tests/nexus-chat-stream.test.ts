import assert from "node:assert/strict";
import {firstTextBudget, readChatStream, selectBackup, noteBackupTimeout} from "../supabase/functions/nexus-ai-research/chat-stream.ts";

const frame = (data: unknown) => 'data: ' + JSON.stringify(data) + '\r\n\r\n';
const chunk = (delta: object, finish_reason: string | null = null) =>
  frame({model: 'fixture/ok:free', choices: [{delta,finish_reason}]});
const end = 'data: [DONE]\r\n\r\n';
function fragmented(source: string) {
  const bytes = new TextEncoder().encode(source);
  return new Response(new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += 3) controller.enqueue(bytes.slice(i, i + 3));
      controller.close();
    },
  }), {headers:{'Content-Type':'text/event-stream; charset=utf-8'}});
}

Deno.test('Fragmented provider replies keep visible text and exclude all reasoning and keepalives',async()=>{
  let starts=0;
  const read=(s:string)=>readChatStream(fragmented(s),()=>{starts++;});
  const prelude=': PROCESSING\r\n\r\n'+chunk({role:'assistant',reasoning:'PRIVATE'})+chunk({content:''});
  const response=await read(prelude+chunk({content:'Hi, '})+chunk({content:'🌐'})+chunk({},'stop')+frame({usage:{},choices:[]})+end);
  assert.deepEqual(response,{model:'fixture/ok:free',choices:[{finish_reason:'stop',message:{content:'Hi, 🌐'}}]});
  assert.equal(starts,1);
  await assert.rejects(read(prelude+end), SyntaxError);
  assert.equal(starts,1);
  await assert.rejects(read(chunk({content:'Incomplete'})), SyntaxError);
  await assert.rejects(read('data: {invalid}\n\n'), SyntaxError);
  const partial=await read(chunk({content:'First part'},'length')+end);
  assert.match(JSON.stringify(partial),/"finish_reason":"length"/);
});
Deno.test('Failed, blocked and tool-only streams discard the unfinished draft',async()=>{
  for (const finish of [chunk({},'content_filter'),chunk({refusal:'declined'}),chunk({},'tool_calls'),chunk({},'error'),frame({error:{code:429}})]) {
    const data=await readChatStream(fragmented(chunk({content:'DO NOT DISPLAY'})+finish+end),()=>{});
    assert.doesNotMatch(JSON.stringify(data),/DO NOT DISPLAY/);
    assert.match(JSON.stringify(data),/content_filter|tool_calls|error/);
  }
});
Deno.test('A silent primary and backup leave a useful third attempt and stalled backups rotate temporarily',()=>{
  const now=Date.now;
  let time=0;
  try{
    Date.now=()=>time;
    const pool=['a/chat:free','b/chat:free'].map(id=>({id}));
    assert.equal(firstTextBudget(700,0),16000);
    assert.equal(firstTextBudget(19000,1),8500);
    assert.equal(firstTextBudget(28000,2),11000);
    assert.equal(selectBackup(pool,new Set())?.id,pool[0].id);
    noteBackupTimeout(pool[0].id);
    assert.equal(selectBackup(pool,new Set())?.id,pool[1].id);
    assert.equal(selectBackup(pool,new Set([pool[1].id]))?.id,pool[0].id);
    assert.equal(selectBackup(pool,new Set(pool.map(w=>w.id))),undefined);
    time=120001;
    assert.equal(selectBackup(pool,new Set())?.id,pool[0].id);
  }finally{Date.now=now;}
});

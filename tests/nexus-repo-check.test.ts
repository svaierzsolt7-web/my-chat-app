import assert from "node:assert/strict";
import {checkIntent,checkRepository} from "../supabase/functions/nexus-ai-research/repo-check.ts";

Deno.test("natural repo check pins one commit, reports syntax locations and withholds secrets",async()=>{
  const paths=checkIntent("Can you check version.json, test.js and skip.js in the Nexus repo?")!;
  assert.deepEqual(paths,["version.json","test.js","skip.js"]);
  const files=['{"ok":true}',"throw new Error('DO_NOT_RUN');\nconst a = ;","const api_key='sk-ABCDEFGHIJKLMNOPQ123456789';"];
  const calls:string[]=[];
  const sha=(i:number)=>String(i).repeat(40);
  const result=await checkRepository(paths,async(url)=>{
    calls.push(url);
    if(url.endsWith("/commits/main"))return {sha:sha(4),commit:{tree:{sha:sha(5)}}};
    if(url.includes("/git/trees/"))return {tree:paths.map((path,i)=>({path,mode:"100644",type:"blob",size:files[i].length,sha:sha(i)}))};
    const i=Number(url.slice(-1));
    return {sha:sha(i),encoding:"base64",content:btoa(files[i])};
  });
  assert.equal(calls.length,5);
  assert.equal(result.sources.length,2);
  assert.match(result.answer,/Valid JSON/);
  assert.match(result.answer,/line 2/);
  assert.match(result.answer,/skip.js — No verified check/);
  assert.doesNotMatch(JSON.stringify(result),/DO_NOT_RUN|ABCDEFGHIJKLMNOP/);
  assert.deepEqual(result.toolsUsed,["repo.read","source.check"]);
  assert.equal(checkIntent("How do I check my code?"),null);
  for(const bad of ["../file.js","credentials.json","a.js, b.js and c.js,d.js"])assert.deepEqual(checkIntent("check "+bad+" in the Nexus repo"),[]);
});

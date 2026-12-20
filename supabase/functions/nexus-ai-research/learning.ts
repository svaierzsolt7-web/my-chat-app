import { freeRoute, router, type Worker } from "../../../src/ai/registry.ts";
import { readBoundedJson } from "./public-json.ts";
type Counts = {model:string;ok:number;fail:number};
type Fact = {label:string;version:string;checked:string;url:string};
export type Learned = {answer?:string;facts?:Fact[];routes?:Counts[]};
export const eligible=(model:string)=>model!==router&&freeRoute(model);
export async function learningRpc(url:string,headers:Record<string,string>,action:string,key="",value="",ms=2800){
 const res=await fetch(url+"/rest/v1/rpc/nx_ai_learning",{method:"POST",headers:{...headers,"Content-Type":"application/json"},redirect:"error",signal:AbortSignal.timeout(ms),body:JSON.stringify({p_action:action,p_key:key,p_value:value})});
 if(!res.ok){await res.body?.cancel().catch(()=>{});throw Error("Learning unavailable");}
 return await readBoundedJson(res,131072);
}
// Never add a route or override free-only eligibility. A new model starts at 0.5.
export function rankLearned(pool:Worker[],rows:Counts[]=[]){
 if(!Array.isArray(rows)||!rows.length)return pool;
 const scores=new Map<string,number>();
 for(const r of rows){
  if(eligible(r.model)&&Number.isSafeInteger(r.ok)&&Number.isSafeInteger(r.fail)&&r.ok>=0&&r.fail>=0)
    scores.set(r.model,(1+r.ok)/(2+r.ok+r.fail));
 }
 return [...pool].sort((a,b)=>(scores.get(b.id)??.5)-(scores.get(a.id)??.5));
}
export function relevantFacts(text:string,rows:Fact[]=[]){
 if(!Array.isArray(rows))return [];
 const labels:Record<string,RegExp>={
  "Blender Python (bpy)":/\b(?:bpy|blender python)\b/i,
  "TypeScript":/\btypescript\b/i, "Vite":/\bvite\b/i, "React":/\breact(?:\.js|js)?\b/i,
  "Three.js":/\bthree\.?js\b/i, "Codex CLI":/\bcodex\b/i, "Nexus":/\bnexus\b/i,
  "OpenAI Python SDK":/\bopenai\b.*\bpython\b|\bpython\b.*\bopenai\b/i
 };
 return rows.filter(row=>Object.hasOwn(labels,row.label)&&labels[row.label].test(text)&&
  /^[0-9][A-Za-z0-9.-]{1,53}$/.test(row.version)&&typeof row.url==="string"&&
  /^https:\/\/(?:pypi\.org|registry\.npmjs\.org|svaierzsolt7-web\.github\.io)\//.test(row.url)).slice(0,4);
}
export async function relevantProjectDocs(base:string,auth:Record<string,string>,project:string,question:string,secret:(v:string)=>boolean){
 const res=await fetch(base+"/rest/v1/rpc/nx_ai_docs",{method:'POST',headers:{...auth,'Content-Type':'application/json'},
   body:JSON.stringify({p_action:'recall',p_project:project,p_key:question.slice(0,450)}),signal:AbortSignal.timeout(1200),redirect:'error'});
 if(!res.ok){await res.body?.cancel().catch(()=>{});return [];}
 const rows:unknown=await readBoundedJson(res,24000);
 const docs:{name:string;passage:string;checked:string}[]=[];
 if(Array.isArray(rows))for(const row of rows.slice(0,3)){
   if(typeof row?.name!=='string'||typeof row.passage!=='string'||!row.passage.trim()||
     secret(row.name)||secret(row.passage)||!Number.isFinite(Date.parse(row.checked)))continue;
   docs.push({name:row.name.slice(0,96),passage:row.passage.slice(0,620),checked:new Date(row.checked).toISOString()});
 }
 return docs;
}

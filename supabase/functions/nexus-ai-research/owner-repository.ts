// This path is never part of the model tool loop. The verified owner requests
// a preview, reads the proposed content and explicitly confirms one public PR.
import {AGENT,readBoundedJson} from "./public-json.ts";
import {safePath} from "./github-repository.js";

const site="https://github.com/svaierzsolt7-web/my-chat-app";
const api="https://api.github.com/repos/svaierzsolt7-web/my-chat-app";
const sha=(s:unknown)=>typeof s==="string"&&/^[0-9a-f]{40}$/.test(s);
export function changePath(path:string){
 return typeof path==="string"&&path.length<=160&&
  /^(?:(?:src|docs|integrations)\/|nexus-[a-z])/.test(path)&&
  !path.split("/").some(p=>p.startsWith(".")||p.toLowerCase()==="node_modules")&&
  safePath(path.replace(/\.luau?$/i,".js"))&&/\.(?:lua|luau|md|txt|js|mjs|ts|py|css)$/i.test(path);
}
type Proposal={action?:string;path?:string;text?:string;base?:string;confirm?:boolean;number?:number};
export async function ownerRepo(input:Proposal,token:string,secret:(v:string)=>boolean){
 const {action,path="",text=""}=input;
 const writing=action==="draft";
 if(!["issues","issue","review","draft"].includes(action||""))return {error:"Unknown GitHub request."};
 let pending="";
 const call=async(endpoint:string,method="GET",body?:unknown)=>{
   const res=await fetch(api+endpoint,{
    method,redirect:"error",credentials:"omit",signal:AbortSignal.timeout(6500),
    headers:{"Accept":"application/vnd.github+json","User-Agent":AGENT,...(writing||token?{Authorization:"Bearer "+token}:{}),...(body?{"Content-Type":"application/json"}:{})},
    body:body?JSON.stringify(body):undefined
   });
   if(!res.ok){await res.body?.cancel().catch(()=>{});throw Error("GitHub HTTP "+res.status);}
   return await readBoundedJson(res,1500000);
 };
 try{
   if(action==="issues"||action==="issue"){
     if(action==="issue"&&(!Number.isSafeInteger(input.number)||Number(input.number)<1))return {error:"Enter a GitHub issue number."};
     const raw=await call(action==="issues"?"/issues?state=open&per_page=30":"/issues/"+input.number);
     const items=(Array.isArray(raw)?raw:[raw]).filter(r=>Number.isSafeInteger(r?.number)&&!r.pull_request).slice(0,10)
       .map(r=>({title:String(r.title).slice(0,180),state:r.state==="closed"?"closed":"open",number:r.number,url:site+"/issues/"+r.number}));
     return {items};
   }
   if(!changePath(path)||typeof text!=="string"||!text.trim()||text.length>20000||text.includes("\0")||secret(path)||secret(text))
      return {error:"Choose a non-sensitive text file under src, docs or integrations, or a nexus- source file. The limit is 20,000 characters."};
   if(writing&&(!token||input.confirm!==true||!sha(input.base)))return {error:"A connected GitHub token and a confirmed review are required."};
   const latest=await call("/commits/main");
   const base=latest?.sha;
   if(!sha(base)||!sha(latest.commit?.tree?.sha))throw Error("Invalid commit");
   if(writing&&input.base!==base)return {error:"Main changed. Review again before creating a branch."};
   const tree=await call("/git/trees/"+latest.commit.tree.sha+"?recursive=1");
   if(tree?.truncated||!Array.isArray(tree.tree))throw Error("Incomplete tree");
   const existing=tree.tree.find((e:{path:string})=>e.path===path);
   if(existing&&(existing.mode!=="100644"||existing.type!=="blob"||!sha(existing.sha)||existing.size>80000))
      return {error:"This file cannot be replaced with a single small change."};
   if(!writing){
     let original="";
     if(existing){
       const b=await call("/git/blobs/"+existing.sha);
       if(b?.encoding!=="base64"||typeof b.content!=="string"||b.content.length>120000)throw Error("Invalid file");
       original=new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(b.content.replace(/\s/g,"")),s=>s.charCodeAt(0)));
       if(original.includes("\0")||secret(original))return {error:"The existing file is binary or may contain credentials."};
       if(original===text)return {error:"The proposed file already matches main."};
     }
     return {base,path,original,exists:!!existing,connected:!!token};
   }
   const bytes=new TextEncoder().encode(text);
   let binary="";for(const value of bytes)binary+=String.fromCharCode(value);
   const branch="nexus-review/"+crypto.randomUUID();
   const title=(existing?"Update ":"Add ")+path;
   pending=site+"/tree/"+branch;
   const ref=await call("/git/refs","POST",{ref:"refs/heads/"+branch,sha:base});
   if(ref?.ref!=="refs/heads/"+branch||ref.object?.sha!==base)throw Error("Unexpected branch");
   const commit=await call("/contents/"+path,"PUT",{branch,message:title,content:btoa(binary),...(existing?{sha:existing.sha}:{})});
   if(!sha(commit?.commit?.sha)||commit.content?.path!==path)throw Error("No verified commit");
   const pr=await call("/pulls","POST",{head:branch,base:"main",draft:true,title,body:"Single-file proposal reviewed in Nexus. Check the diff and CI before merging."});
   if(!Number.isSafeInteger(pr?.number)||pr.draft!==true||pr.head?.sha!==commit.commit.sha)throw Error("Draft not verified");
   return {url:site+"/pull/"+pr.number,number:pr.number,commit:commit.commit.sha};
 }catch(e){
   const status=e instanceof Error&&/^GitHub HTTP \d{3}$/.test(e.message)?e.message:"GitHub response unavailable";
   return {error:status+(pending?". A branch or draft may already exist. Inspect it before retrying.":". Check repository access and try later."),pending};
 }
}

// Owner-only public Nexus repository reader; fixed GitHub API, no writes or model calls.

const ROOT="https://github.com/svaierzsolt7-web/my-chat-app", API="https://api.github.com/repos/svaierzsolt7-web/my-chat-app";

export function safePath(path){
 return typeof path==="string"&&path.length<=220&&/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(path)&&path.split("/").every(s=>s&&s!=="."&&s!==".."&&!s.startsWith("."))&&!/(?:^|[/_.-])(?:secret|secrets|credentials?|passwords?|private[_-]?key|tokens?)(?:[/_.-]|$)/i.test(path)&&/\.(?:md|txt|js|mjs|cjs|ts|json|html|css|py|sql|yml|yaml)$/i.test(path);
}

export function repoIntent(q){
 const s=q.trim();
 const file=/^nexus repo:\s*read\s+([A-Za-z0-9._/-]+)(?:\s+lines?\s+(\d{1,6})(?:-(\d{1,6}))?)?\s*$/i.exec(s);
 if(file)return {kind:"file",path:file[1],start:Number(file[2]||1),end:file[3]?Number(file[3]):file[2]?Number(file[2])+39:40};
 const url=/https:\/\/github\.com\/svaierzsolt7-web\/my-chat-app(?:\/blob\/main\/([A-Za-z0-9._/-]+)(?:#L(\d{1,6})(?:-L(\d{1,6}))?)?)?\/?(?=$|[\s.,!?;)])/i.exec(s);
 if(url&&url[1]&&/\b(?:read|show|open|inspect|view|explain|analyse|analyze)\b/i.test(s))return {kind:"file",path:url[1],start:Number(url[2]||1),end:url[3]?Number(url[3]):url[2]?Number(url[2])+39:40};
 if((url&&!url[1]&&(/\b(?:read|inspect|review|analyse|analyze|open|access|find|check|understand|summari[sz]e)\b/i.test(s)||s===url[0]))||/^(?:nexus repo(?::\s*(?:overview|status|list))?|(?:please\s+)?(?:read|inspect|review|analyse|analyze|open|access|find|check|summari[sz]e)\s+(?:(?:my|the|your|own)\s+)*nexus(?: ai)?(?: github)? (?:repo(?:sitory)?|source code)(?: please)?[.!?]?)$/i.test(s))return {kind:"overview"};
 return null;
}

function decodeBlob(b){
 if(b?.encoding!=="base64"||typeof b.content!=="string")throw Error("Unsupported file format");
 const s=b.content.replace(/\s/g,"");if(s.length>800000||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error("Invalid blob");
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
 let bits=0,value=0,encoded="";
 for(const c of s){if(c==="=")break;value=(value<<6)|chars.indexOf(c);bits+=6;if(bits>=8){bits-=8;encoded+="%"+((value>>bits)&255).toString(16).padStart(2,"0");}}
 return decodeURIComponent(encoded);
}

function repoName(){return "svaierzsolt7-web/my-chat-app";}

/** @param {((body:string)=>void)} [onFile] */
export async function readRepository(intent,get,hasCredential,onFile=undefined){
 const source=(url,title,excerpt)=>({source_url:url,source_type:"website",title,excerpt,license:"Owner's public repository; no training or licence assertion",retrieved_at:new Date().toISOString()});
 const fail=message=>({answer:message,sources:[],code:"repository_unavailable"});
 try{
  if(intent.kind==="file"&&(!safePath(intent.path)||!Number.isInteger(intent.start)||!Number.isInteger(intent.end)||intent.start<1||intent.end<intent.start||intent.end-intent.start>79))return fail("Use an ordinary public source or documentation path and a range of at most 80 lines. Sensitive paths are not supported.");
  const head=await get(API+"/commits/main",5000,2000000);
  const sha=head?.sha,treeSha=head?.commit?.tree?.sha;
  if(!/^[0-9a-f]{40}$/.test(sha||"")||!/^[0-9a-f]{40}$/.test(treeSha||""))return fail("GitHub did not return the current public main commit. The repository may be inaccessible or the API rate limit may have been reached. No file was read.");
  const tree=await get(API+"/git/trees/"+treeSha+"?recursive=1",5000,2500000);
  if(!Array.isArray(tree?.tree)||tree.truncated)return fail("GitHub did not return a complete repository tree. No complete file inventory is available.");
  const files=tree.tree.filter(x=>x?.type==="blob"&&["100644","100755"].includes(x.mode)&&typeof x.path==="string"&&safePath(x.path)&&/^[0-9a-f]{40}$/.test(x.sha||"")&&Number.isFinite(x.size));
  const path=intent.kind==="file"?intent.path:"NEXUS-AI-ARCHITECTURE.md";
  const file=files.find(x=>x.path===path);
  if(!file||file.size>500000)return fail("The requested file is absent, unsupported or exceeds the 500 KB reading limit. Try Nexus repo: overview or choose a smaller source file.");
  const blob=await get(API+"/git/blobs/"+file.sha,5000,850000);
  if(blob?.sha!==file.sha)return fail("GitHub did not return the requested file blob. No file contents were verified.");
  const body=decodeBlob(blob);
  if(onFile&&intent.kind==="file"){
   if(hasCredential(body))return fail("File withheld.");
   onFile(body);
   return {answer:"",sources:[source(ROOT+"/blob/"+sha+"/"+path,path,"")],code:"ok"};
  }
  const lines=body.split(/\r?\n/);
  const start=intent.kind==="file"?intent.start:1;
  const end=Math.min(lines.length,intent.kind==="file"?intent.end:28);
  if(start>lines.length)return fail("The file has "+lines.length+" lines. Choose an existing range.");
  let excerpt="",last=start-1;
  for(let i=start;i<=end;i++){const row=i+": "+lines[i-1];if(excerpt.length+row.length+1>5500)break;excerpt+=row+"\n";last=i;}
  if(!excerpt||hasCredential(body)||hasCredential(excerpt))return fail("This file contains credential-like material or an overlong line. It was not included. Select a different public file.");
  const url=ROOT+"/blob/"+sha+"/"+path+"#L"+start+"-L"+last;
  const ref=source(url,path+" · lines "+start+"–"+last,excerpt);
  if(intent.kind==="file")return {answer:"Read "+path+" at commit "+sha.slice(0,12)+". Lines "+start+"–"+last+" of "+lines.length+".\n\n"+excerpt+"\nRead-only retrieval; no code executed or changed. [1]",sources:[ref],code:"ok"};
  const preferred=["nexus-ai-research.js","nexus-memory.mjs","nexus-projects.mjs","supabase/functions/nexus-ai-research/index.ts","supabase/functions/nexus-ai-research/engineering.ts","supabase/functions/nexus-ai-research/reader.ts","supabase/functions/nexus-ai-research/web-search.ts","version.json","NEXUS-AI-ROADMAP.md","NEXUS-AI-ARCHITECTURE.md"];
  const names=[...preferred.filter(p=>files.some(f=>f.path===p)),...files.map(f=>f.path).filter(p=>!preferred.includes(p))].slice(0,28);
  const overview="Repository: "+repoName()+"\nBranch: main · commit "+sha.slice(0,12)+"\n"+files.length+" supported text files in the current tree. Selected file paths (not all file contents read):\n"+names.map(p=>"- "+p).join("\n")+"\n\nActual architecture document excerpt [1]:\n"+excerpt+"\nUse Nexus repo: read <file path> lines 1-40 to read a specific file. I read the tree and the excerpt only, not every file. No model request, execution, write, or deployment occurred.";
  return {answer:overview,sources:[ref,source(ROOT+"/tree/"+sha,"Repository tree",names.join("\n"))],code:"ok"};
 }catch{return fail("GitHub reading failed or timed out. No verified file content is available. Please retry later.");}
}

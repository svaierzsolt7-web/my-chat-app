import {repoIntent,readRepository} from "./github-repository.js";
Deno.test("Nexus reader is fixed to its own repository and uses pinned blobs",async()=>{
 const a="a".repeat(40),b="b".repeat(40),c="c".repeat(40),seen=[];
 const get=async(url)=>{seen.push(url);if(url.endsWith("/commits/main"))return {sha:a,commit:{tree:{sha:b}}};if(url.includes("/git/trees/"))return {tree:[{type:"blob",mode:"100644",path:"NEXUS-AI-ARCHITECTURE.md",sha:c,size:5}],truncated:false};return {sha:c,encoding:"base64",content:"aGVsbG8="};};
 if(repoIntent("Read my Nexus GitHub repository")?.kind!=="overview"||repoIntent("read https://github.com/other/repo"))throw Error("intent");
 const out=await readRepository({kind:"overview"},get,()=>false);
 if(out.code!=="ok"||!out.answer.includes("1: hello")||!out.sources[0].source_url.includes(a)||seen.length!==3||seen.some(u=>!u.startsWith("https://api.github.com/repos/svaierzsolt7-web/my-chat-app/")))throw Error("retrieval");
 if((await readRepository({kind:"file",path:"../secret.json",start:1,end:2},get,()=>false)).code==="ok")throw Error("unsafe path");
 if((await readRepository({kind:"overview"},get,()=>true)).code==="ok")throw Error("credential screen");
 if((await readRepository({kind:"overview"},async()=>null,()=>false)).code==="ok")throw Error("false success");
});

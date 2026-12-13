import {capabilityIntent,capabilityReport,repositoryMetaIntent,repositoryMetadata} from "./capabilities.js";
Deno.test("capability report and fixed public metadata",async()=>{
 const a="a".repeat(40),b="b".repeat(40),seen=[];
 const get=async u=>{seen.push(u);if(u.includes("/commits?"))return [{sha:a,commit:{committer:{date:"2026-12-13T12:00:00Z"},message:"untrusted"}}];if(u.endsWith("/commits/main"))return {sha:a,commit:{tree:{sha:b}}};return {tree:[{type:"blob",mode:"100644",path:"nexus-memory.mjs"},{type:"blob",mode:"100644",path:"secrets/memory.json"}],truncated:false};};
 if(!capabilityIntent("What are your permissions?")||!capabilityReport().includes("Not connected")||repositoryMetaIntent("Nexus repo: find ../../secret"))throw Error("intent");
 const out=await repositoryMetadata({kind:"find",term:"memory"},get);if(out.code!=="ok"||!out.answer.includes("nexus-memory.mjs")||out.answer.includes("secrets/"))throw Error("file results");
 const commits=await repositoryMetadata({kind:"commits"},get);if(commits.code!=="ok"||commits.answer.includes("untrusted")||seen.some(u=>!u.startsWith("https://api.github.com/repos/svaierzsolt7-web/my-chat-app/")))throw Error("commits");
 if((await repositoryMetadata({kind:"commits"},async()=>null)).code==="ok")throw Error("false success");
});

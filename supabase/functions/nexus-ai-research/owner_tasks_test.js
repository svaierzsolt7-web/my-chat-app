import {taskIntent,taskPrivate,runTasks} from "./owner-tasks.js";
Deno.test("owner task commands and scope",async()=>{
 const owner="aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",id="bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",calls=[];
 const ctx={base:"https://example.invalid",owner,authorization:"Bearer mock",anon:"mock",signalFactory:()=>undefined,get:async(u,o)=>{calls.push({u,o});return {ok:true,json:async()=>[{id,title:"Test",completed:false}]};}};
 if(taskIntent("Nexus tasks: add Test | due 2026-02-30").kind!=="help"||!taskPrivate("Nexus tasks · response"))throw Error("parse");
 await runTasks(taskIntent("Nexus tasks: list"),ctx);if(!calls[0].u.includes("owner_id=eq."+owner))throw Error("scope");
 await runTasks(taskIntent("Nexus tasks: delete "+id),ctx);if(calls.length!==1)throw Error("confirmation");
 await runTasks(taskIntent("Nexus tasks: done "+id),ctx);if(calls[1].o.method!=="PATCH")throw Error("update");
});

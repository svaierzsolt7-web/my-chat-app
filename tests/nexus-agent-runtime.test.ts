import {runAgent, type Tool} from "../src/ai/agent-runtime.ts";
Deno.test("agent repairs invalid tool selection and blocks unapproved writes", async()=>{
 let calls=0, writes=0;
 const tools=new Map<string,Tool>([["write",{description:"Write",approval:"always",validate:()=>true,execute:async()=>{writes++;}}]]);
 const result=await runAgent({goal:"edit",tools,signal:new AbortController().signal,approve:async()=>false,decide:async()=>({kind:"action",action:{tool:++calls===1?"missing":"write",input:{}}})});
 if(result.status!=="blocked"||writes!==0||result.observations.length!==1)throw Error("Approval or recovery regression");
});
Deno.test("agent completes after verified read",async()=>{
 const tools=new Map<string,Tool>([["read",{description:"Read",approval:"read-only",validate:()=>true,execute:async()=>42}]]);
 const result=await runAgent({goal:"read",tools,signal:new AbortController().signal,approve:async()=>false,decide:async(_goal,obs)=>obs.length?{kind:"finish",answer:String(obs[0].output)}:{kind:"action",action:{tool:"read",input:null}}});
 if(result.status!=="complete"||result.answer!=="42")throw Error("Read loop regression");
});

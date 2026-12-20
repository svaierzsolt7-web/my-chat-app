import {newSession,appendEvent,appendObservation,loadOwnedSession} from "../src/ai/agent-session.ts";
Deno.test("session history remains bounded",()=>{
 let session=newSession("s","owner","test");
 for(let i=0;i<120;i++)session=appendEvent(session,{kind:"tool",at:i,detail:"x"});
 if(session.events.length!==100)throw Error("Unbounded events");
 session=appendObservation(session,{tool:"read",ok:true,output:"x".repeat(20000)});
 if(!(session.observations[0].output as {truncated:boolean}).truncated)throw Error("Unbounded output");
});
Deno.test("session rejects mismatched owner",async()=>{
 const session=newSession("s","other","test");
 let rejected=false;
 try{await loadOwnedSession({load:async()=>session,save:async()=>{}},"owner","s");}catch{rejected=true;}
 if(!rejected)throw Error("Ownership mismatch accepted");
});

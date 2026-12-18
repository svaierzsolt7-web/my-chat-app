import {platformIntent,runPlatform} from "./platform-tools.js";
const owner="aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",item="bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const ctx=(handler,calls=[])=>({base:"https://example.invalid",authorization:"Bearer mock",anon:"mock",signalFactory:()=>undefined,get:async(u,o)=>{calls.push({u,o});return handler(u,o);}});
Deno.test("platform module commands: intent parsing and read-only routing",async()=>{
 const none=["Nexus feedback:","Nexus dev: open","Nexus community: delete","Nexus ai: reset","Nexus modules: run","Nexus tasks: list","hello"];
 for(const q of none)if(platformIntent(q))throw Error("unexpected intent: "+q);
 const list=platformIntent("Nexus feedback: list dark mode");
 if(list?.kind!=="feedback"||list.filter!=="all"||list.sort!=="new"||list.query!=="dark mode")throw Error("feedback list intent");
 const top=platformIntent("Nexus feedback: top");
 if(top?.kind!=="feedback"||top.sort!=="votes")throw Error("feedback top intent");
 const roadmap=platformIntent("Nexus feedback: roadmap bots");
 if(roadmap?.kind!=="feedback"||roadmap.filter!=="roadmap"||roadmap.query!=="bots")throw Error("feedback roadmap intent");
 if(platformIntent("Nexus dev: queue")?.queue!==true||platformIntent("Nexus dev: mine")?.queue!==false)throw Error("dev intent");
 if(platformIntent("Nexus community: snapshot")?.kind!=="community"||platformIntent("Nexus ai: usage")?.kind!=="usage"||platformIntent("Nexus modules: help")?.kind!=="help")throw Error("module intent");

 // Feedback: one valid item and one malformed item; invalid must be dropped.
 const calls=[];
 const feedback=await runPlatform(list,ctx(async()=>Response.json({items:[
  {id:item,title:"Dark mode",detail:"Please add a dark theme.",status:"planned",category:"design",yes_count:5,no_count:1,author_name:"Alice",created_at:"2026-12-12T10:00:00Z",decision:"On the roadmap.",source:"PRIVATE_SOURCE"},
  {id:"nope",title:"Bad row",status:"open"},
  {id:item+"x",title:"Bad id",status:"open"},
 ]}),calls));
 if(feedback.code!=="ok"||!feedback.answer.includes("[Planned] Dark mode")||!feedback.answer.includes("+4 votes")||feedback.answer.includes("Bad row")||feedback.answer.includes("PRIVATE_SOURCE"))throw Error("feedback output");
 const body=JSON.parse(calls[0].o.body);
 if(!calls[0].u.endsWith("/rest/v1/rpc/nx_feedback_list")||body.p_filter!=="all"||body.p_sort!=="new"||body.p_query!=="dark mode"||body.p_offset!==0||calls[0].o.method!=="POST")throw Error("feedback request");

 // Developer queue: the submitted source never leaves the database in this command.
 const dev=await runPlatform(platformIntent("Nexus dev: queue"),ctx(async()=>Response.json({items:[{id:item,title:"Helper bot",summary:"Answers questions.",status:"submitted",mode:"source",permissions:["read_channel","send_message","unknown_perm"],author_name:"Bob",created_at:"2026-12-14T09:00:00Z",source:"SECRET_SUBMITTED_SOURCE"}]})));
 if(dev.code!=="ok"||!dev.answer.includes("Helper bot")||!dev.answer.includes("read_channel")||dev.answer.includes("unknown_perm")||dev.answer.includes("SECRET_SUBMITTED_SOURCE")||!dev.answer.includes("not install"))throw Error("dev output");

 // Community snapshot: own records only, strict shape checks and bounded text.
 const community=await runPlatform(platformIntent("Nexus community: snapshot"),ctx(async()=>Response.json({xp:[{server_id:item,xp:20},{server_id:owner,xp:32},{server_id:"invalid",xp:42},{server_id:item,xp:-5}],eventRSVPs:[{title:"Game night",starts_at:"2026-12-20T19:00:00Z",cancelled:false},{title:"Bad"}],ownTicketMessages:[{body:"My support question",created_at:"2026-12-13T12:00:00Z"},{body:42}]})));
 if(community.code!=="ok"||!community.answer.includes("XP records: 2")||!community.answer.includes("XP across returned records: 52")||!community.answer.includes("Game night")||community.answer.includes("Bad")||!community.answer.includes("My support question"))throw Error("community output");

 // AI usage: today's local allowance and recent days only.
 const today=new Date().toISOString().slice(0,10);
 const usage=await runPlatform(platformIntent("Nexus ai: usage"),ctx(async()=>Response.json([{usage_day:today,attempts:7},{usage_day:"2026-12-14",attempts:26},{usage_day:"bad",attempts:3}])));
 if(usage.code!=="ok"||!usage.answer.includes("7 / 45")||!usage.answer.includes("38 left")||usage.answer.includes("bad"))throw Error("usage output");
 const unlimited=await runPlatform(platformIntent("Nexus ai: usage"),{...ctx(async()=>Response.json([{usage_day:today,attempts:60}])),unlimited:true});
 if(unlimited.code!=="ok"||!unlimited.answer.includes("60 requests today")||!unlimited.answer.includes("No daily limit")||unlimited.answer.includes("/ 45"))throw Error("unlimited usage output");

 // Service failure is reported without detail or success claims.
 const broken=await runPlatform(list,ctx(async()=>new Response("nope",{status:500})));
 if(broken.code!=="platform_error"||!broken.answer.includes("HTTP 500")||!broken.answer.includes("Nothing was changed"))throw Error("failure output");
 const help=await runPlatform(platformIntent("Nexus modules: help"),ctx(async()=>{throw Error("no call expected");}));
 if(help.code!=="ok"||!help.answer.includes("Nexus feedback: list"))throw Error("help output");
});

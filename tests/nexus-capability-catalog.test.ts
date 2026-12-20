import {availableCapabilities} from "../src/ai/capability-catalog.ts";
Deno.test("unconnected integrations are not advertised as available",()=>{
 const catalog=availableCapabilities(new Set(["workspace.read"]));
 if(catalog.find(x=>x.id==="engineering")?.available)throw Error("Partial integration advertised");
 if(catalog.find(x=>x.id==="image")?.available)throw Error("Missing image provider advertised");
 if(!catalog.find(x=>x.id==="conversation")?.available)throw Error("Conversation unavailable");
});

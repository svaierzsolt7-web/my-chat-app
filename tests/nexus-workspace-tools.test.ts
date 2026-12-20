import {validPath,workspaceTools} from "../src/ai/workspace-tools.ts";
Deno.test("workspace rejects unsafe paths",()=>{
 for(const path of ["../secret","/etc/passwd","C:/Windows",".git/config",".env","src/../../secret","src\\\\secret"])if(validPath(path))throw Error("Accepted "+path);
 if(!validPath("src/index.ts"))throw Error("Rejected normal path");
});
Deno.test("workspace checks only allow configured tasks",()=>{
 const tools=workspaceTools({read:async()=>"",list:async()=>[],write:async()=>null,check:async()=>null});
 const check=tools.get("workspace.check")!;
 if(check.validate({task:"rm -rf /"})||!check.validate({task:"test"})||check.approval!=="always")throw Error("Unsafe command policy");
});

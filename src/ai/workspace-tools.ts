import type {Tool} from "./agent-runtime.ts";
export interface Workspace {
  read(path:string,signal:AbortSignal):Promise<string>;
  list(path:string,signal:AbortSignal):Promise<string[]>;
  write(path:string,content:string,signal:AbortSignal):Promise<unknown>;
  check(task:"test"|"lint"|"build"|"typecheck",signal:AbortSignal):Promise<unknown>;
}
// The host MUST enforce realpath containment, symlink checks, authentication and isolation.
// These lexical checks are an additional guard, not a filesystem sandbox.
export function validPath(path:unknown):path is string {
  return typeof path==="string" && path.length>0 && path.length<=512 &&
    !/[\\\\:\x00-\x1f]/.test(path) && !path.startsWith("/") &&
    path.split("/").every(p=>p!==""&&p!==".."&&p!=="."&&!/^\.(git|env)(\.|$)/i.test(p));
}
function record(input:unknown):Record<string,unknown> {
  return input && typeof input==="object" && !Array.isArray(input) ? input as Record<string,unknown> : {};
}
export function workspaceTools(host:Workspace):Map<string,Tool>{
  return new Map<string,Tool>([
    ["workspace.read",{description:"Read a relative project file: {path}",approval:"read-only",validate:i=>validPath(record(i).path),execute:async(i,s)=>(await host.read(record(i).path as string,s)).slice(0,24000)}],
    ["workspace.list",{description:"List relative project directory: {path}",approval:"read-only",validate:i=>record(i).path==="."||validPath(record(i).path),execute:async(i,s)=>(await host.list(record(i).path as string,s)).slice(0,500)}],
    ["workspace.write",{description:"Write a project file: {path,content}",approval:"always",validate:i=>validPath(record(i).path)&&typeof record(i).content==="string"&&(record(i).content as string).length<=100000,execute:(i,s)=>host.write(record(i).path as string,record(i).content as string,s)}],
    ["workspace.check",{description:"Run a configured project check: {task: test|lint|build|typecheck}",approval:"always",validate:i=>["test","lint","build","typecheck"].includes(record(i).task as string),execute:(i,s)=>host.check(record(i).task as "test"|"lint"|"build"|"typecheck",s)}]
  ]);
}

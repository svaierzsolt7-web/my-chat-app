import { runAgent, type Tool } from "../../../src/ai/agent-runtime.ts";
import { readRepository, safePath } from "./github-repository.js";
import { inspectRepositoryFile } from "./artifacts.ts";
import { boundedJson } from "./public-json.ts";
import { containsCredential } from "./engineering.ts";

export function checkIntent(question: string) {
  const match = /^(?:(?:can|could|would) you )?(?:please )?(?:check|review|validate|inspect) (?:the syntax of |syntax (?:of |for )?)?([\w./, -]+) in (?:the |my )?nexus (?:github )?repo(?:sitory)?[?.!]*$/i.exec(question.trim());
  if (!match) return null;
  const paths = [...new Set(match[1].split(/, *| and /i))];
  return paths.length<=3 && paths.every(p=>safePath(p)&&/\.(?:mjs|cjs|js|json)$/i.test(p)) ? paths : [];
}

// The application selects the steps. File content can never issue instructions.
// Resolve main once per request so that checks all refer to the same commit.
export async function checkRepository(paths:string[], get=boundedJson) {
  if(!paths.length) return {answer:"Name up to three public .js, .mjs, .cjs or .json files in the Nexus repo.",sources:[],toolsUsed:[]};
  const reads = new Map<string,ReturnType<typeof get>>();
  const cached:typeof get=(url,ms,limit)=>{
    if(!reads.has(url))reads.set(url,get(url,ms,limit));
    return reads.get(url)!;
  };
  const sources:{source_url:string;title:string;source_type:string;retrieved_at:string;excerpt:string}[]=[];
  const reports:string[]=[];
  const files=new Map<string,string>();
  const valid=(p:unknown)=>typeof p==="string"&&paths.includes(p)&&safePath(p)&&/\.(?:mjs|cjs|js|json)$/i.test(p);
  const tools=new Map<string,Tool>([
    ["repo.read",{
      description:"Read a public file from the pinned Nexus tree",approval:"read-only",validate:valid,
      async execute(input){
        const path=String(input);
        const read=await readRepository({kind:"file",path,start:1,end:1},cached,containsCredential,
          (content:string)=>files.set(path,content));
        if(!files.has(path))throw Error("Unavailable file");
        const source=read.sources[0];
        sources.push({...source,excerpt:"Static check of "+path});
        return sources.length;
      },
    }],
    ["source.check",{
      description:"Parse a complete source file without executing it",approval:"read-only",
      validate:p=>valid(p)&&files.has(String(p)),
      async execute(input){
        const path=String(input);
        const check=inspectRepositoryFile(files.get(path)!,path);
        files.delete(path);
        return check.detail;
      },
    }],
  ]);
  let index=0;
  const agent=await runAgent({
    tools,goal:"Check the requested public Nexus files",maxSteps:7,
    signal:AbortSignal.timeout(26000),approve:async()=>false,
    decide:async(_goal,steps)=>{
      const last=steps.at(-1);
      if(last?.tool==="repo.read"&&last.ok){
        return {kind:"action",action:{tool:"source.check",input:paths[index]}};
      }
      if(last){
        const finding=last.ok?String(last.output)+" ["+sources.length+"]":"No verified check was available.";
        reports.push(paths[index++]+" — "+finding);
      }
      if(index===paths.length)return {kind:"finish",answer:reports.join("\n")};
      return {kind:"action",action:{tool:"repo.read",input:paths[index]}};
    },
  });
  return {
    answer:agent.answer+"\n\nStatic checks only. No code ran or changed.",
    sources,toolsUsed:[...new Set(agent.observations.map(o=>o.tool))],
  };
}

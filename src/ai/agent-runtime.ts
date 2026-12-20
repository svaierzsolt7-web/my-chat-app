// Bounded agent runtime. Integrations are registered by trusted application code.
export type Action = { tool: string; input: unknown };
export type Observation = { tool: string; ok: boolean; output: unknown };
export type Decision = { kind: "finish"; answer: string } | { kind: "action"; action: Action };
export type Tool = {
  description: string;
  approval: "always" | "read-only";
  validate: (input: unknown) => boolean;
  execute: (input: unknown, signal: AbortSignal) => Promise<unknown>;
};
export async function runAgent(options: {
  goal: string;
  tools: ReadonlyMap<string, Tool>;
  decide: (goal: string, observations: readonly Observation[], tools: readonly {name:string;description:string}[]) => Promise<Decision>;
  approve: (action: Action) => Promise<boolean>;
  signal: AbortSignal;
  maxSteps?: number;
}): Promise<{status:"complete"|"blocked"|"limit";answer:string;observations:Observation[]}> {
  const observations: Observation[] = [];
  const catalog = Array.from(options.tools, ([name, tool]) => ({name, description:tool.description}));
  const limit = Math.min(12, Math.max(1, Math.floor(options.maxSteps || 6)));
  const blocked = (answer:string) => ({status:"blocked" as const,answer,observations});
  for(let i=0;i<limit;i++){
    if(options.signal.aborted) return blocked("Task cancelled.");
    let decision: Decision;
    try { decision = await options.decide(options.goal, observations.slice(), catalog); }
    catch { return blocked("Planning failed."); }
    if(options.signal.aborted) return blocked("Task cancelled.");
    if(decision?.kind==="finish" && typeof decision.answer==="string") return {status:"complete",answer:decision.answer,observations};
    if(decision?.kind!=="action" || typeof decision.action?.tool!=="string") return blocked("Invalid agent decision.");
    const action = decision.action;
    const tool = options.tools.get(action.tool);
    if(!tool || !tool.validate(action.input)) {
      observations.push({tool:action.tool,ok:false,output:"Unknown tool or invalid input."});
      continue;
    }
    if(tool.approval!=="read-only" && !await options.approve(action)) return blocked("Action not approved.");
    if(options.signal.aborted) return blocked("Task cancelled.");
    try {
      const output = await tool.execute(action.input,options.signal);
      observations.push({tool:action.tool,ok:true,output});
    } catch {
      observations.push({tool:action.tool,ok:false,output:"Tool execution failed."});
    }
  }
  return {status:"limit",answer:"Step limit reached; task completion is not verified.",observations};
}

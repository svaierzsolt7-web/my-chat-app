import sys


def edit(path, pairs):
    s = open(path, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            sys.exit(f"{path}: expected 1 match, found {n}: {old[:60]}")
        s = s.replace(old, new)
    open(path, "w", encoding="utf-8").write(s)


base = "supabase/functions/nexus-ai-research/"
edit(base + "index.ts", [
    (
        'import {taskIntent,taskPrivate,runTasks} from "./owner-tasks.js";',
        'import {taskIntent,taskPrivate,runTasks} from "./owner-tasks.js";\nimport {platformIntent,runPlatform} from "./platform-tools.js";',
    ),
    (
        '  // Deterministic capability reporting and fixed-repository metadata, no model calls.\n  if(!attachment&&capabilityIntent(question))return local(capabilityReport());',
        '  // Free read-only platform module commands; no model call and no writes.\n  const platformRequest=!attachment?platformIntent(question):null;\n  if(platformRequest){\n   const result=await runPlatform(platformRequest,{base:url,authorization,anon,get:fetch,signalFactory:()=>AbortSignal.timeout(4500)});\n   return reply({answers:[{model:"Nexus modules",answer:result.answer,code:result.code}],sources:[],toolsUsed:result.tools||[],usage:{attempts:0},memoryCount:0,privateWork:true});\n  }\n  // Deterministic capability reporting and fixed-repository metadata, no model calls.\n  if(!attachment&&capabilityIntent(question))return local(capabilityReport());',
    ),
    (
        'Suggest Nexus capabilities, Nexus repo: overview, Nexus repo: commits or Nexus repo: find with a filename keyword when relevant. Do not claim arbitrary code execution',
        "Suggest Nexus capabilities, Nexus repo: overview, Nexus repo: commits or Nexus repo: find with a filename keyword when relevant. The owner can also run free read-only module commands: Nexus modules: help, Nexus feedback: list, Nexus feedback: top, Nexus feedback: roadmap, Nexus dev: queue, Nexus dev: mine, Nexus community: snapshot and Nexus ai: usage. Suggest them when relevant. These commands make no model call, change nothing and never read other users' private messages. Do not claim arbitrary code execution",
    ),
    (
        'I keep saved memories, earlier messages and attachments out of searches.",code:"ok"}',
        'I keep saved memories, earlier messages and attachments out of searches. You can also run free read-only module commands: Nexus modules: help lists feedback, developer submissions, your community snapshot and AI usage.",code:"ok"}',
    ),
])
edit(base + "capabilities.js", [
    (
        '  [\n    "Internet",',
        '  [\n    "Free platform modules",\n    "Available, read-only",\n    "Nexus modules: help lists deterministic commands for community feedback, Developer Studio submissions, your community snapshot and AI usage. Uses your signed-in permissions; no model call, no writes and no other users\' private messages."\n  ],\n  [\n    "Internet",',
    ),
])
print("AI gateway source changes applied")

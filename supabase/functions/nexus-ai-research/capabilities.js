// Capability registry and bounded read-only metadata for Nexus's own public repository.
const API="https://api.github.com/repos/svaierzsolt7-web/my-chat-app", ROOT="https://github.com/svaierzsolt7-web/my-chat-app";
const CAPABILITIES=[
  [
    "Identity and account",
    "Available",
    "Authenticated pilot owner only; other users' records are not accessible through the AI."
  ],
  [
    "Own public GitHub repository",
    "Available",
    "Current main tree, selected text file lines, filename lookup and recent commit identifiers and public issue lookup. Writes require separate authorisation."
  ],
  [
    "Private GitHub repositories",
    "Not connected",
    "No private-repository OAuth or token integration."
  ],
  [
    "Attachments",
    "Available, limited",
    "Local .rbxm/.rbxl inspection, plain-text attachments, JavaScript and JSON checks, local CSV summaries and charts, chat or code downloads and on-device read-aloud when a local voice is available."
  ],
  [
    "Memory and projects",
    "Available, limited",
    "Use “Show memory” and “Export memory” for saved notes. Use “Use project: game”, “Index docs: Luau” or “Search docs: functions”. Recall can be turned off. Not unrestricted access to all records."
  ],
  [
    "Database",
    "Available, limited",
    "Owner-scoped memory, knowledge and personal task operations. Nexus tasks: help lists task commands. No general SQL console or arbitrary table access."
  ],
  [
    "Free platform modules",
    "Available, read-only",
    "Nexus modules: help lists deterministic commands for community feedback, Developer Studio submissions, your community snapshot and AI usage. Uses your signed-in permissions; no model call, no writes and no other users' private messages."
  ],
  [
    "Internet",
    "Available, limited",
    "Public web search and permitted HTTPS reading; private project and engineering queries excluded from general search."
  ],
  [
    "Reference services",
    "Available",
    "GDELT, Wikipedia, Wikidata, GOV.UK, Crossref, Europe PMC, npm/PyPI metadata, Open Library and calculator."
  ],
  [
    "Software engineering",
    "Available, limited",
    "Code proposals and static checks. Ask “Check version.json and nexus-studio.mjs in the Nexus repo” to inspect up to three public files at one commit. In chat, type Run Python: print(6*7), Run JS: console.log(6*7) or Run Luau: print(6*7) for a local sandbox with a time limit. No Roblox client, packages or network access."
  ],
  [
    "GitHub writes and deployment",
    "Requires separate authorisation",
    "GitHub issues lists open issues. GitHub PR: path prepares a branch, one file and a draft pull request in Nexus from an attachment or generated code. Review and authorise before writing. No direct main writes, merges or deployment."
  ],
  [
    "External APIs and accounts",
    "Not connected",
    "No arbitrary API client, email/calendar, payments or cloud management."
  ],
  [
    "Scheduled jobs",
    "Available, limited",
    "A five-minute background job checks for due software and Blender updates and ranks free backup models. Ask Learning status, What have you learned?, Pause learning or Resume learning. General scheduled actions are unavailable."
  ],
  [
    "Blender 3D Studio",
    "Requires local pairing",
    "Ask in main chat to build a desk, chair or workstation in Blender. Pair this PC to send previews and edit selected objects. Approval in Blender is required. No arbitrary Python execution."
  ],
  [
    "Model and learning",
    "Available, limited",
    "Hosted chat uses free external models. Local mode runs an installed model on your PC with optional public evidence and owner examples. Use Teach: question => answer to save an exact private reply in hosted chat. Ask Blender operators: bevel to search official command names. Examples guide responses without changing weights."
  ],
  [
    "Modes",
    "Available",
    "Chat, Research, Engineer, Development lab and project context. No dedicated Finance mode is claimed."
  ]
];

export function capabilityIntent(q){
 return /^(?:nexus\s+(?:capabilities|permissions|tools)(?:\s+status)?|(?:please\s+)?(?:what\s+(?:are\s+your\s+(?:capabilities|permissions)|can\s+you\s+(?:actually\s+)?do|tools\s+(?:do\s+you\s+have|can\s+you\s+use))|(?:show|list|explain)\s+(?:me\s+)?(?:all\s+)?(?:your\s+)?(?:current\s+|actual\s+|available\s+)?(?:capabilities|permissions|tools)))[?!. ]*$/i.test(q.trim());
}

export function capabilityReport(owner=true){
 if(!owner)return "Public profile. Usage limits and public content rules apply. Owner tools and Blender pairing are unavailable.";
 return "Nexus AI — configured capabilities\n\n"+CAPABILITIES.map(([name,status,note])=>name+" — "+status+"\n"+note).join("\n\n")+"\n\nThis report describes configured functionality, not a live health check of every service. Provider availability and limits still apply. Nothing was executed or changed.";
}

export function repositoryMetaIntent(q){
 const s=q.trim();
 if(/^(?:nexus repo:\s*(?:commits|history)|(?:show|list|read)\s+(?:my\s+|the\s+)?(?:recent\s+|latest\s+)?nexus\s+(?:github\s+)?commits)[?!. ]*$/i.test(s))return {kind:"commits"};
 const m=/^nexus repo:\s*find\s+([A-Za-z0-9_.-]{1,60})\s*$/i.exec(s);
 if(m)return {kind:"find",term:m[1].toLowerCase()};
 return null;
}

export async function repositoryMetadata(intent,get){
 const fail=(answer)=>({answer,sources:[],code:"repository_unavailable"});
 const source=(url,title,excerpt)=>({source_url:url,source_type:"website",title,excerpt,license:"Owner's public repository metadata",retrieved_at:new Date().toISOString()});
 const validSha=s=>typeof s==="string"&&/^[0-9a-f]{40}$/.test(s);
 try{
 if(intent.kind==="commits"){
  const data=await get(API+"/commits?sha=main&per_page=8",5000,1000000);
  if(!Array.isArray(data)||!data.length)return fail("No recent commit metadata was retrieved. GitHub may be unavailable or rate limited.");
  const rows=data.slice(0,8).filter(c=>validSha(c?.sha)).map(c=>({sha:c.sha,date:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(c?.commit?.committer?.date||"")?c.commit.committer.date:"Date unavailable"}));
  if(!rows.length)return fail("No valid commit identifiers were returned.");
  const excerpt=rows.map(c=>c.sha.slice(0,12)+" · "+c.date).join("\n");
  return {answer:"Recent commits on Nexus main:\n\n"+excerpt+"\n\nCommit identifiers and dates only; diffs were not read.",sources:[source(ROOT+"/commits/main","Nexus commit history",excerpt)],code:"ok"};
 }
 if(intent.kind!=="find"||!/^[a-z0-9_.-]{1,60}$/.test(intent.term))return fail("Use a short filename keyword.");
 const head=await get(API+"/commits/main",5000,2000000);
 if(!validSha(head?.sha)||!validSha(head?.commit?.tree?.sha))return fail("Current main commit could not be verified.");
 const tree=await get(API+"/git/trees/"+head.commit.tree.sha+"?recursive=1",5000,2500000);
 if(!Array.isArray(tree?.tree)||tree.truncated)return fail("Complete file tree could not be retrieved.");
 const hits=tree.tree.filter(x=>x?.type==="blob"&&["100644","100755"].includes(x.mode)&&typeof x.path==="string"&&x.path.length<=220&&/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(x.path)&&x.path.split("/").every(s=>s&&s!=="."&&s!==".."&&!s.startsWith("."))&&!/(?:^|[/_.-])(?:secret|secrets|credentials?|passwords?|private[_-]?key|tokens?)(?:[/_.-]|$)/i.test(x.path)&&/\.(?:md|txt|js|mjs|cjs|ts|json|html|css|py|sql|yml|yaml)$/i.test(x.path)&&x.path.toLowerCase().includes(intent.term)).map(x=>x.path);
 const excerpt=hits.slice(0,40).join("\n");
 return {answer:"Filename matches at commit "+head.sha.slice(0,12)+": "+hits.length+"\n\n"+(excerpt||"No supported file paths matched.")+"\n\n"+(hits.length>40?"Showing the first 40 paths. ":"")+"File contents were not read. Use Nexus repo: read with a listed path to retrieve lines.",sources:[source(ROOT+"/tree/"+head.sha,"Nexus repository tree",excerpt||"No matching file paths")],code:"ok"};
 }catch{return fail("Repository metadata request failed. No results were verified.");}
}

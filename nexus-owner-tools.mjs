// Owner-initiated UI tools. Never evaluate model responses, files or document
// text as commands. Render output as plain text, even when it contains markup.
const guide=[
 'Your Nexus owner tools',
 'Try “Go learn coding from online”, “Explore computer graphics”, “Search online for Mars”, “Search all chats: inventory”, “Review improvements” or “Auto tests off”. The + menu reads text from a screenshot, camera or screen snapshot on this device.',
 'Run Python: print(6 * 7)   ·   Run JS: console.log(42)   ·   Run Luau: print(42)',
 'Ask “Run it” after a single tagged code block or attach a small .py, .js or .luau file. Code stays on this device. First runs download a verified interpreter. No packages, internet or Roblox engine.',
 'Use “Remember that …” for personal notes. “Show memory” and “Export memory” read saved notes. “Learning status” checks the background job.',
 'Use project: My Game   →   Index docs: Luau   →   Search docs: parameters',
 'Attach your own text and say “Index docs” to save it for this project. Use “List docs”, “Docs catalog”, “Remove doc: title” or “Leave project”. With recall on, matching excerpts may accompany hosted project questions.',
 'Attach a binary .rbxm or .rbxl up to 8 MB to inspect it on this device.',
 '“GitHub issues” or “GitHub issue 3” reads Nexus issues. “GitHub PR: docs/example.md” prepares a review of an attached file or a single code block. Publishing a draft requires your confirmation and a server-side GitHub token. Never paste credentials into chat.'
].join('\n\n');

export function sourceCode(task,file,turns){
 const language=value=>({py:'python',python:'python',python3:'python',js:'javascript',javascript:'javascript',mjs:'javascript',luau:'luau',lua:'luau'})[String(value).toLowerCase()];
 const inline=task.code||'';
 if(file&&inline)throw Error('Choose an attachment or an inline snippet for this run.');
 if(file)return {code:file.text,lang:task.lang||language(file.name.split('.').pop())};
 const body=inline||turns.findLast(t=>t.role==='assistant')?.content||'';
 const blocks=[...body.matchAll(/^ {0,3}(\x60{3}|~~~)([\w+.-]*)[ \t]*\r?\n([\s\S]*?)^\1[ \t]*\r?$/gm)];
 if(!blocks.length&&inline)return {lang:task.lang,code:inline};
 if(blocks.length!==1)throw Error('Specify one code block or attach one source file.');
 return {lang:task.lang||language(blocks[0][2]),code:blocks[0][3]};
}
function notesFile({notes,projectNotes}){
 const lines=['Nexus memory','Saved notes and confirmed project entries, newest first within each group. Up to 500 records. No chat logs or training answers.'];
 for(const note of notes)lines.push((note.updated_at||note.created_at||'').slice(0,10)+' · '+note.note);
 if(projectNotes.length)lines.push('Project memory');
 for(const row of projectNotes){
  try{
   const [v,id,name,key,value,kind]=JSON.parse(row.note.slice('@nexus.project:'.length));
   if(v===1&&id===row.id)lines.push(name+' · '+kind+' · '+key+'\n'+value);
  }catch{}
 }
 return lines.join('\n\n');
}
const reference=r=>r.name+' · '+(r.checked?String(r.checked).slice(0,10):'not yet checked')+(r.failed?' · last refresh failed':'')+(r.passage?'\n'+r.passage:'')+(r.url?'\n'+r.url:'');
export async function runOwnerTask(task,{file,turns,project,local,signal,confirm,docs,repository,savedState,credential}){
 const {kind}=task;
 if(kind==='help')return {answer:guide};
 if(kind==='run'||kind==='binary'){
  const {execute,inspectRoblox}=await import('./nexus-sandbox.mjs?v=2');
  if(kind==='binary'){
   const r=await inspectRoblox(file,signal);
   return {answer:(r.exit?'Inspection failed':'Roblox binary · read only')+'\n'+r.output,filename:r.exit?null:'Nexus-model.txt',content:r.output};
  }
  const {code,lang}=sourceCode(task,file,turns);
  if(!['python','javascript','luau'].includes(lang))throw Error('Identify the language with Run Python, Run JS or Run Luau.');
  if(credential(code))throw Error('Remove credential-like values before running this snippet.');
  if(!task.code&&!file&&!confirm('Run the last '+lang+' block on this device?\n\n'+code.slice(0,950)+(code.length>950?'\n… Review the full block in chat.':'')))return null;
  const r=await execute(lang,code,signal);
  return {answer:lang+' · exit '+r.exit+'\n'+(r.output||'(no output)'),filename:'Nexus-output.txt',content:r.output};
 }
 if(local)throw Error('This tool uses your hosted owner workspace. Your local chat has stayed on this device.');
 if(kind==='project'){
  if(task.name.length>48||task.name&&(!/^[\p{L}\p{N} _.-]+$/u.test(task.name)||credential(task.name)))throw Error('Use up to 48 letters, numbers, spaces, dots, dashes or underscores.');
  return {project:task.name,answer:task.name?'Using project '+task.name+'. Public search is off. Type “List docs” to view its documents. With recall on, matching passages can be included in hosted replies.':'Project closed.'};
 }
 if(kind==='memory'){
  const raw=notesFile(await savedState());
  return {answer:raw,filename:task.save?'Nexus-memory.txt':null,content:raw};
 }
 if(kind==='docs'){
  let action=task.action,key=task.key||'',text='';
  if(action==='list'&&!project)action='catalog';
  if(!project&&!['catalog','search'].includes(action))throw Error('First choose a project with “Use project: My Game”.');
  if(action==='index'){
   if(file){
    action='add';key=key||file.name;text=file.text;
    if(!text?.trim()||text.length>64000||credential(text))throw Error('Choose non-sensitive text up to 64,000 characters.');
    if(!confirm('Save the full text of '+file.name+' to project '+project+'? Matching excerpts may be sent to the hosted model when project recall is on.'))return null;
   }else{
    if(!key)return {answer:'Attach a text file or choose a reference with “Index docs: Roblox”. Type “Docs catalog” for all topics.'};
    action='link';
   }
  }
  if(action==='remove'&&!confirm('Remove '+key+' from '+project+'?'))return null;
  const data=await docs({p_action:action,p_project:project,p_key:key,p_text:text});
  if(action==='remove')return {answer:data.removed?'Removed '+key+' from '+project+'.':'No document matched that exact title.'};
  if(data?.saved)return {answer:'Indexed '+key+' in '+project+'. '+(action==='link'?'Nexus will keep this reference up to date.':'This is a saved snapshot.')};
  if(!Array.isArray(data))throw Error('Document result unavailable.');
  return {answer:(project&&action!=='catalog'?project:'Reference library')+'\n\n'+(data.map(reference).join('\n\n')||'No matching documents. Try “Docs catalog”.')};
 }
 if(kind==='github'){
  if(task.action!=='review'){
   const {items}=await repository({action:task.action,number:task.number});
   return {answer:items.map(i=>'#'+i.number+' · '+i.state+' · '+i.title+'\n'+i.url).join('\n\n')||'No matching issues in this result.'};
  }
  const {code}=sourceCode(task,file,turns);
  if(!code?.trim()||code.length>20000||credential(code))throw Error('Use one non-sensitive text file or code block up to 20,000 characters.');
  const proposal={action:'review',path:task.path,text:code};
  const review=await repository(proposal);
  if(review.path!==task.path||!/^[0-9a-f]{40}$/.test(review.base))throw Error('Could not verify the base commit.');
  const answer=['Review for the public Nexus repository · main @ '+review.base.slice(0,8),task.path,
    review.exists?'Replace this entire file\n'+review.original:'New file',
    'Proposed contents\n'+code,
    review.connected?'Creating a draft publishes the branch, commit and pull request on GitHub. Main stays unchanged.':
    'No write token is configured. Save the file locally or configure NEXUS_GITHUB_TOKEN in the gateway secrets. Never put a token in chat.'];
  return {answer:answer.join('\n\n'),filename:task.path.split('/').at(-1),content:code,
   draft:review.connected?{...proposal,action:'draft',base:review.base,confirm:true}:null};
 }
 throw Error('Unknown tool.');
}

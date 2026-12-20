// Commands operate only on a typed chat message, never on files, model output or history.
export function trainingRequest(text){
 const q=text.trim();
 const entry=/^(?:teach(?: nexus)?|learn)\s*:\s*([^\n]*?)\s*=>\s*([\s\S]+)$/i.exec(q);
 if(entry){
  const key=entry[1].trim(),value=entry[2].trim();
  return key&&key.length<=320&&value&&value.length<=2000?{action:'teach',key,value}:{action:'help'};
 }
 const remove=/^forget lesson\s*:\s*(.{1,320})$/i.exec(q);
 if(remove)return {action:'forget',key:remove[1].trim()};
 const op=/^(?:find|show|list|search|look up)?\s*(?:blender|bpy) (?:api|operators?|commands?)(?: (?:for|matching))?[: ]+([a-z0-9_.]{2,50})[?!]?$/i.exec(q);
 if(op)return {action:'operators',key:op[1].toLowerCase()};
 const clean=q.toLowerCase().replace(/[.?!]+$/,'').replace(/^please /,'');
 const identity=clean.replace(/[’]/g,"'").replace(/\s+/g,' ');
 if(/^(?:(?:can you |please )?(?:start )?(?:learning|learn)(?: and (?:update|updating)(?: yourself)?)?(?: from the (?:web|internet))?|(?:do|can) you (?:learn|update yourself) (?:anything|on your own|from our conversations)|can you (?:self[- ]learn|self[- ]update))$/.test(identity))return {action:'status'};
 if(/^(?:do you know (?:who i am|who your owner is)|who is the owner of (?:nexus|this (?:app|project))|can you (?:recognise|recognize|verify) me as (?:the|your) owner|can i (?:teach you|give you new tools))$/.test(identity))return {action:'access'};
 if(/^(?:(?:do you (?:know|recognise|recognize|understand) (?:that )?)?(?:i am|i'm) (?:your|the|nexus(?:'s)?|the nexus) (?:owner|developer)|am i (?:your|the nexus) owner|who (?:owns (?:you|nexus|this (?:app|project))|is your owner|am i to you)|(?:can|could) you (?:verify|confirm|see|tell) (?:that )?(?:i am|i'm) (?:your|the) owner|(?:can|how (?:do|can)) i (?:add|give you|change|update) (?:new |your )?(?:features|capabilities|tools)(?: to (?:you|nexus))?)$/.test(identity))return {action:'access'};
 if(/^(?:(?:how |what )?(?:can|do|will|are) you (?:actually |still |automatically |continuously )?(?:learn(?:ing)?|updat(?:e|ing))(?:(?: and | or )(?:learn|update))?(?: yourself| on your own| by yourself| new things| about coding| from (?:the )?(?:internet|web|me)| automatically| in the background| 24\/7| while (?:i'm|i am) (?:away|offline))*|(?:learn|update yourself)(?: from (?:the )?(?:web|internet))?|(?:how does|is) (?:nexus |your )?(?:learning|background learning|self.learning) (?:work|running|working))$/.test(identity))return {action:'status'};
 if(/^(?:show |check )?(?:my |your )?(?:owner access|owner mode|owner permissions)(?: status)?$/.test(clean)||/^(?:am i the owner|do i have (?:full |unrestricted )?owner access)$/.test(clean))return {action:'access'};
 if(/^(?:(?:show|check) )?(?:your |ai |background )?(?:learning|training) status$|^are you (?:still )?learning$/.test(clean))return {action:'status'};
 if(/^(?:what (?:have you|did you) (?:learn|learned)(?: today)?|show (?:learned|software) updates)$/.test(clean))return {action:'updates'};
 if(/^(?:list|show)(?: my)? (?:lessons|training examples)$/.test(clean))return {action:'lessons'};
 if(/^(?:pause|resume) (?:background |ai )?learning$/.test(clean))return {action:clean.split(' ')[0]};
 if(/^(?:teach(?: nexus)?|learn|forget lesson)\s*:|^(?:learning help|how (?:do|can) i (?:teach|train) you)$/.test(clean))return {action:'help'};
 return null;
}

export function describeTraining(action,result,now=Date.now()){
 if(action==='access')return 'Owner account verified. You own Nexus. You can extend it by changing the project and deploying reviewed updates. A chat message alone cannot install tools. Use “Nexus capabilities” or “Learning status” for details. The public Nexus content filter and daily quota are off for this account. Hosted models can still decline requests. To save your own answer directly, type Teach: question => answer.';
 if(action==='help')return 'Use Teach: question => answer. Use up to 320 characters for the question and 2,000 for the answer. Repeat the exact question in hosted chat with recall on. Use “List lessons”, “Export lessons”, “Forget lesson: question”, “Learning status”, “Pause learning” or “Resume learning”.';
 if(result?.paused)return 'Learning is paused. Type “Resume learning” first.';
 if(result?.full)return 'You have 200 lessons. Forget one before adding a new question.';
 if(action==='teach'&&result?.saved)return 'Saved privately. Ask the exact question in hosted chat with recall on. You can replace it by teaching the same question again.';
 if(action==='forget'&&Number.isInteger(result?.removed))return result.removed?'Lesson removed. Earlier chat messages are unchanged.':'No lesson matched that exact question.';
 if(action==='lessons'&&Array.isArray(result?.items))return result.items.join('\n')||'No saved lessons yet. Try “Teach: What is my project called? => Nexus”.';
 if(action==='operators'&&Array.isArray(result?.items))return result.items.map(row=>row.op+' — '+row.url+'#'+row.op).join('\n')||'No matching mesh or object operator in the current Blender index.';
 if(typeof result?.enabled!=='boolean'||!Array.isArray(result.facts))throw Error('No confirmed status');
 const time=Date.parse(result.heartbeat);
 const status=!result.enabled?'Paused':!Number.isFinite(time)?'Waiting for the first run':now-time>900000?'Overdue':'Running';
 const summary=[status+' · '+result.ticks+' background checks',
  'Last check: '+(Number.isFinite(time)?new Date(time).toUTCString():'pending'),
  result.facts.length+' of '+result.feeds+' fresh sources · '+result.failures+' failed checks · '+result.lessons+' owner lessons',
  'Free routes tracked in the last day: '+result.routes.length+'.'];
 if(action==='updates')for(const f of result.facts)summary.push(f.label+' — '+f.version+(f.previous?' (previously '+f.previous+')':'')+' · '+f.url);
 summary.push('Nexus keeps an index of software versions, Blender commands and selected documentation across sessions. It ranks free models by recent results and can recall private lessons. You can add project documents and teach answers. It does not retrain model weights or publish its own code. Try “Go learn coding from online” to study references or “Review improvements” for runs, topics and corrections. Use “What have you learned?” or “Learning help”.');
 return summary.join('\n');
}

export function exportLessons(rows){
 if(!Array.isArray(rows)||rows.length>200)throw Error('Cannot verify lessons.');
 const files=[];
 for(let i=0;i<rows.length;i+=100){
  const text=rows.slice(i,i+100).map(({question,answer})=>{
   if(typeof question!=='string'||typeof answer!=='string'||!question.trim()||!answer.trim())throw Error('Invalid lesson');
   return JSON.stringify({messages:[{role:'user',content:question},{role:'assistant',content:answer}]});
  }).join('\n')+'\n';
  files.push(['nexus-lessons-'+(files.length+1)+'.jsonl',text]);
 }
 return files;
}

// Keep the 25 requested systems explicit. A roadmap entry never grants tool access.
export const features=[
 ['Conversation','Available','Hosted or local chat, coding help and writing'],
 ['Intent detection','Available','Plain-language commands and follow-ups'],
 ['Model routing','Available','Free models, recovery and recent results'],
 ['Agent engine','Limited','Bounded checks of the public Nexus repository'],
 ['Tool selection','Limited','Known commands and detected topics'],
 ['Memory','Available','Saved notes, search across eligible chat history, topic guides and reviewed corrections'],
 ['Chat history','Available','Reopen, search and recall conversations'],
 ['Internet search','Limited','Public searches and permitted HTTPS pages'],
 ['Deep research','Limited','Compare evidence, surface conflicts and cite sources'],
 ['Code execution','Limited','Auto-check standalone Python, JavaScript or Luau, retry supported fixes and report results. No external packages or Roblox engine'],
 ['Software engineering','Limited','Repository inspection, issues and reviewed one-file draft pull requests on Nexus with separate GitHub authorisation'],
 ['Computer control','Limited','Paired Blender and local models only'],
 ['Browser automation','Pending','Page reading only'],
 ['Image understanding','Limited','Local text recognition and dimensions from screenshots, camera or screen snapshots'],
 ['Image creation and editing','Pending','No image model connected'],
 ['Voice','Limited','Dictate a draft or read a reply with supported local voices'],
 ['Documents','Limited','Text, project doc search, memory export and local Roblox binary inspection'],
 ['Data analysis','Limited','CSV charts, summaries and JSON formatting'],
 ['Plugins and MCP','Pending','Built-in tools only'],
 ['Schedules','Limited','Learning checks every five minutes. No arbitrary jobs'],
 ['Background agents','Limited','Software, Blender commands, documentation refreshes and model reliability'],
 ['Interactive interfaces','Limited','Charts, scene previews and review actions'],
 ['Recovery','Available','Retries, route changes and saved questions'],
 ['Permissions','Available','Verified account, separate owner and public rules, scene approval'],
 ['Projects','Limited','Project context, files and task records']
];
export const featureReport=()=>features.map(([name,state,description],i)=>(i+1)+'. '+name+' · '+state+' — '+description).join('\n');

// Explicit commands only. Neither tool output nor text in an attachment triggers one.
export function workspaceIntent(value){
 const q=value.trim().replace(/^(?:(?:could|can) you )?(?:please )?/i,'');
 let m=/^(?:run|execute|test) (python(?:3)?|py|javascript|js|luau)(?:\s+code)?(?:[ \t]*:|\r?\n|$)([\s\S]*)$/i.exec(q);
 if(m)return {kind:'run',lang:/^py/i.test(m[1])?'python':/^j/i.test(m[1])?'javascript':'luau',code:m[2].trim()};
 if(/^(?:run|execute|test) (?:it|the code|that code|this code|the last code|this file|the attached file|the last snippet)[.!]?$/i.test(q))return {kind:'run'};
 if(/^(?:show|list|read|export|download) (?:my |your |saved )?(?:memory|memories|memory file)(?: as markdown)?[.!?]?$/i.test(q))return {kind:'memory',save:/^(export|download)/i.test(q)};
 if(/^(?:owner tools|developer tools|sandbox help|github help|project docs help|how (?:can|do) i add (?:tools|features) to (?:you|nexus))[.!?]?$/i.test(q))return {kind:'help'};
 if((m=/^(?:use|select|open) project:\s*(.+)$/i.exec(q)))return {kind:'project',name:m[1]};
 if(/^(?:leave|close) project[.!]?$/i.test(q))return {kind:'project',name:''};
 if((m=/^(?:add|save|index) (?:project )?(?:docs?|documentation|document)(?:\s*:\s*(.*))?$/i.exec(q)))return {kind:'docs',action:'index',key:m[1]?.trim()};
 if((m=/^(?:search|find|look up|query) (?:in )?(?:project )?(?:docs?|documentation)[: ]+(.+)$/i.exec(q)))return {kind:'docs',action:'search',key:m[1].trim()};
 if((m=/^(?:remove|forget) (?:project )?docs?\s*:\s*(.+)$/i.exec(q)))return {kind:'docs',action:'remove',key:m[1].trim()};
 if(/^(?:list|show) (?:project )?docs[.!]?$/i.test(q))return {kind:'docs',action:'list'};
 if(/^(?:docs catalog|documentation status|list (?:public|official|available) docs)[.!]?$/i.test(q))return {kind:'docs',action:'catalog'};
 if(/^(?:list |show )?(?:open )?(?:nexus |github |nexus repo: )issues[.!]?$/i.test(q))return {kind:'github',action:'issues'};
 if((m=/^(?:(?:show|open|read) )?(?:github |nexus repo: )issue #?(\d{1,8})$/i.exec(q)))return {kind:'github',action:'issue',number:Number(m[1])};
 if((m=/^(?:(?:draft|create|open|prepare) (?:a )?)?(?:github |nexus repo: )?(?:pr|pull request)(?: for)?\s*:\s*(.+)$/i.exec(q)))return {kind:'github',action:'review',path:m[1].trim()};
 return null;
}

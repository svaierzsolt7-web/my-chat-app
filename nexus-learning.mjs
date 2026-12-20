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
 if(/^(?:show |check )?(?:my |your )?(?:owner access|owner mode|owner permissions)(?: status)?$/.test(clean)||/^(?:am i the owner|do i have (?:full |unrestricted )?owner access)$/.test(clean))return {action:'access'};
 if(/^(?:(?:show|check) )?(?:your |ai |background )?(?:learning|training) status$|^are you (?:still )?learning$/.test(clean))return {action:'status'};
 if(/^(?:what (?:have you|did you) (?:learn|learned)(?: today)?|show (?:learned|software) updates)$/.test(clean))return {action:'updates'};
 if(/^(?:list|show)(?: my)? (?:lessons|training examples)$/.test(clean))return {action:'lessons'};
 if(/^(?:pause|resume) (?:background |ai )?learning$/.test(clean))return {action:clean.split(' ')[0]};
 if(/^(?:teach(?: nexus)?|learn|forget lesson)\s*:|^(?:learning help|how (?:do|can) i (?:teach|train) you)$/.test(clean))return {action:'help'};
 return null;
}

export function describeTraining(action,result,now=Date.now()){
 if(action==='access')return 'Owner account verified. The public Nexus content filter and daily quota are off for this account. Hosted models can still decline requests. To save your own answer directly, type Teach: question => answer.';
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
 summary.push('Nexus refreshes software versions and Blender command names, tracks model reliability and recalls exact answers you teach it. It does not retrain model weights. Use “What have you learned?” or “Learning help”.');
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
 ['Memory','Available','Saved notes and private lessons with recall controls'],
 ['Chat history','Available','Reopen, search and recall conversations'],
 ['Internet search','Limited','Public searches and permitted HTTPS pages'],
 ['Deep research','Limited','Compare evidence, surface conflicts and cite sources'],
 ['Code execution','Pending','Static checks only. No general runtime'],
 ['Software engineering','Limited','Drafts, corrections and read-only inspection of up to three public files'],
 ['Computer control','Limited','Paired Blender and local models only'],
 ['Browser automation','Pending','Page reading only'],
 ['Image understanding','Pending','No image input to the chat model'],
 ['Image creation and editing','Pending','No image model connected'],
 ['Voice','Limited','Dictate a draft or read a reply with supported local voices'],
 ['Documents','Limited','Text attachments, Markdown and code downloads'],
 ['Data analysis','Limited','CSV charts, summaries and JSON formatting'],
 ['Plugins and MCP','Pending','Built-in tools only'],
 ['Schedules','Limited','Learning checks every five minutes. No arbitrary jobs'],
 ['Background agents','Limited','Public versions, Blender operators and free model reliability'],
 ['Interactive interfaces','Limited','Charts, scene previews and review actions'],
 ['Recovery','Available','Retries, route changes and saved questions'],
 ['Permissions','Available','Verified account, separate owner and public rules, scene approval'],
 ['Projects','Limited','Project context, files and task records']
];
export const featureReport=()=>features.map(([name,state,description],i)=>(i+1)+'. '+name+' · '+state+' — '+description).join('\n');

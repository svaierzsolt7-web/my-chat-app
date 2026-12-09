/* Nexus Developer Studio. Submitted source is inert text, never executed or installed. */
'use strict';
const NX_DEV_PERMISSIONS={read_channel:'Read permitted channel messages',send_message:'Send messages to permitted channels',manage_messages:'Manage permitted messages',manage_roles:'Manage permitted roles',read_members:'Read permitted member information'};
const NX_DEV_TRIGGERS={keyword:'Message contains a keyword',command:'Exact text command',member_join:'Member joins (simulated)'};
const NX_DEV_STATUS={submitted:'Awaiting review',approved:'Design approved — not installed',declined:'Declined',withdrawn:'Withdrawn'};
function nxDevSelect(label,choices,value){
 const s=el('select');s.setAttribute('aria-label',label);
 for(const [k,v] of Object.entries(choices)){const o=el('option','',v);o.value=k;s.append(o);}
 s.value=value;return s;
}
function nxDevValidate(input){
 const title=String(input.title||'').trim(),summary=String(input.summary||'').trim();
 if(title.length<3||title.length>60||summary.length<10||summary.length>1000)throw Error('Enter a 3–60 character title and a 10–1,000 character summary.');
 const permissions=input.permissions;
 if(!Array.isArray(permissions)||permissions.length>5||new Set(permissions).size!==permissions.length||permissions.some(k=>!Object.hasOwn(NX_DEV_PERMISSIONS,k)))throw Error('Invalid requested permissions.');
 if(input.mode!=='visual'&&input.mode!=='code')throw Error('Choose a creation mode.');
 let source;
 if(input.mode==='visual'){
  const trigger=input.trigger,match=String(input.match||'').trim(),response=String(input.response||'').trim();
  if(!Object.hasOwn(NX_DEV_TRIGGERS,trigger)||match.length>100||response.length<1||response.length>1000||(trigger!=='member_join'&&!match))throw Error('Complete the visual trigger and response.');
  if(!permissions.includes('send_message')||(trigger!=='member_join'&&!permissions.includes('read_channel')))throw Error('Declare the message permissions used by this rule.');
  source=JSON.stringify({trigger,match:trigger==='member_join'?'':match,response});
 }else{
  source=String(input.code||'');
  if(!source.trim()||source.length>12000)throw Error('Enter up to 12,000 characters of source code.');
 }
 return {p_title:title,p_summary:summary,p_mode:input.mode,p_source:source,p_permissions:permissions};
}
function nxDevSimulate(rule,event,sample){
 if(!rule||!Object.hasOwn(NX_DEV_TRIGGERS,rule.trigger))throw Error('Unknown trigger.');
 const text=String(sample||''),match=String(rule.match||'').trim();
 const matched=rule.trigger==='member_join'?event==='member_join':event==='message'&&!!match&&(rule.trigger==='command'?text.trim()===match:text.toLowerCase().includes(match.toLowerCase()));
 return {matched,response:matched?String(rule.response||''):''};
}
function nxDevPanel(title){
 const ctx=nxHubPanel(title);if(!ctx)return null;
 ctx.root.classList.add('nx-dev');return ctx;
}
function nxDeveloperStudio(page='build',offset=0){
 const ctx=nxDevPanel('Nexus Developer Studio');if(!ctx)return;
 const {root,valid,uid}=ctx;
 const hero=el('section','nx-dev-hero');
 hero.append(el('small','muted','Developer Studio · preview release'),el('h3','','Build with Nexus'),el('p','','Create visual rules or submit source code for review. Approval is a design decision, not permission to run or distribute a bot.'));
 const nav=el('div','nx-dev-nav');
 const links=[['build','Create bot'],['mine','My submissions'],...(isPlatform()?[['review','Review queue']]:[])];
 for(const [key,label] of links){const b=btn(label,()=>{if(valid())nxDeveloperStudio(key,0)},'ghost');b.setAttribute('aria-pressed',String(page===key));nav.append(b);}
 root.append(hero,nav);
 if(page==='build')nxDevBuild(ctx);
 else if(page==='mine'||(page==='review'&&isPlatform()))guarded(()=>nxDevList(ctx,page,offset),dialogError);
 else root.append(el('p','muted','This page is unavailable.'));
}
function nxDevBuild(ctx){
 const {uid,root,valid}=ctx;
 const saved=nxReadLocal('developer-draft-v1',uid,{});
 const defaults=saved&&typeof saved==='object'?saved:{};
 const title=field(root,'Bot title',typeof defaults.title==='string'?defaults.title.slice(0,60):'',60);
 const summary=nxSafetyText(root,'Summary: what does this bot do?',1000);summary.value=typeof defaults.summary==='string'?defaults.summary.slice(0,1000):'';
 const mode=nxDevSelect('Creation mode',{visual:'Visual rule builder',code:'Source code editor'},defaults.mode==='code'?'code':'visual');root.append(mode);
 const visual=el('section','nx-dev-panel');visual.append(el('h3','','Visual rule'));
 const trigger=nxDevSelect('Trigger',NX_DEV_TRIGGERS,Object.hasOwn(NX_DEV_TRIGGERS,defaults.trigger)?defaults.trigger:'keyword');
 const match=field(visual,'Keyword or command',typeof defaults.match==='string'?defaults.match.slice(0,100):'',100);
 const response=nxSafetyText(visual,'Response message',1000);response.value=typeof defaults.response==='string'?defaults.response.slice(0,1000):'';
 visual.prepend(trigger);
 const simulation=el('section','nx-dev-test');simulation.append(el('strong','','Local simulation'),el('p','muted','Uses only the sample you enter. No messages are sent and no account or server data is read.'));
 const event=nxDevSelect('Sample event',{message:'Message',member_join:'Member joins'},'message');
 const sample=field(simulation,'Sample message','',500);
 const result=el('p','nx-dev-output');result.setAttribute('role','status');
 simulation.append(event);
 action(simulation,'Test visual rule',()=>{
  if(!valid())return;
  const t=trigger.value,m=match.value.trim(),r=response.value.trim();
  if(!r||(t!=='member_join'&&!m))throw Error('Complete the rule first.');
  const simulated=nxDevSimulate({trigger:t,match:m,response:r},event.value,sample.value);
  result.textContent=simulated.matched?'Would respond: '+simulated.response:'No response: trigger did not match.';
 });
 simulation.append(result);visual.append(simulation);nxDevBatchTest(visual,valid,()=>{const rule={trigger:trigger.value,match:match.value.trim(),response:response.value.trim()};if(!rule.response||(rule.trigger!=='member_join'&&!rule.match))throw Error('Complete the visual rule first.');return rule;});root.append(visual);
 const codePanel=el('section','nx-dev-panel');codePanel.append(el('h3','','Source code (review only)'),el('p','muted','Paste or write your implementation. Never include API keys, tokens, passwords, personal information or private messages. Code is stored as text and cannot run here.'));
 const code=nxSafetyText(codePanel,'Source code',12000);code.classList.add('nx-dev-code');code.rows=10;code.spellcheck=false;code.value=typeof defaults.code==='string'?defaults.code.slice(0,12000):'';
 root.append(codePanel);
 const permissionPanel=el('section','nx-dev-panel');permissionPanel.append(el('h3','','Requested permissions'),el('p','muted','These are declarations for the reviewer, not actual access grants.'));
 const selected=Array.isArray(defaults.permissions)?defaults.permissions:['read_channel','send_message'];
 const permissions=Object.entries(NX_DEV_PERMISSIONS).map(([k,label])=>({k,tick:check(permissionPanel,label,selected.includes(k))}));root.append(permissionPanel);
 const status=el('p','muted');status.setAttribute('role','status');root.append(status);
 const read=()=>({title:title.value,summary:summary.value,mode:mode.value,trigger:trigger.value,match:match.value,response:response.value,code:code.value,permissions:permissions.filter(p=>p.tick.checked).map(p=>p.k)});
 const sync=()=>{visual.hidden=mode.value!=='visual';codePanel.hidden=mode.value!=='code';match.disabled=trigger.value==='member_join';sample.disabled=event.value==='member_join';result.textContent='';};
 mode.onchange=trigger.onchange=event.onchange=sync;sync();
 action(root,'Save private draft on this device',()=>{if(!valid())return;nxWriteLocal('developer-draft-v1',uid,read());status.textContent='Draft saved in this browser only (not encrypted).';});
 action(root,'Clear saved draft',()=>{if(!valid()||!confirm('Remove this saved local draft?'))return;nxWriteLocal('developer-draft-v1',uid,{});nxDeveloperStudio();});
 const agree=check(root,'I have permission to submit this source and understand it will be reviewed by the Nexus owner.',false);
 action(root,'Submit for review',async()=>{
  if(!valid())return;if(!agree.checked)throw Error('Confirm your submission first.');
  const payload=nxDevValidate(read());
  if(!confirm('Send this immutable submission to the Nexus owner for review?'))return;
  const id=await rpc('nx_dev_submit',payload);
  if(!valid())return;
  try{nxWriteLocal('developer-draft-v1',uid,{});}catch{}
  notice('Submission recorded: '+id);nxDeveloperStudio('mine');
 });
 root.append(el('small','muted','Maximum five submissions per day. Changes require a new submission. No bot hosting, execution, installation, payments or marketplace listings are enabled.'));
}
async function nxDevList(ctx,page,offset){
 const {root,valid}=ctx,queue=page==='review';
 root.append(el('p','muted',queue?'Review submitted source and requested permissions. Approval does not activate a bot.':'Track your submitted bot designs and review decisions.'));
 const state=el('p','muted','Loading submissions…');state.setAttribute('role','status');root.append(state);
 const data=await rpc('nx_dev_list',{p_queue:queue,p_offset:offset});
 if(!valid())return;
 if(!data||!Array.isArray(data.items))throw Error('Unexpected submission response.');
 state.textContent=data.items.length?('Showing '+(offset+1)+'–'+(offset+data.items.length)+' submissions'):'No submissions here yet.';
 for(const item of data.items){
  const card=el('article','nx-hub-card nx-dev-panel');
  card.append(el('small','muted',NX_DEV_STATUS[item.status]||'Unknown status'),el('h3','',item.title),el('p','nx-hub-text',item.summary),el('small','muted',item.mode==='visual'?'Visual rule':'Source code'));
  if(queue)card.append(el('small','muted','Submitted by '+item.author_name));
  if(item.decision)card.append(el('p','nx-hub-text','Decision: '+item.decision));
  action(card,'Open submission',()=>{if(valid())return nxDevDetail(item.id,page,offset);});root.append(card);
 }
 const nav=el('div','nx-dev-nav');
 if(offset>0)nav.append(btn('Previous page',()=>{if(valid())nxDeveloperStudio(page,Math.max(0,offset-25));},'ghost'));
 if(data.items.length===25&&offset<5000)nav.append(btn('Next page',()=>{if(valid())nxDeveloperStudio(page,offset+25);},'ghost'));
 nav.append(btn('Refresh',()=>{if(valid())nxDeveloperStudio(page,offset);},'ghost'));root.append(nav);
}
async function nxDevDetail(id,page,offset){
 const ctx=nxDevPanel('Bot submission');if(!ctx)return;
 const {root,valid}=ctx;
 const data=await rpc('nx_dev_detail',{p_id:id});if(!valid())return;
 if(!data||data.id!==id)throw Error('Submission unavailable.');
 root.append(el('h3','',data.title),el('p','nx-hub-text',data.summary),el('p','muted',NX_DEV_STATUS[data.status]||'Unknown status'),el('small','muted','Reference: '+id));
 const section=el('section','nx-dev-panel');section.append(el('strong','','Requested permissions'));
 const permissions=Array.isArray(data.permissions)?data.permissions:[];
 if(!permissions.length)section.append(el('p','muted','None declared.'));
 for(const p of permissions)section.append(el('p','',NX_DEV_PERMISSIONS[p]||'Unknown permission'));root.append(section);
 const source=el('pre','nx-dev-code-view',String(data.source||''));source.setAttribute('aria-label','Submitted source, read-only');root.append(el('strong','','Submitted source (not executed)'),source);
 if(data.decision)root.append(el('p','nx-hub-text','Decision: '+data.decision));
 if(page==='review'&&isPlatform()&&data.status==='submitted'){
  const reason=nxSafetyText(root,'Decision reason',500);
  for(const [status,label] of [['approved','Approve design for future review'],['declined','Decline submission']])action(root,label,async()=>{
   if(!valid()||!isPlatform())return;if(reason.value.trim().length<3)throw Error('Enter a decision reason.');
   if(!confirm(label+'? This does not install, publish or run the bot.'))return;
   await rpc('nx_dev_decide',{p_id:id,p_status:status,p_reason:reason.value.trim()});if(valid())nxDeveloperStudio(page,offset);
  });
 }else if(page==='mine'&&data.status==='submitted')action(root,'Withdraw submission',async()=>{
  if(!valid()||!confirm('Withdraw this submission?'))return;await rpc('nx_dev_withdraw',{p_id:id});if(valid())nxDeveloperStudio(page,offset);
 });
 if(page==='mine'&&data.status==='approved'&&data.mode==='visual'){
  action(root,'Publish free visual template',async()=>{
   if(!valid()||!confirm('Share this approved rule, its title, summary, requested permissions and your display name with Nexus members? Never share private information.'))return;
   await rpc('nx_creator_publish',{p_id:id,p_publish:true});if(valid())nxCreatorMarket();
  });
 }
  action(root,'Back to submissions',()=>{if(valid())nxDeveloperStudio(page,offset);});
}

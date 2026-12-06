/* Platform safety tools: authority is always rechecked by the database. */
const NX_SAFETY_ACTIONS={rename:'Change platform display name',clear_avatar:'Remove avatar (including animated avatar)',clear_banner:'Remove uploaded banner',clear_bio:'Remove biography',clear_status:'Remove custom status',warning:'Issue warning',violation:'Record policy violation'};
const nxSafetyLabel=a=>NX_SAFETY_ACTIONS[a]||a;
function nxSafetyText(parent,label,max){const caption=el('label','',label),input=el('textarea');input.rows=4;input.maxLength=max;input.setAttribute('aria-label',label);parent.append(caption,input);return input;}
function nxSafetySelect(parent,label,choices){const caption=el('label','',label),s=el('select');s.setAttribute('aria-label',label);for(const [value,title] of choices){const o=el('option','',title);o.value=value;s.append(o);}parent.append(caption,s);return s;}
function nxOpenSafetyAccount(row){
 if(!isPlatform()||!row?.id||row.id===user.id)return;
 const d=modal('Trust & Safety · '+row.username);d.append(el('p','muted','Platform-wide profile enforcement. Every action requires a reason and creates a case visible to the affected account. No private conversations are accessed.'));
 const a=nxSafetySelect(d,'Moderation action',Object.entries(NX_SAFETY_ACTIONS)),value=field(d,'Replacement display name',row.username,32),reason=nxSafetyText(d,'Policy reason',300);
 const sync=()=>{value.disabled=a.value!=='rename';};a.onchange=sync;sync();
 action(d,'Apply moderation action',async()=>{
  if(reason.value.trim().length<3)throw Error('Enter the policy reason.');
  if(!confirm(nxSafetyLabel(a.value)+' for '+row.username+' across Nexus?'))return;
  const id=await rpc('nx_safety_enforce',{p_user:row.id,p_action:a.value,p_value:a.value==='rename'?value.value.trim():'',p_reason:reason.value.trim()});
  notice('Moderation action recorded.');await nxOpenSafetyStanding(row.id,true);
 });
 action(d,'View enforcement history',()=>nxOpenSafetyStanding(row.id,true));
 action(d,'Back to accounts',()=>openPlatformUsers(row.id));
}
async function nxOpenSafetyStanding(id=user?.id,staff=false){
 if(!user||!id||(staff&&!isPlatform()))return;
 const d=modal(staff?'Trust & Safety · Account history':'Account standing'),uid=user.id,scope=epoch;
 d.append(el('p','muted','Warnings educate users. Recorded violations and profile removals appear here. Existing platform bans are managed separately.'));
 const rows=await rpc('nx_safety_cases_list',{p_user:id});
 if(!d.isConnected||!$('dialog').open||uid!==user?.id||scope!==epoch)return;
 const warnings=rows.filter(x=>x.action==='warning').length,violations=rows.length-warnings;
 const summary=el('div','nx-mod-card');summary.append(el('strong','',violations+' recorded enforcement action'+(violations===1?'':'s')),el('small','muted',warnings+' warning'+(warnings===1?'':'s')+' · recent history, not an automated penalty score'));d.append(summary);
 for(const r of rows){const card=el('article','nx-mod-card');card.append(el('strong','',nxSafetyLabel(r.action)),el('p','',r.reason),el('small','muted',new Date(r.created_at).toLocaleString()+' · '+r.id));if(!staff)action(card,'Request review',()=>nxOpenSupportCreate('appeal',r.id));d.append(card);}
 if(!rows.length)d.append(el('p','muted','No recorded safety cases.'));
 action(d,staff?'Back to accounts':'My support tickets',staff?()=>openPlatformUsers(id):()=>nxOpenSupport(false));
}
function nxOpenSupportCreate(kind='support',caseId=null){
 if(!user)return;const d=modal(kind==='appeal'?'Request a safety review':'Contact Nexus support');
 const category=kind==='appeal'?null:nxSafetySelect(d,'Category',[['support','Account or technical support'],['safety','Safety concern']]);
 const subject=field(d,'Subject',kind==='appeal'?'Review of safety action':'',100),message=nxSafetyText(d,'Explain the issue. Do not include passwords or verification codes.',2000);
 action(d,'Submit ticket',async()=>{const id=await rpc('nx_support_create',{p_kind:category?category.value:kind,p_subject:subject.value.trim(),p_message:message.value.trim(),p_case:caseId});notice('Ticket submitted.');await nxOpenSupport(false);});
 action(d,'Cancel',()=>nxOpenSupport(false));
}
async function nxOpenSupport(staff=false){
 if(!user||(staff&&!isPlatform()))return;
 const d=modal(staff?'Trust & Safety · Support queue':'Help & support'),uid=user.id,scope=epoch;
 d.append(el('p','muted',staff?'Review submitted support requests and safety appeals. Only submitted ticket content is visible here.':'Submit a request and view the response here. Do not send passwords or authentication codes.'));
 if(!staff)action(d,'Create support ticket',()=>nxOpenSupportCreate());
 const rows=await rpc('nx_support_list',{p_staff:staff});if(!d.isConnected||!$('dialog').open||uid!==user?.id||scope!==epoch)return;
 const filter=nxSafetySelect(d,'Ticket status',[['all','All tickets'],['open','Open'],['closed','Closed']]),list=el('div');d.append(list);
 function render(){list.replaceChildren();const filtered=rows.filter(r=>filter.value==='all'||filter.value===r.state).sort((a,b)=>Number(b.state==='open')-Number(a.state==='open'));for(const r of filtered){const card=el('article','nx-mod-card');card.append(el('strong','',r.subject),el('small','muted',r.kind+' · '+r.state+' · '+new Date(r.created_at).toLocaleString()),el('p','',r.message));if(r.case_id)card.append(el('small','muted','Safety case: '+r.case_id));if(staff)card.append(el('small','muted','Account: '+r.user_id));if(r.response)card.append(el('strong','','Staff response'),el('p','',r.response));if(staff&&r.state==='open'){const reply=nxSafetyText(card,'Staff response',2000);action(card,'Respond and close',async()=>{if(!confirm('Send this response and close the ticket?'))return;await rpc('nx_support_resolve',{p_ticket:r.id,p_response:reply.value.trim()});await nxOpenSupport(true);});if(r.case_id)action(card,'Review account cases',()=>nxOpenSafetyStanding(r.user_id,true));}list.append(card);}if(!filtered.length)list.append(el('p','muted','No matching tickets.'));}
 filter.onchange=render;render();
}
async function nxOpenPlatformAudit(offset=0){
 if(!isPlatform())return;const d=modal('Trust & Safety · Platform audit');d.append(el('p','muted','Recorded platform and server actions. Audit history is read-only in this dashboard.'));
 const rows=await rpc('nx_safety_audit_list',{p_offset:offset});if(!d.isConnected||!$('dialog').open||!isPlatform())return;
 for(const r of rows){const card=el('article','nx-mod-card');card.append(el('strong','',r.action),el('small','muted',new Date(r.created_at).toLocaleString()),el('small','muted','Actor: '+r.actor+' · Target: '+(r.target||'—')));d.append(card);}
 if(!rows.length)d.append(el('p','muted','No audit entries.'));
 if(offset>0)action(d,'Previous page',()=>nxOpenPlatformAudit(Math.max(0,offset-40)));
 if(rows.length===40)action(d,'Next page',()=>nxOpenPlatformAudit(offset+40));
}

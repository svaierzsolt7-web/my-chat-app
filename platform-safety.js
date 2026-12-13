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

const nxCanRevokeCase=r=>!!r&&!r.revoked_at&&!['case_revoked','appeal_upheld','platform_restore','server_unban','server_timeout_end','support_reply','ticket_received','report_reviewed','server_removed'].includes(r.action);
function nxSafetyCaseCard(r,staff,back){
 const card=el('article','nx-mod-card nx-safety-case-card');
 const heading=el('div','nx-safety-case-heading');heading.append(el('strong','',typeof nxNoticeInfo==='function'?nxNoticeInfo(r)[0]:nxSafetyLabel(r.action)),el('span','nx-case-status '+(r.revoked_at?'nx-case-revoked':nxCanRevokeCase(r)?'nx-case-recorded':'nx-case-information'),r.revoked_at?'Revoked':nxCanRevokeCase(r)?'Recorded':'Decision notice'));
 card.append(heading);if(r.username)card.append(el('small','muted',r.username));card.append(el('p','',r.reason),el('small','muted',new Date(r.created_at).toLocaleString()+' · '+r.id));
 if(r.revoked_at)card.append(el('p','nx-case-reversal','Revoked '+new Date(r.revoked_at).toLocaleString()+' — '+(r.revocation_reason||'Case reviewed')));
 if(r.details?.outcome)card.append(el('p','muted',r.details.outcome));
 if(staff&&nxCanRevokeCase(r))action(card,'Revoke action',()=>nxOpenCaseReversal(r,back));
 if(!staff&&nxCanRevokeCase(r))action(card,'Request review',()=>nxOpenSupportCreate('appeal',r.id));
 return card;
}
function nxOpenCaseReversal(r,back){
 if(!isPlatform()||!nxCanRevokeCase(r))return;const d=modal('Revoke moderation action');
 d.append(el('h3','',nxNoticeInfo(r)[0]),el('p','',r.reason),el('small','muted','Case: '+r.id),el('p','muted','The original case will be marked revoked. Matching restrictions are removed where possible. Removed profile images and text are not backed up, and newer actions will not be overwritten. The user receives a decision notice.'));
 const reason=nxSafetyText(d,'Reason for revocation',300);
 action(d,'Confirm revocation',async()=>{if(reason.value.trim().length<3)throw Error('Enter the reason for revoking this action.');if(!confirm('Revoke this moderation case?'))return;
 const result=await rpc('nx_safety_revoke',{p_case:r.id,p_reason:reason.value.trim()});
 const resultPanel=modal('Action revoked');resultPanel.append(el('h3','','Decision recorded'),el('p','',result.outcome),el('p','muted','The user has been issued a revocation notice.'));action(resultPanel,'Return to cases',back);
 });action(d,'Cancel',back);
}
async function nxOpenSafetyQueue(offset=0,filter='recorded'){
 if(!isPlatform())return;const d=modal('Trust & Safety · Case review'),uid=user.id,token=epoch;
 d.append(el('p','muted','Review enforcement across Nexus. Revoked cases remain available for accountability.'));
 const status=nxSafetySelect(d,'Case status',[['recorded','Recorded / not revoked'],['revoked','Revoked'],['all','All cases']]);status.value=filter;status.onchange=()=>guarded(()=>nxOpenSafetyQueue(0,status.value),dialogError);
 const rows=await rpc('nx_safety_case_queue',{p_offset:offset,p_revoked:filter==='all'?null:filter==='revoked'});
 if(uid!==user?.id||token!==epoch||!$('dialog').open||!d.contains(status))return;
 for(const r of rows){const card=nxSafetyCaseCard(r,true,()=>nxOpenSafetyQueue(offset,filter));if(r.subject_id)action(card,'Account history',()=>nxOpenSafetyStanding(r.subject_id,true));d.append(card);}
 if(!rows.length)d.append(el('p','muted','No matching cases.'));
 if(offset>0)action(d,'Previous page',()=>nxOpenSafetyQueue(Math.max(0,offset-40),filter));if(rows.length===40)action(d,'Next page',()=>nxOpenSafetyQueue(offset+40,filter));
}
function nxOpenSafetyCenter(){
 if(!user)return;const d=modal('Nexus Safety Center');
 d.append(nxNoticeArt('restore'),el('h2','','Your safety and privacy'),el('p','muted','Find account standing, reporting, privacy controls and support in one place.'));
 for(const [label,description,fn] of [['Account standing','View enforcement history and review individual actions.',()=>nxOpenSafetyStanding()],['Safety notices','Read decisions, reasons and case references.',nxOpenNoticeHistory],['Help & support','Submit a safety concern or ask for help.',()=>nxOpenSupport(false)],['Contact privacy','Manage contact requests and blocked accounts.',nxContactSettings],['Account security','Manage password and sessions.',nxAccountSecurity],['Community safety rules','Read the basic expectations for Nexus communities.',()=>{nxNoticeGuidelines(()=>{nxNoticeDialog.close();nxOpenSafetyCenter();});if(!nxNoticeDialog.open)nxNoticeDialog.showModal();}]]){
 const card=el('div','nx-mod-card');card.append(el('strong','',label),el('p','muted',description));action(card,'Open '+label,fn);d.append(card);}
}

async function nxOpenSafetyStanding(id=user?.id,staff=false){
 if(!user||!id||(staff&&!isPlatform()))return;
 const d=modal(staff?'Trust & Safety · Account history':'Account standing'),uid=user.id,scope=epoch;
 d.append(el('p','muted','Review individual enforcement decisions. Revoked cases remain visible but are excluded from recorded-action totals. Expired restrictions may still be shown in history.'));
 const rows=await rpc('nx_safety_cases_list',{p_user:id});
 if(!d.isConnected||!$('dialog').open||uid!==user?.id||scope!==epoch)return;
 const current=rows.filter(nxCanRevokeCase),warnings=current.filter(x=>x.action==='warning').length,violations=current.length-warnings,revoked=rows.filter(x=>x.revoked_at).length;
 const summary=el('div','nx-mod-card');summary.append(el('strong','',violations+' non-revoked enforcement action'+(violations===1?'':'s')),el('small','muted',warnings+' warning(s) · '+revoked+' revoked · recent history, not an automatic penalty score'));d.append(summary);
 for(const r of rows)d.append(nxSafetyCaseCard(r,staff,()=>nxOpenSafetyStanding(id,staff)));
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
function nxOpenSupportFollowup(r,restricted=false){
 const d=restricted?nxNoticeHost():modal('Follow up on support request');if(restricted){d.replaceChildren();const h=el('h2','','Continue your support request');h.id='nxSafetyNoticeTitle';d.append(h);}
 d.append(el('p','muted','Original ticket: '+r.subject),el('small','muted',r.id));const message=nxSafetyText(d,'What else do you need help with?',2000);
 const submit=async()=>{await rpc('nx_support_followup',{p_ticket:r.id,p_message:message.value.trim()});if(restricted)await nxRestrictedSupport(null);else{notice('Follow-up submitted.');await nxOpenSupport(false);}};
 const back=()=>restricted?nxRestrictedSupport(null):nxOpenSupport(false);
 if(restricted){const f=el('div','nx-notice-footer');f.append(el('p','nx-notice-error'));d.append(f);nxNoticeButton(f,'Submit follow-up',submit,true);nxNoticeButton(f,'Cancel',back);}
 else{action(d,'Submit follow-up',submit);action(d,'Cancel',back);}
}
function nxSupportTicketCard(r,staff=false,restricted=false){
 const card=el('article',restricted?'nx-notice-detail':'nx-mod-card');
 card.append(el('strong','',r.subject),el('small','muted',r.kind+' · '+r.state+' · '+new Date(r.created_at).toLocaleString()),el('p','',r.message));
 if(r.case_id)card.append(el('small','muted','Safety case: '+r.case_id));
 if(r.parent_ticket_id)card.append(el('small','muted','Follow-up to: '+r.parent_ticket_id));
 if(staff)card.append(el('small','muted','Account: '+r.user_id));
 if(r.response)card.append(el('strong','','Staff response'),el('p','',r.response));
 if(!staff&&r.state==='closed'){
  if(restricted)nxNoticeButton(card,'Continue conversation',()=>nxOpenSupportFollowup(r,true));
  else action(card,'Continue conversation',()=>nxOpenSupportFollowup(r));
 }
 if(staff&&r.state==='open'&&(isPlatform()||r.user_id!==user.id)){
  const reply=nxSafetyText(card,'Staff response',2000);
  if(r.kind==='appeal'&&r.case_id){
   reply.maxLength=300;
   for(const [label,overturn] of [['Approve appeal & revoke action',true],['Deny appeal & uphold action',false]])action(card,label,async()=>{
    if(!confirm(label+'?'))return;
    const result=await rpc('nx_safety_review_appeal',{p_ticket:r.id,p_overturn:overturn,p_reason:reply.value.trim()});
    notice(result.outcome);await nxOpenSupport(true);
   });
   action(card,'Review account cases',()=>nxOpenSafetyStanding(r.user_id,true));
  }else action(card,'Respond and close',async()=>{
   if(!confirm('Send this response and close the ticket?'))return;
   await rpc('nx_support_resolve',{p_ticket:r.id,p_response:reply.value.trim()});await nxOpenSupport(true);
  });
 }
 return card;
}
async function nxOpenSupport(staff=false,ticketId=null){
 if(!user)return;
 if(staff&&!isPlatform()){const uid=user.id,access=await rpc('nx_staff_access',{});if(uid!==user?.id||!access.support)throw Error('Support access unavailable');}
 const d=modal(staff?'Trust & Safety · Support queue':ticketId?'Support ticket':'Help & support'),uid=user.id,scope=epoch;
 const intro=el('p','muted',staff?'Review submitted support requests and safety appeals. Only submitted ticket content is visible here.':'Submit a request and view the response here. Do not send passwords or authentication codes.');
 const isCurrent=()=>d.contains(intro)&&$('dialog').open&&uid===user?.id&&scope===epoch;
 d.append(intro);
 const addSupportActions=async()=>{
  action(d,'Create support ticket',()=>nxOpenSupportCreate());
  try{const access=await rpc('nx_staff_access',{});if(access.support&&isCurrent())action(d,'Open staff support desk',()=>nxOpenSupport(true));}catch(_){}
 };
 if(!staff&&!ticketId)await addSupportActions();
 if(!isCurrent())return;
 const rows=await rpc('nx_support_list',{p_staff:staff});if(!isCurrent())return;
 if(ticketId&&!staff){
  const ticket=rows.find(row=>row.id===ticketId);
  if(ticket){d.append(nxSupportTicketCard(ticket));action(d,'All support tickets',()=>nxOpenSupport());return;}
  $('dialogTitle').textContent='Help & support';
  d.append(el('p','muted','This ticket is unavailable in your recent requests.'));
  await addSupportActions();
 }
 if(!isCurrent())return;
 const filter=nxSafetySelect(d,'Ticket status',[['all','All tickets'],['open','Open'],['closed','Closed']]),search=field(d,'Search tickets','',100),list=el('div');d.append(list);if(staff)filter.value='open';
 function render(){
  list.replaceChildren();
  const query=search.value.trim().toLowerCase();
  const filtered=rows.filter(r=>(filter.value==='all'||filter.value===r.state)&&[r.subject,r.id,r.kind].join(' ').toLowerCase().includes(query)).sort((a,b)=>Number(b.state==='open')-Number(a.state==='open'));
  for(const r of filtered)list.append(nxSupportTicketCard(r,staff));
  if(!filtered.length)list.append(el('p','muted','No matching tickets.'));
 }
 filter.onchange=render;search.oninput=render;render();
}
async function nxOpenPlatformAudit(offset=0){
 if(!isPlatform())return;const d=modal('Trust & Safety · Platform audit');d.append(el('p','muted','Recorded platform and server actions. Audit history is read-only in this dashboard.'));
 const rows=await rpc('nx_safety_audit_list',{p_offset:offset});if(!d.isConnected||!$('dialog').open||!isPlatform())return;
 for(const r of rows){const card=el('article','nx-mod-card');card.append(el('strong','',r.action),el('small','muted',new Date(r.created_at).toLocaleString()),el('small','muted','Actor: '+r.actor+' · Target: '+(r.target||'—')));d.append(card);}
 if(!rows.length)d.append(el('p','muted','No audit entries.'));
 if(offset>0)action(d,'Previous page',()=>nxOpenPlatformAudit(Math.max(0,offset-40)));
 if(rows.length===40)action(d,'Next page',()=>nxOpenPlatformAudit(offset+40));
}

async function nxOpenStaffManagement(){
 if(!isPlatform())return;const uid=user.id,d=modal('Platform staff'),heading=el('h2','','Support team');d.append(heading,el('p','muted','Support agents can read ordinary platform support tickets and respond to other users. They cannot read safety appeals, grant roles, ban users or access private conversations. CEO-only permissions remain unchanged.'));
 const rows=await rpc('nx_staff_list',{});if(user?.id!==uid||!d.contains(heading)||!$('dialog').open)return;
 action(d,'Find an account to appoint',()=>openPlatformUsers());
 for(const r of rows){const card=el('article','nx-mod-card');card.append(el('strong','',r.username),el('small','muted','Support agent · '+r.id));action(card,'Manage access',()=>nxOpenStaffGrant(r,true));d.append(card);}if(!rows.length)d.append(el('p','muted','No delegated support agents.'));
}
function nxOpenStaffGrant(row,current=false){
 if(!isPlatform()||row.id===user.id)return;const d=modal('Support staff · '+row.username);
 d.append(el('p','muted','Grant or revoke access to ordinary support tickets only. Existing cosmetic badges do not grant permissions.'));
 const choice=nxSafetySelect(d,'Access',[['grant','Grant support access'],['revoke','Revoke support access']]);choice.value=current?'revoke':'grant';
 const reason=nxSafetyText(d,'Reason',300);
 action(d,'Apply staff access',async()=>{if(!confirm('Change support access for '+row.username+'?'))return;await rpc('nx_staff_set',{p_user:row.id,p_enabled:choice.value==='grant',p_reason:reason.value.trim()});notice('Staff access updated.');await nxOpenStaffManagement();});
 action(d,'Cancel',nxOpenStaffManagement);
}
async function nxOpenServerSafety(id=server){
 if(view!=='server'||server!==id||!manager())return;
 const d=modal('Server safety setup'),heading=el('h2','','Security actions');d.append(heading,el('p','muted','Pause new joins while investigating raids, set a minimum account age, and limit mention spam. Existing members and invite codes remain intact.'));
 const data=await rpc('nx_server_safety_get',{p_server:id});if(view!=='server'||server!==id||!d.contains(heading)||!$('dialog').open)return;
 const until=data.pause_until,paused=until==='infinity'||(until&&new Date(until)>new Date());d.append(el('p','muted',paused?'New joins paused '+(until==='infinity'?'indefinitely':'until '+new Date(until).toLocaleString()):'New joins are open.'));
 const pause=nxSafetySelect(d,'Pause new joins',[['-2','Keep current setting'],['0','Resume joins'],['15','15 minutes'],['60','1 hour'],['360','6 hours'],['1440','24 hours'],['-1','Indefinitely']]);
 const age=nxSafetySelect(d,'Minimum account age',[['0','No minimum'],['1','1 hour'],['24','24 hours'],['168','7 days']]);age.value=String(data.min_age_hours||0);
 const mentions=nxSafetySelect(d,'Distinct mentions per message',[['0','No limit'],['3','3 mentions'],['5','5 mentions'],['10','10 mentions'],['20','20 mentions']]);mentions.value=String(data.mention_limit||0);
 action(d,'Save security actions',async()=>{if(view!=='server'||server!==id||!manager())throw Error('Server access changed');await rpc('nx_server_safety_set',{p_server:id,p_pause_minutes:Number(pause.value),p_min_age:Number(age.value),p_mentions:Number(mentions.value)});notice('Server safety updated.');await nxOpenServerSafety(id);});
}

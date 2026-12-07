/* Moderation notices are private, durable safety cases. No client-side enforcement authority. */
const NX_NOTICE_META={
 server_removed:['Server removed by Nexus','A community you belonged to has been removed by Nexus Trust & Safety.','restriction','This notice does not record a violation against your personal account.'],
 support_reply:['You have a support response','Nexus Support has replied to your request.','restore','Read the response below. You can view the full ticket in Help & Support.'],
 ticket_received:['Support request received','Your request is now in the support queue.','profile','You will receive another official message when staff reply.'],
 report_reviewed:['Report reviewed','Your safety report has been reviewed.','restore','For privacy, we do not disclose another account’s enforcement details.'],
 case_revoked:['Moderation action revoked','Nexus Trust & Safety has overturned a previous decision.','restore','The original case no longer counts toward recorded enforcement totals. See the outcome for any changes to your account.'],
 appeal_upheld:['Appeal decision','Nexus Trust & Safety has reviewed your appeal and upheld the original action.','warning','The original action remains on your account history.'], 
 rename:['Display name changed','Your display name has been updated by Nexus Trust & Safety.','profile','Your account remains accessible.'],
 clear_avatar:['Avatar removed','Your profile picture and animated avatar have been removed.','profile','You may upload an appropriate replacement.'],
 clear_banner:['Banner removed','Your uploaded profile banner has been removed.','profile','You may choose an appropriate replacement.'],
 clear_bio:['Biography removed','Your profile biography has been cleared.','profile','You may add an appropriate biography.'],
 clear_status:['Custom status removed','Your custom status has been cleared.','profile','You may set an appropriate status.'],
 warning:['Official account warning','Nexus Trust & Safety has issued a warning.','warning','Your account is not restricted by this warning. Further violations may lead to action.'],
 violation:['Policy violation recorded','A violation has been recorded on your account.','warning','This action records a violation; further enforcement may follow.'],
 platform_ban:['Account suspended indefinitely','Your access to Nexus has been blocked.','restriction','No expiry is set. You can still request a review and contact support.'],
 platform_suspend:['Account temporarily suspended','Your access to Nexus has been restricted.','restriction','Access resumes when the suspension expires, unless another restriction applies.'],
 platform_restore:['Account access restored','Nexus Trust & Safety has restored your access.','restore','You can use Nexus again if no other restriction applies.'],
 server_rename:['Server nickname changed','Your nickname in a community has been updated.','profile','This does not change your platform display name.'],
 server_kick:['Removed from a server','You have been removed from a community.','restriction','This does not suspend your Nexus account.'],
 server_ban:['Banned from a server','You cannot access this community while its ban is active.','restriction','Other Nexus communities remain accessible.'],
 server_unban:['Server ban removed','Your server ban has been lifted.','restore','You may rejoin if eligible.'],
 server_timeout:['Server timeout applied','Your participation in a community has been temporarily restricted.','warning','This is a server-specific restriction.'],
 server_timeout_end:['Server timeout removed','Your community timeout has been lifted.','restore','Other restrictions may still apply.'],
 server_admin:['Server role updated','Your community role was changed to administrator.','profile','This affects that server only.'],
 server_member:['Server role updated','Your community role was changed to member.','profile','This affects that server only.']
};
let nxNoticeDialog=null,nxNoticeBusy=false,nxNoticeUid='',nxNoticeRows=[],nxNoticeShown='',nxRestrictedUid='',nxNoticeGeneration=0;
function nxNoticeInfo(r){if(r.revoked_at)return ['Action revoked','This original moderation action has been overturned.','restore','It no longer counts toward your recorded enforcement totals.'];return NX_NOTICE_META[r.action]||['Moderation notice','Nexus Trust & Safety has recorded an action.','warning','Review the details below.'];}
function nxNoticeArt(kind,action=''){
 const palettes={profile:['#5548b7','#b9abff'],warning:['#8b5728','#ffce80'],restriction:['#94374e','#ff9aa9'],restore:['#246e68','#92ebca']};
 const [base,light]=palettes[kind]||palettes.warning;
 const symbols={profile:'<rect x="117" y="48" width="126" height="83" rx="12" fill="#24213b" stroke="L" stroke-width="2"/><circle cx="149" cy="77" r="15" fill="L"/><path d="M132 112q17-26 34 0" fill="L"/><path d="M178 73h45m-45 13h32m-45 14h19" stroke="L" stroke-width="4" stroke-linecap="round"/><path d="m218 111 15-16 9 9-15 16-13 4z" fill="#fff"/>',warning:'<path d="M180 38 232 127H128Z" fill="#392a25" stroke="L" stroke-width="4" stroke-linejoin="round"/><path d="M180 67v28" stroke="L" stroke-width="8" stroke-linecap="round"/><circle cx="180" cy="111" r="5" fill="L"/>',restriction:'<path d="M180 34 227 51v35q0 34-47 53-47-19-47-53V51Z" fill="#332036" stroke="L" stroke-width="3"/><rect x="158" y="79" width="44" height="36" rx="7" fill="L"/><path d="M168 79V68a12 12 0 0 1 24 0v11" fill="none" stroke="L" stroke-width="5"/><circle cx="180" cy="94" r="4" fill="#332036"/><path d="M180 96v8" stroke="#332036" stroke-width="3"/>',restore:'<path d="M180 34 227 51v35q0 34-47 53-47-19-47-53V51Z" fill="#19332f" stroke="L" stroke-width="3"/><path d="m156 84 16 17 31-34" stroke="L" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'};
 const variant={rename:'Aa',clear_avatar:'AV',clear_banner:'BN',clear_bio:'BIO',clear_status:'ST',warning:'!',violation:'!!',platform_suspend:'TIME',platform_ban:'LOCK',platform_restore:'OK',server_timeout:'TIME',server_timeout_end:'OK',server_rename:'Aa',server_kick:'OUT',server_ban:'LOCK',server_unban:'OK',server_admin:'ROLE',server_member:'ROLE'}[action];
 const tag=variant?'<rect x="263" y="18" width="75" height="25" rx="12" fill="#141827" fill-opacity=".8"/><text x="300" y="35" text-anchor="middle" font-size="10" font-weight="700" font-family="system-ui,sans-serif" fill="'+light+'">'+variant+'</text>':'';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 165"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#181c2c"/><stop offset="1" stop-color="'+base+'"/></linearGradient><radialGradient id="g"><stop stop-color="'+light+'" stop-opacity=".35"/><stop offset="1" stop-color="'+light+'" stop-opacity="0"/></radialGradient></defs><rect width="360" height="165" rx="15" fill="url(#b)"/><circle cx="180" cy="83" r="95" fill="url(#g)"/><circle cx="180" cy="83" r="67" fill="none" stroke="'+light+'" stroke-opacity=".17" stroke-dasharray="5 9"/><path d="M32 43h46m-23-23v46M285 123h32m-16-16v32" stroke="'+light+'" stroke-opacity=".32" stroke-width="2"/>'+symbols[kind].replaceAll('"L"','"'+light+'"')+tag+'</svg>';
 const img=el('img','nx-notice-art');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);img.alt='';return img;
}
function nxNoticeReset(){nxNoticeGeneration++;nxNoticeBusy=false;nxNoticeUid='';nxNoticeRows=[];nxNoticeShown='';nxRestrictedUid='';if(nxNoticeDialog?.open)nxNoticeDialog.close();nxNoticeBadge();}
function nxNoticeBadge(){const badge=$('nxSafetyNoticeCount');if(!badge)return;const n=nxNoticeRows.filter(r=>!r.acknowledged_at&&!r.revoked_at).length;badge.hidden=!n;badge.textContent=n>99?'99+':String(n);badge.title=n+' unread official messages';const official=$('nxOfficialMessageCount');if(official){official.hidden=!n;official.textContent=n>99?'99+':String(n);}}
function nxNoticeHost(){
 if(nxNoticeDialog)return nxNoticeDialog;
 const d=el('dialog','nx-notice-dialog');d.id='nxSafetyNoticeDialog';d.setAttribute('aria-labelledby','nxSafetyNoticeTitle');d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);nxNoticeDialog=d;return d;
}
function nxNoticeSection(parent,label,value){if(value===null||value===undefined||value==='')return;const b=el('section','nx-notice-detail');b.append(el('small','',label),el('p','',String(value)));parent.append(b);}
function nxNoticeDetails(d,r){
 const [title,summary,kind,impact]=nxNoticeInfo(r);d.dataset.kind=kind;const h=el('h2','',title);h.id='nxSafetyNoticeTitle';
 d.append(nxNoticeArt(kind,r.action),el('div','nx-notice-kicker',r.action==='support_reply'||r.action==='ticket_received'?'NEXUS · SUPPORT':'NEXUS · TRUST & SAFETY'),h,el('p','nx-notice-summary',summary));
 nxNoticeSection(d,'Reason for this action',r.reason);
 nxNoticeSection(d,'What this means',impact);if(r.revoked_at){nxNoticeSection(d,'Revoked on',new Date(r.revoked_at).toLocaleString());nxNoticeSection(d,'Reason for revocation',r.revocation_reason);}
 const a=r.details||{};nxNoticeSection(d,'Ticket subject',a.ticket_subject);nxNoticeSection(d,'Support response',a.response);nxNoticeSection(d,'Ticket reference',a.ticket_id);nxNoticeSection(d,'Report reference',a.report_id);nxNoticeSection(d,'Review outcome',a.outcome);nxNoticeSection(d,'Original case reference',a.original_case);if(a.old_name!==undefined)nxNoticeSection(d,'Previous display name',a.old_name);if(a.new_name!==undefined)nxNoticeSection(d,'New name',a.new_name||'Default name restored');
 nxNoticeSection(d,'Community',a.server_name);if(a.until_at)nxNoticeSection(d,'Restriction ends',new Date(a.until_at).toLocaleString());
 nxNoticeSection(d,'Issued',new Date(r.created_at).toLocaleString());nxNoticeSection(d,'Issued by',r.action==='support_reply'||r.action==='ticket_received'?'Nexus Support':'Nexus Trust & Safety');nxNoticeSection(d,'Case reference',r.id);
}
function nxNoticeButton(parent,label,fn,primary=false){const b=btn(label,async()=>{b.disabled=true;try{await fn();}catch(e){const err=parent.querySelector('.nx-notice-error');if(err)err.textContent=e?.message||String(e);else notice(e);}finally{b.disabled=false;}},primary?'primary':'ghost');parent.append(b);return b;}
function nxNoticeGuidelines(returnTo){
 const d=nxNoticeHost();d.replaceChildren();d.dataset.kind='profile';const h=el('h2','','Nexus community safety');h.id='nxSafetyNoticeTitle';d.append(nxNoticeArt('profile'),h,el('p','nx-notice-summary','Core community safety expectations. A moderation notice explains the specific reason for an action.'));
 for(const [title,detail] of [['Respect other members','Do not harass, threaten, impersonate or target people with hateful abuse.'],['Keep profiles appropriate','Avoid abusive display names, inappropriate imagery, and offensive biographies or statuses.'],['Protect privacy and security','Do not share private information without permission, send scams or malicious links, or evade restrictions.'],['Use reports responsibly','Report genuine safety concerns. If you believe an action was incorrect, request a review through support.']])nxNoticeSection(d,title,detail);
 const f=el('div','nx-notice-footer');f.append(el('p','nx-notice-error'));d.append(f);nxNoticeButton(f,'Return to notice',returnTo,true);
}

function nxNoticeShow(r,history=false){
 const uid=nxNoticeUid||nxRestrictedUid;if(!uid||uid!==(user?.id||nxRestrictedUid))return;
 const d=nxNoticeHost();d.replaceChildren();nxNoticeShown=r.id;nxNoticeDetails(d,r);
 const footer=el('div','nx-notice-footer');footer.append(el('p','nx-notice-error'));d.append(footer);
 const ack=async()=>{if(!r.acknowledged_at){await rpc('nx_notice_ack',{p_case:r.id});r.acknowledged_at=new Date().toISOString();nxNoticeBadge();}};
 nxNoticeButton(footer,'Community safety rules',()=>nxNoticeGuidelines(()=>nxNoticeShow(r,history)));
 const ticketId=r.details?.ticket_id;
 if(ticketId)nxNoticeButton(footer,'View support ticket',async()=>{
  await ack();
  if(uid!==(user?.id||nxRestrictedUid)||nxNoticeShown!==r.id)return;
  if(nxRestrictedUid){await nxRestrictedSupport(null,ticketId);return;}
  d.close();nxNoticeShown='';await guarded(()=>nxOpenSupport(false,ticketId),dialogError);
 });
 if(nxCanRevokeCase(r))nxNoticeButton(footer,'Request a review',async()=>{await ack();if(nxRestrictedUid){nxRestrictedSupport(r.id);return;}d.close();nxNoticeShown='';nxOpenSupportCreate('appeal',r.id);});
 nxNoticeButton(footer,history?'Back to notices':'Acknowledge',async()=>{await ack();d.close();nxNoticeShown='';if(nxRestrictedUid){nxRestrictedHome();return;}if(history){nxOpenNoticeHistory();return;}nxNoticePresent();},true);
 if(!d.open)d.showModal();
}
function nxNoticePresent(){if(nxNoticeDialog?.open||document.hidden||!user||nxRestrictedUid||$('nxReleaseDialog')?.open)return;const next=nxNoticeRows.filter(r=>!r.acknowledged_at&&!r.revoked_at&&r.action!=='ticket_received'&&r.action!=='report_reviewed').sort((a,b)=>new Date(a.created_at)-new Date(b.created_at))[0];if(next)nxNoticeShow(next);}
async function nxNoticePoll(){
 const uid=user?.id||nxRestrictedUid;if(!uid||!db||document.hidden||nxNoticeBusy)return;
 nxNoticeBusy=true;const generation=nxNoticeGeneration;
 try{
  const [recent,unread]=await Promise.all([rpc('nx_notice_list',{p_unread:false}),rpc('nx_notice_list',{p_unread:true})]);const rows=[...new Map([...recent,...unread].map(r=>[r.id,r])).values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));if(generation!==nxNoticeGeneration||uid!==(user?.id||nxRestrictedUid))return;
  const known=new Set(nxNoticeRows.map(r=>r.id));const newProfile=rows.some(r=>!known.has(r.id)&&!r.acknowledged_at&&['rename','clear_avatar','clear_banner','clear_bio','clear_status','case_revoked'].includes(r.action));
  nxNoticeUid=uid;nxNoticeRows=rows;nxNoticeBadge();
  if(user&&!nxRestrictedUid&&rows.some(r=>!known.has(r.id)&&!r.acknowledged_at)&&!nxNoticeDialog?.open)notice('New Trust & Safety notice');
  if(newProfile&&user&&!nxRestrictedUid){try{const p=await unwrap(db.from('profiles').select(PROFILE_FIELDS).eq('id',uid).single());if(generation===nxNoticeGeneration&&user?.id===uid){me=p;updateIdentity();if(typeof nxWearCache!=='undefined')nxWearCache.delete(uid);}}catch(_){}}
  if(nxRestrictedUid){const status=await rpc('nx_account_status',{});if(generation!==nxNoticeGeneration||nxRestrictedUid!==uid)return;if(!status.banned){const s=await unwrap(db.auth.getSession());await start(s.session);return;}if(!nxNoticeDialog?.open)nxRestrictedHome(status);else if(!nxNoticeShown&&nxNoticeDialog.querySelector('.nx-notice-kicker')&&rows.some(r=>!known.has(r.id)&&!r.acknowledged_at&&r.action==='support_reply'))nxRestrictedHome(status);return;}
  nxNoticePresent();
 }catch(_){}finally{if(generation===nxNoticeGeneration)nxNoticeBusy=false;}
}
async function nxOpenNoticeHistory(){
 if(!user)return;const uid=user.id,token=epoch,d=modal('Official messages');
 const header=el('section','nx-official-header'),icon=el('span','nx-official-mark','N');header.append(icon,el('div','nx-official-heading'));header.lastChild.append(el('h2','','Nexus official messages'),el('p','muted','Private messages from Nexus Support and Trust & Safety.'));d.append(header);
 const [recent,unread,counts]=await Promise.all([rpc('nx_notice_list',{p_unread:false}),rpc('nx_notice_list',{p_unread:true}),rpc('nx_official_counts',{})]);
 if(user?.id!==uid||token!==epoch||!d.contains(header)||!$('dialog').open)return;
 nxNoticeUid=uid;nxNoticeRows=[...new Map([...recent,...unread].map(r=>[r.id,r])).values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));nxNoticeBadge();
 const stats=el('div','nx-official-stats');stats.append(el('span','',counts.unread+' unread'),el('span','',counts.open_tickets+' open support requests'));d.append(stats);
 action(d,'Open help & support',()=>nxOpenSupport(false));
 const nav=el('div','nx-official-tabs'),results=el('div','nx-official-list'),search=field(d,'Search messages','',100);let current='all';
 const types=[['all','All'],['unread','Unread'],['support','Support'],['safety','Safety']];
 function render(){
  if(!d.contains(results))return;results.replaceChildren();const q=search.value.trim().toLowerCase();
  const rows=nxNoticeRows.filter(r=>{
   const support=['ticket_received','support_reply'].includes(r.action);
   return (current==='all'||(current==='unread'&&!r.acknowledged_at&&!r.revoked_at)||(current==='support'&&support)||(current==='safety'&&!support))&&[nxNoticeInfo(r)[0],r.reason,r.id,r.details?.ticket_subject].join(' ').toLowerCase().includes(q);
  });
  for(const r of rows){const isUnread=!r.acknowledged_at&&!r.revoked_at,[title,summary,kind]=nxNoticeInfo(r);const card=el('article','nx-official-card'+(isUnread?' is-unread':''));
   const top=el('div','nx-official-card-top'),identity=el('span','nx-official-source',['ticket_received','support_reply'].includes(r.action)?'Nexus Support':'Trust & Safety');top.append(identity,el('small','muted',new Date(r.created_at).toLocaleString()));card.append(top);
   const heading=el('h3','',title);card.append(heading,el('p','muted',r.details?.ticket_subject||r.reason));
   const meta=el('div','nx-official-card-bottom');meta.append(el('span','nx-case-status',r.revoked_at?'Revoked':isUnread?'Unread':'Read'));const button=btn('View message',()=>nxNoticeShow(r,true),'ghost');meta.append(button);card.append(meta);results.append(card);
  }if(!rows.length)results.append(el('p','muted nx-official-empty','No matching messages.'));
 }
 for(const [key,label] of types){const b=btn(label,()=>{current=key;for(const node of nav.children)node.classList.toggle('active',node.dataset.filter===key);render();},'ghost');b.dataset.filter=key;b.classList.toggle('active',key===current);nav.append(b);}
 d.append(nav,results);search.oninput=render;render();
}
function nxRestrictedHome(status){
 if(!nxRestrictedUid)return;const d=nxNoticeHost();d.replaceChildren();d.dataset.kind='restriction';nxNoticeShown='';
 const r=nxNoticeRows.find(r=>!r.revoked_at&&['platform_ban','platform_suspend'].includes(r.action)&&(!r.details?.until_at||new Date(r.details.until_at)>new Date())&&(!status?.reason||r.reason===status.reason));
 if(r)nxNoticeDetails(d,r);else{const h=el('h2','','Account access restricted');h.id='nxSafetyNoticeTitle';d.append(nxNoticeArt('restriction'),el('div','nx-notice-kicker','NEXUS · TRUST & SAFETY'),h);nxNoticeSection(d,'Reason',status?.reason||'Platform moderation');if(status?.until_at)nxNoticeSection(d,'Restriction ends',new Date(status.until_at).toLocaleString());}
 const f=el('div','nx-notice-footer');f.append(el('p','nx-notice-error'));d.append(f);
 if(r&&!r.acknowledged_at)nxNoticeButton(f,'Acknowledge notice',async()=>{await rpc('nx_notice_ack',{p_case:r.id});r.acknowledged_at=new Date().toISOString();nxRestrictedHome(status);},true);
 nxNoticeButton(f,'Community safety rules',()=>nxNoticeGuidelines(()=>nxRestrictedHome(status)));
 const other=nxNoticeRows.filter(x=>!x.revoked_at&&!x.acknowledged_at&&x.id!==r?.id);if(other.length)nxNoticeButton(f,'Read other safety notices ('+other.length+')',()=>nxNoticeShow(other[0]));
 nxNoticeButton(f,'Request a review / contact support',()=>nxRestrictedSupport(r?.id||null),true);
 nxNoticeButton(f,'Check account access',nxNoticePoll);
 nxNoticeButton(f,'Sign out',async()=>{await unwrap(db.auth.signOut({scope:'local'}));await start(null);});
 if(!d.open)d.showModal();
}
async function nxRestrictedSupport(caseId=null,ticketId=null){
 if(!nxRestrictedUid)return;const uid=nxRestrictedUid,d=nxNoticeHost();d.replaceChildren();d.dataset.kind='profile';
 const h=el('h2','','Help & support');h.id='nxSafetyNoticeTitle';d.append(h,el('p','nx-notice-summary','Your account stays restricted while you submit or view a request.'));
 const f=el('div','nx-notice-footer'),error=el('p','nx-notice-error');
 f.append(error);d.append(f);
 const back=nxNoticeButton(f,'Back to account notice',()=>nxRestrictedHome());
 let rows;
 if(ticketId){
  try{rows=await rpc('nx_support_list',{p_staff:false});}catch(e){error.textContent=e?.message||String(e);return;}
  if(uid!==nxRestrictedUid||!d.contains(h))return;
  const ticket=rows.find(row=>row.id===ticketId);
  if(ticket){
   h.textContent='Support ticket';d.insertBefore(nxSupportTicketCard(ticket,false,true),f);
   nxNoticeButton(f,'All support tickets',()=>nxRestrictedSupport());return;
  }
  d.insertBefore(el('p','nx-notice-summary','This ticket is unavailable in your recent requests.'),f);
 }
 const subject=field(d,'Subject',caseId?'Review of account restriction':'',100),msg=nxSafetyText(d,'Explain why you are contacting support',2000);
 d.append(f);
 const submit=nxNoticeButton(f,'Submit '+(caseId?'appeal':'ticket'),async()=>{await rpc('nx_support_create',{p_kind:caseId?'appeal':'support',p_subject:subject.value.trim(),p_message:msg.value.trim(),p_case:caseId});await nxRestrictedSupport(caseId);},true);
 f.insertBefore(submit,back);
 try{rows??=await rpc('nx_support_list',{p_staff:false});}catch(e){error.textContent=e?.message||String(e);return;}
 if(uid!==nxRestrictedUid||!d.contains(h))return;
 for(const r of rows){const c=el('section','nx-notice-detail');c.append(el('strong','',r.subject),el('p','',r.state+' · '+new Date(r.created_at).toLocaleString()),el('p','',r.response||'Awaiting a response'));if(r.state==='closed')nxNoticeButton(c,'Continue conversation',()=>nxOpenSupportFollowup(r,true));d.append(c);}
}
async function nxEnterRestricted(status){
 const uid=user?.id;if(!uid)return;clear();$('app').hidden=true;$('auth').hidden=false;nxRestrictedUid=uid;nxNoticeUid=uid;nxRestrictedHome(status);await nxNoticePoll();if(nxRestrictedUid===uid)nxRestrictedHome(status);
}
function nxInstallNoticeDelivery(){
 const button=el('button','nx-notice-bell');button.type='button';button.title='Official messages';button.setAttribute('aria-label','Official messages');button.append(nxUiIcon('report'));const count=el('span','nx-notice-count');count.id='nxSafetyNoticeCount';count.hidden=true;button.append(count);button.onclick=()=>guarded(nxOpenNoticeHistory,dialogError);$('title').parentNode.append(button);
 setInterval(nxNoticePoll,5000);window.addEventListener('focus',nxNoticePoll);document.addEventListener('visibilitychange',()=>{if(!document.hidden)nxNoticePoll();});document.addEventListener('close',()=>{setTimeout(nxNoticePresent,0);},true);
}

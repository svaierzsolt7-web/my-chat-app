/* Guardian foundation: uses existing, server-authorized reporting RPCs. */
'use strict';
const NX_GUARDIAN_CATEGORIES=[
 ['harassment','Harassment or bullying'],
 ['threats','Threats or violence'],
 ['child_safety','Child safety concern'],
 ['scam','Scam, phishing or malicious link'],
 ['privacy','Privacy or impersonation'],
 ['sexual','Sexual or age-inappropriate content'],
 ['spam','Spam or disruptive behaviour'],
 ['other','Other safety concern']
];
function nxGuardianReason(category,detail,limit){
 const label=NX_GUARDIAN_CATEGORIES.find(x=>x[0]===category)?.[1];
 const value=String(detail||'').trim();
 if(!label||value.length<3)throw Error('Choose a category and describe the concern in at least 3 characters.');
 const reason='['+label+'] '+value;
 if(reason.length>limit)throw Error('Your description is too long for this report.');
 return reason;
}
function nxGuardianReportForm(title,description,submit,limit=500){
 if(!user?.id)return;
 const uid=user.id,token=epoch,d=modal(title),root=el('section','nx-guardian-form');
 d.append(root);
 const valid=()=>root.isConnected&&$('dialog').open&&uid===user?.id&&token===epoch;
 root.append(el('p','muted',description),el('p','muted','Report the original message where possible. Do not download, copy or re-upload suspected illegal material.'));
 const category=nxSafetySelect(root,'Safety category',NX_GUARDIAN_CATEGORIES);
 const detail=nxSafetyText(root,'Describe the concern',limit);
 const count=el('small','muted');count.setAttribute('role','status');root.append(count);
 function update(){
  const label=NX_GUARDIAN_CATEGORIES.find(x=>x[0]===category.value)?.[1]||'';
  const max=limit-label.length-3;detail.maxLength=max;
  count.textContent=detail.value.length+' / '+max+' characters';
 }
 category.onchange=detail.oninput=update;update();
 const urgent=el('p','muted','If someone is in immediate danger, contact the emergency services. A Nexus report is not an emergency service.');
 root.append(urgent);
 action(root,'Submit safety report',async()=>{
  if(!valid())return;
  const reason=nxGuardianReason(category.value,detail.value,limit);
  await submit(reason);
  if(valid()){$('dialog').close();notice('Report submitted or already recorded.');}
 });
}
function nxGuardianReportMatches(r,state,kind,query){
 const type=r.type==='server'?'server':r.dm_id?'dm':'account';
 if(state!=='all'&&r.status!==state)return false;
 if(kind!=='all'&&type!==kind)return false;
 const q=String(query||'').trim().toLowerCase();
 return !q||[r.id,r.target_id,r.author_id,r.target_name,r.reason,r.server_id].some(v=>String(v||'').toLowerCase().includes(q));
}
function nxGuardianReportSummary(rows){
 return {open:rows.filter(r=>r.status==='open').length,resolved:rows.filter(r=>r.status==='resolved').length};
}
function nxGuardianRenderReportQueue(list,rows,refresh){
 const root=el('section','nx-guardian-queue'),heading=el('div','nx-guardian-head');
 heading.append(el('h3','','Nexus Guardian'),el('p','muted','Review submitted reports. Reports are allegations, not automatic proof of a violation.'));
 const summary=nxGuardianReportSummary(rows);
 heading.append(el('p','muted',summary.open+' open · '+summary.resolved+' resolved · up to 100 recent reports from each source'));
 root.append(heading);
 const controls=el('div','nx-guardian-controls');
 const state=nxSafetySelect(controls,'Report status',[['open','Open'],['resolved','Resolved'],['all','All']]);
 const kind=nxSafetySelect(controls,'Report source',[['all','All sources'],['server','Server messages'],['dm','Direct messages'],['account','Account / group reports']]);
 const search=field(controls,'Search report reference, account or reason','',100);
 const status=el('p','muted');status.setAttribute('role','status');
 const cards=el('div','nx-guardian-cards');
 root.append(controls,status,cards);list.replaceChildren(root);
 const uid=user.id,token=epoch,valid=()=>root.isConnected&&view==='platform'&&isPlatform()&&uid===user?.id&&epoch===token;
 function render(){
  if(!valid())return;
  const filtered=rows.filter(r=>nxGuardianReportMatches(r,state.value,kind.value,search.value));
  status.textContent=filtered.length+' matching recent report'+(filtered.length===1?'':'s');
  cards.replaceChildren();
  for(const r of filtered){
   const card=el('article','tile report-card nx-guardian-card');
   card.append(el('small',r.status==='open'?'status-open':'status-resolved',(r.status==='open'?'Open':'Resolved')+' · '+new Date(r.created_at).toLocaleString()));
   const source=r.type==='server'?(servers.find(s=>s.id===r.server_id)?.name||'Server message'):r.dm_id?'Direct message · '+r.target_name:'Account / group report · '+r.target_name;
   card.append(el('h3','',source),el('p','muted','Reported account: '+(r.target_id||r.author_id)),el('p','nx-guardian-reason',r.reason));
   if(r.excerpt){const evidence=el('details','nx-guardian-evidence');evidence.append(el('summary','','Read submitted message text'),el('p','nx-guardian-text',r.excerpt));card.append(evidence);}
   if(r.image_data||r.attachment){
    card.append(el('p','muted','Media evidence is attached to this report. It is not automatically displayed. Do not download or redistribute suspected illegal material.'));
    if(r.image_data&&/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(r.image_data)){
     const media=el('details','nx-guardian-evidence'),label=el('summary','','Show submitted image (sensitive content)');
     media.append(label);let image=null;
     media.addEventListener('toggle',()=>{if(!valid())return;if(media.open&&!image){image=el('img','message-image');image.alt='Reported image';image.src=r.image_data;media.append(image);}else if(!media.open&&image){image.remove();image=null;}});
     card.append(media);
    }
    if(r.attachment)card.append(btn('Open reported attachment',()=>guarded(()=>{if(valid()&&confirm('Open this submitted attachment? Do not download or share suspected illegal material.'))return nxOpenReportFile(r);},dialogError),'ghost'));
   }
   const ref=el('small','muted','Reference: '+r.id);card.append(ref);
   card.append(btn('Copy report reference',()=>guarded(async()=>{if(valid())await navigator.clipboard.writeText(r.id);},notice),'ghost'));
   if((r.target_id||r.author_id)!==user.id)card.append(btn('Manage reported account',()=>{if(valid())openPlatformUsers(r.target_id||r.author_id);},'ghost'));
   if(r.status==='open')card.append(btn('Mark resolved',()=>guarded(async()=>{
    if(!valid()||!confirm('Close this report? This records a review decision, not an automatic penalty.'))return;
    await rpc(r.type==='server'?'nx_resolve_report':'nx_resolve_user_report',{p_report:r.id});if(valid())await refresh();
   }),'primary'));
   cards.append(card);
  }
  if(!filtered.length)cards.append(el('p','muted','No matching reports.'));
 }
 state.onchange=kind.onchange=search.oninput=render;render();
}

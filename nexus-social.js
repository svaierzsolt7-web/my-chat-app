/* Combined experience — social catalogue and friends-only text Moments.
   No raw HTML, external media, scripts or remote CSS. Server permission checks remain authoritative. */
'use strict';
function nxSocialFilter(rows,query,sort){
 const q=String(query||'').trim().toLowerCase();
 return (Array.isArray(rows)?rows:[]).filter(r=>r&&typeof r.id==='string'&&(!q||[r.title,r.body,r.username].some(v=>String(v||'').toLowerCase().includes(q)))).sort((a,b)=>sort==='rating'?(Number(b.rating)||0)-(Number(a.rating)||0)||(Number(b.votes)||0)-(Number(a.votes)||0)||String(b.created_at).localeCompare(String(a.created_at)):String(b.created_at).localeCompare(String(a.created_at)));
}
const NX_SOCIAL_ENABLED = false; // Enable only after backend migration and access checks.
function nxSocialOpen(kind){
 if(!['moment','design'].includes(kind))return;
 if(!NX_SOCIAL_ENABLED){const c=nxHubPanel(kind==='moment'?'Nexus Moments':'Nexus Design Store');if(c)c.root.append(el('p','muted','This feature is awaiting database and privacy verification. Existing chat and design sharing remain available.'));return;}
 const ctx=nxHubPanel(kind==='moment'?'Nexus Moments':'Nexus Design Store');if(!ctx)return;
 const {uid,root,valid}=ctx,isDesign=kind==='design';let rows=[],generation=0,busy=false;
 root.classList.add('nx-social-hub');
 root.append(el('p','muted',isDesign?'Free data-only appearance presets shared by Nexus members. Preview, apply, rate or report a design.':'Share text updates with accepted friends. Moments disappear from the feed after 24 hours. Reported content may be retained for moderation.'));
 const title=field(root,isDesign?'Design name':'Moment title','',60),body=el('textarea');body.rows=3;body.maxLength=500;body.placeholder=isDesign?'Describe your design':'What are you up to?';body.setAttribute('aria-label',isDesign?'Design description':'Moment text');root.append(body);
 action(root,isDesign?'Publish current design':'Share with friends',async()=>{
  if(!valid()||busy)return;const t=title.value.trim(),b=body.value.trim();
  if(!t||(!isDesign&&!b))throw Error('Enter a title and content.');
  if(!confirm(isDesign?'Share your current appearance preset with Nexus members?':'Share this text with accepted friends for 24 hours?'))return;
  const preset=isDesign?nxValidateDesignPreset(nxGetDesignPreset()):null;if(isDesign&&!preset)throw Error('Your current design is invalid.');
  busy=true;try{await rpc('nx_social_publish',{p_kind:kind,p_title:t,p_body:b,p_preset:preset});if(valid()){title.value='';body.value='';await load();}}finally{busy=false;}
 });
 const filters=el('div','nx-social-filters'),search=el('input');search.type='search';search.placeholder=isDesign?'Search designs':'Search moments';search.setAttribute('aria-label',search.placeholder);filters.append(search);
 const sort=el('select');sort.setAttribute('aria-label','Sort posts');for(const [v,t] of [['new','Newest first'],...(isDesign?[['rating','Highest rated']]:[])]){const o=el('option','',t);o.value=v;sort.append(o);}filters.append(sort);root.append(filters);
 const status=el('p','muted');status.setAttribute('role','status');const list=el('div','nx-social-list');root.append(status,list);action(root,'Refresh',load);
 async function load(){const seq=++generation;if(!valid())return;status.textContent='Loading…';list.replaceChildren();try{const data=await rpc('nx_social_list',{p_kind:kind});if(!valid()||seq!==generation)return;rows=Array.isArray(data)?data:[];render();}catch(e){if(valid()&&seq===generation){rows=[];status.textContent='Could not load this collection.';dialogError(e);}}}
 function render(){if(!valid())return;const visible=nxSocialFilter(rows,search.value,sort.value).filter(r=>r.kind===kind&&(!r.expires_at||Date.parse(r.expires_at)>Date.now()));list.replaceChildren();status.textContent=visible.length+' matching posts';
 for(const r of visible){
  const card=el('article','nx-social-card');card.append(el('small','muted',(r.username||'Member')+' · '+new Date(r.created_at).toLocaleString()),el('h3','',r.title),el('p','nx-social-body',r.body||''));
  if(r.expires_at)card.append(el('small','muted','Expires '+new Date(r.expires_at).toLocaleString()));
  if(isDesign){
   const p=nxValidateDesignPreset(r.preset);if(p){const sw=el('div','nx-hub-swatches');for(const c of [p.palette?.bg||'#20212d',p.palette?.card||'#2a2c3a',p.accent,p.bubbleTint]){const chip=el('span');chip.style.background=c;sw.append(chip);}card.append(sw);action(card,'Apply design',()=>{if(valid()&&confirm('Apply this design on this device?'))nxApplyDesignPreset(p);});}else card.append(el('p','muted','This preset is incompatible or fails contrast checks.'));
   card.append(el('small','muted',r.votes?String(r.rating)+' / 5 · '+r.votes+' ratings':'Not rated yet'));
   if(r.author!==uid){const rating=el('select');rating.setAttribute('aria-label','Your rating');for(let n=0;n<=5;n++){const o=el('option','',n===0?'Remove rating':n+' / 5');o.value=String(n);rating.append(o);}rating.value=String(r.mine||0);card.append(rating);action(card,'Save rating',async()=>{if(valid()){await rpc('nx_social_rate',{p_id:r.id,p_rating:Number(rating.value)});await load();}});}
  }
  if(r.author===uid)action(card,'Delete post',async()=>{if(valid()&&confirm('Remove this post?')){await rpc('nx_social_remove',{p_id:r.id});await load();}});
  else action(card,'Report post',()=>{if(!valid())return;const c=nxHubPanel('Report social post');if(!c)return;c.root.append(el('p','muted','The post text and your reason will be sent to Nexus moderation.'));const reason=field(c.root,'Reason','',300);action(c.root,'Submit report',async()=>{if(!c.valid())return;await rpc('nx_social_report',{p_id:r.id,p_reason:reason.value.trim()});if(c.valid()){$('dialog').close();notice('Report submitted.');}});});
  list.append(card);
 }if(!visible.length)list.append(el('p','muted','No matching posts yet.'));
 }
 search.oninput=sort.onchange=render;
 load();
}
function nxSocialReports(){
 if(!NX_SOCIAL_ENABLED){if(isPlatform()){const c=nxHubPanel('Social content reports');if(c)c.root.append(el('p','muted','Social reporting is not active until the database has been verified.'));}return;}
 if(!isPlatform())return;const ctx=nxHubPanel('Social content reports');if(!ctx)return;const {root,valid}=ctx;
 const list=el('div','nx-social-list');root.append(el('p','muted','Review reports of Moments and design listings. Hiding a post removes it from the feed; report evidence remains retained.'),list);
 async function load(){const rows=await rpc('nx_social_moderate',{p_report:null,p_hide:false});if(!valid())return;list.replaceChildren();for(const r of rows||[]){const c=el('article','nx-social-card');c.append(el('small','muted',r.kind+' · '+new Date(r.created_at).toLocaleString()),el('strong','',r.title),el('p','nx-social-body',r.body),el('p','','Reason: '+r.reason));for(const [label,hide] of [['Resolve report',false],['Hide post & resolve',true]])action(c,label,async()=>{if(valid()&&confirm(label+'?')){await rpc('nx_social_moderate',{p_report:r.id,p_hide:hide});await load();}});list.append(c);}if(!list.children.length)list.append(el('p','muted','No open social reports.'));}
 action(root,'Refresh reports',load);guarded(load,dialogError);
}

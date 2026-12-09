/* Platform-wide feedback and roadmap. Ballots and permissions are enforced by RPCs. */
'use strict';
const NX_FEEDBACK_STATES={open:'Open for feedback',planned:'Planned',in_progress:'In development',testing:'Testing',completed:'Completed',declined:'Declined',hidden:'Hidden by moderation',withdrawn:'Withdrawn'};
const NX_FEEDBACK_CATEGORIES={feature:'Feature request',bug:'Bug report',accessibility:'Accessibility',design:'UI / UX',other:'Other'};
function nxFeedbackCanVote(status){return ['open','planned','in_progress','testing'].includes(status);}
function nxFeedbackSelect(label,items,value){
 const select=el('select');select.setAttribute('aria-label',label);
 for(const [id,name] of items){const option=el('option','',name);option.value=id;select.append(option);}
 select.value=value;return select;
}
function nxFeedbackOpen(initial='all'){
 const ctx=nxHubPanel('Nexus Community Hub');if(!ctx)return;
 const {root,valid}=ctx;root.classList.add('nx-feedback');
 let offset=0,seq=0,loading=false,writing=false,items=[],owner=false;
 const hero=el('section','nx-feedback-hero');
 hero.append(el('small','muted','Community-led development'),el('h3','','Help shape Nexus'),el('p','','Suggest features, vote yes or no, and follow what is being developed. Votes guide priorities; they do not guarantee implementation.'));
 const nav=el('div','nx-feedback-nav');
 const all=btn('All suggestions',()=>changeFilter('all'),'ghost'),roadmap=btn('Development roadmap',()=>changeFilter('roadmap'),'ghost');nav.append(all,roadmap);
 const status=el('p','muted');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const list=el('section','nx-feedback-list');list.setAttribute('aria-label','Community suggestions');
 const filters=el('div','nx-feedback-filters');
 const state=nxFeedbackSelect('Filter status',[['all','All suggestions'],['roadmap','Roadmap'],...Object.entries(NX_FEEDBACK_STATES).filter(([k])=>k!=='hidden')],['all','roadmap'].includes(initial)?initial:'all');
 const sort=nxFeedbackSelect('Sort suggestions',[['new','Newest first'],['votes','Highest net votes']],'new');
 const query=el('input');query.type='search';query.maxLength=100;query.placeholder='Search suggestions';query.setAttribute('aria-label','Search suggestions');
 const search=btn('Search',()=>restart(),'ghost'),refresh=btn('Refresh',()=>guarded(load,dialogError),'ghost');
 filters.append(query,search,state,sort,refresh);
 const pager=el('div','nx-feedback-nav'),previous=btn('Previous page',()=>page(-50),'ghost'),next=btn('Next page',()=>page(50),'ghost');pager.append(previous,next);
 const compose=el('details','nx-hub-card nx-feedback-compose');
 compose.append(el('summary','','Submit an idea or report a bug'),el('p','muted','Suggestions are visible to Nexus members. Do not include personal information, passwords, private messages or sensitive screenshots. Maximum five suggestions per 24 hours.'));
 const category=nxFeedbackSelect('Suggestion category',Object.entries(NX_FEEDBACK_CATEGORIES),'feature');
 const title=field(compose,'Title','',100),detail=el('textarea');detail.maxLength=1500;detail.rows=5;detail.placeholder='Describe the problem and what you would like to see.';detail.setAttribute('aria-label','Suggestion description');
 compose.append(category,detail);
 const submit=action(compose,'Submit suggestion',async()=>{
  const t=title.value.trim(),d=detail.value.trim();
  if(t.length<3||d.length<10)throw Error('Enter a title of at least 3 characters and a description of at least 10 characters.');
  await write(async()=>{
   await rpc('nx_feedback_create',{p_title:t,p_detail:d,p_category:category.value});
   if(!valid())return;
   title.value='';detail.value='';compose.open=false;state.value='all';sort.value='new';query.value='';offset=0;
  },'Suggestion submitted.');
 });
 root.append(hero,nav,compose,filters,status,list,pager);
 const help=el('p','muted','For harmful content, use Help & support and include the suggestion reference. Individual ballots are not exposed to other users.');
 root.append(help,btn('Help & support',()=>guarded(()=>nxOpenSupport(false),dialogError),'ghost'));
 function sync(){
  all.setAttribute('aria-pressed',String(state.value==='all'));roadmap.setAttribute('aria-pressed',String(state.value==='roadmap'));
  previous.disabled=loading||writing||offset===0;next.disabled=loading||writing||items.length<50||offset>=5000;
  submit.disabled=loading||writing;state.disabled=sort.disabled=search.disabled=refresh.disabled=all.disabled=roadmap.disabled=loading||writing;
  list.setAttribute('aria-busy',String(loading));
 }
 function changeFilter(value){if(!valid()||writing)return;state.value=value;restart();}
 function restart(){if(!valid()||writing)return;offset=0;return guarded(load,dialogError);}
 function page(delta){if(!valid()||loading||writing)return;offset=Math.max(0,offset+delta);return guarded(load,dialogError);}
 state.onchange=sort.onchange=restart;query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();restart();}};
 async function load(){
  if(!valid())return;
  const request=++seq;loading=true;status.textContent='Loading community feedback…';sync();
  try{
   const data=await rpc('nx_feedback_list',{p_filter:state.value,p_sort:sort.value,p_query:query.value.trim(),p_offset:offset});
   if(!valid()||request!==seq)return;
   if(!data||!Array.isArray(data.items))throw Error('Unexpected community feedback response.');
   owner=data.owner===true;items=data.items;
   if(owner&&!Array.from(state.options).some(o=>o.value==='hidden')){const o=el('option','','Hidden (owner)');o.value='hidden';state.append(o);}
   render();
   status.textContent=items.length?('Showing '+(offset+1)+'–'+(offset+items.length)+' suggestions'):(offset?'No suggestions on this page.':'No matching suggestions yet.');
  }catch(e){if(valid()&&request===seq){items=[];list.replaceChildren(el('p','error','Community feedback could not be loaded. Use Refresh to retry.'));status.textContent='Not connected to community feedback.';}throw e;}
  finally{if(valid()&&request===seq){loading=false;sync();}}
 }
 async function write(fn,success){
  if(!valid()||writing||loading)return;
  writing=true;sync();
  try{await fn();if(!valid())return;await load();if(valid())status.textContent=success+' '+status.textContent;}
  finally{if(valid()){writing=false;sync();}}
 }
 function render(){
  if(!valid())return;list.replaceChildren();
  for(const item of items){
   if(!item||typeof item.id!=='string'||!Object.hasOwn(NX_FEEDBACK_STATES,item.status))continue;
   const card=el('article','nx-hub-card nx-feedback-card'),meta=el('div','nx-feedback-meta');
   const stateLabel=el('span','nx-feedback-state',NX_FEEDBACK_STATES[item.status]);stateLabel.dataset.state=item.status;
   meta.append(stateLabel,el('small','muted',NX_FEEDBACK_CATEGORIES[item.category]||'Other'));
   card.append(meta,el('h3','',item.title),el('p','nx-hub-text',item.detail),el('small','muted',(item.author_name||'Member')+' · '+new Date(item.created_at).toLocaleDateString()));
   if(item.decision){const decision=el('section','nx-feedback-decision');decision.append(el('strong','','Development decision'),el('p','nx-hub-text',item.decision));card.append(decision);}
   const votes=el('div','nx-feedback-votes');
   const voteable=nxFeedbackCanVote(item.status),my=Number(item.my_vote)||0;
   for(const [value,label,count] of [[1,'Yes',item.yes_count],[-1,'No',item.no_count]]){
    const b=btn(label+' · '+(Number(count)||0),()=>guarded(()=>write(()=>rpc('nx_feedback_vote',{p_id:item.id,p_vote:my===value?0:value}),'Vote updated.'),dialogError),'ghost');
    b.disabled=!voteable;b.setAttribute('aria-pressed',String(my===value));b.setAttribute('aria-label',label+' vote, '+(Number(count)||0)+' votes'+(my===value?', selected; press to remove':''));votes.append(b);
   }
   votes.append(el('small','muted',voteable?'One vote per account · tap again to remove':'Voting closed'));card.append(votes);
   if(item.mine&&item.status==='open')action(card,'Withdraw suggestion',()=>{if(confirm('Withdraw this suggestion from the community board?'))return write(()=>rpc('nx_feedback_withdraw',{p_id:item.id}),'Suggestion withdrawn.');});
   if(owner&&item.status!=='withdrawn'){
    const manage=el('details','nx-feedback-manage');manage.append(el('summary','','Owner: update status'));
    const choose=nxFeedbackSelect('New status',Object.entries(NX_FEEDBACK_STATES).filter(([k])=>k!=='withdrawn'),item.status);
    const why=el('textarea');why.maxLength=1000;why.rows=3;why.placeholder='Explain the decision to the community';why.setAttribute('aria-label','Decision reason');why.value=item.decision||'';
    manage.append(choose,why);
    action(manage,'Save decision',async()=>{const reason=why.value.trim();if(reason.length<3)throw Error('Enter a reason for this decision.');await write(()=>rpc('nx_feedback_decide',{p_id:item.id,p_status:choose.value,p_reason:reason}),'Decision saved.');});
    card.append(manage);
   }
   const ref=el('details','nx-feedback-ref');ref.append(el('summary','','Suggestion reference'),el('small','muted',item.id));card.append(ref);list.append(card);
  }
  if(!list.children.length)list.append(el('p','muted','No matching suggestions.'));
 }
 guarded(load,dialogError);
}
document.getElementById('nxFeedbackBtn')?.addEventListener('click',()=>guarded(()=>nxFeedbackOpen(),dialogError));

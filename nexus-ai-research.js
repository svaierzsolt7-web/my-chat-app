/* Isolated owner-only Nexus AI research pilot. No private chat data is accessed. */
(function(){
 'use strict';
 const owner='37181b5b-9893-4fa1-b358-781e10359bda';
 const table='nx_ai_research_sources';
 const app=document.getElementById('app');
 const trigger=document.getElementById('nxResearchAiBtn');
 if(!app||!trigger)return;
 const allowed=()=>typeof user!=='undefined'&&user?.id===owner&&typeof db!=='undefined'&&!!db&&!app.hidden;
 const make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const button=(text,fn)=>{const n=make('button',text);n.type='button';n.addEventListener('click',fn);return n;};
 const dialog=make('dialog');dialog.id='nxResearchAiDialog';dialog.setAttribute('aria-labelledby','nxResearchAiHeading');
 Object.assign(dialog.style,{width:'min(700px, 94vw)',maxHeight:'85dvh',overflow:'auto',padding:'18px',color:'var(--text, #e7e9ef)',background:'var(--panel, #222530)',border:'1px solid var(--line, #515568)',borderRadius:'14px'});
 const title=make('h2','Nexus AI · Research pilot');title.id='nxResearchAiHeading';
 const close=button('Close',()=>dialog.close());
 const heading=make('div');Object.assign(heading.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'10px'});heading.append(title,close);
 const intro=make('p','Owner-only experiment. Search public references, save sources, and optionally consult eligible free AI models. No paid fallback. Findings and model answers are not automatically verified or used for training.');
 const form=make('form');const label=make('label','Research topic or question');label.htmlFor='nxAiResearchQuestion';
 const q=make('textarea');q.id='nxAiResearchQuestion';q.maxLength=1000;q.rows=3;q.required=true;q.placeholder='Enter a public research question';q.style.width='100%';
 const actions=make('div');Object.assign(actions.style,{display:'flex',gap:'8px',flexWrap:'wrap',margin:'10px 0'});
 const search=make('button','Find sources');search.type='submit';search.className='primary';
 const consult=button('Consult free AI',()=>run('ai'));
 const memory=button('Saved sources',()=>loadSaved());
 actions.append(search,consult,memory);form.append(label,q,actions);
 const privacy=make('small','Only the question you enter is sent to the selected external service. Do not enter private or sensitive information.');
 const status=make('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const output=make('div');output.style.overflowWrap='anywhere';
 dialog.append(heading,intro,form,privacy,status,output);document.body.append(dialog);
 let seq=0,busy=false;
 function clear(){output.replaceChildren();}
 function setBusy(value){busy=value;search.disabled=value;consult.disabled=value;memory.disabled=value;}
 function safeUrl(url){try{const u=new URL(url);return u.origin==='https://en.wikipedia.org'&&u.pathname.startsWith('/wiki/');}catch{return false;}}
 function sourceCard(source,saved=false){
  if(!safeUrl(source.source_url))return;
  const card=make('article');Object.assign(card.style,{padding:'12px 0',borderTop:'1px solid var(--line, #515568)'});
  const link=make('a',source.title);link.href=source.source_url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);
  if(source.snippet)card.append(make('p',source.snippet));
  card.append(make('p',saved?'Saved '+new Date(source.saved_at).toLocaleString():'Wikipedia reference • review the original and its citations before trusting it.'));
  if(saved){card.append(button('Remove',async()=>{if(!allowed())return;const result=await db.from(table).delete().eq('source_url',source.source_url);if(!allowed())return;if(result.error)status.textContent='Could not remove source.';else card.remove();}));}
  else {const save=button('Save source',async()=>{if(!allowed())return;save.disabled=true;try{const result=await db.from(table).insert({source_url:source.source_url,title:source.title});if(!allowed())return;if(result.error&&result.error.code!=='23505')throw Error();save.textContent='Saved';}catch{save.disabled=false;status.textContent='Could not save source.';}});card.append(save);}
  output.append(card);
 }
 async function run(mode){
  if(!allowed()||busy)return;const question=q.value.trim();if(!question){q.focus();return;}
  const token=++seq;setBusy(true);clear();status.textContent=mode==='ai'?'Consulting eligible free AI models…':'Searching public references…';
  try{
   if(mode==='ai'){
    const {data,error}=await db.functions.invoke('nexus-ai-research',{body:{question}});
    if(token!==seq||!allowed())return;
    if(error)throw Error('AI consultation unavailable. Try Find sources instead.');
    status.textContent=data?.notice||'Consultation finished.';
    for(const answer of data?.answers||[]){const card=make('article');card.append(make('h3',String(answer.model||'AI model')),make('p',String(answer.answer||answer.error||'No answer')));card.lastChild.style.whiteSpace='pre-wrap';output.append(card);}
   }else{
    const params=new URLSearchParams({action:'query',list:'search',srsearch:question.slice(0,300),srlimit:'6',format:'json',origin:'*'});
    const res=await fetch('https://en.wikipedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(15000),credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('Reference search unavailable.');
    const data=await res.json();if(token!==seq||!allowed())return;
    const rows=Array.isArray(data.query?.search)?data.query.search:[];
    for(const row of rows){const title=String(row.title||'').slice(0,300);if(!title)continue;const snippet=new DOMParser().parseFromString(String(row.snippet||''),'text/html').body.textContent;sourceCard({title,source_url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_')),snippet});}
    status.textContent=rows.length?'Public references found. These are research leads, not verified facts.':'No references found. Try shorter search terms.';
   }
  }catch(e){if(token===seq&&allowed())status.textContent=e.message||'Research request failed.';}
  finally{if(token===seq)setBusy(false);}
 }
 async function loadSaved(){
  if(!allowed()||busy)return;const token=++seq;setBusy(true);clear();status.textContent='Loading private source memory…';
  try{const {data,error}=await db.from(table).select('title,source_url,saved_at').order('saved_at',{ascending:false}).limit(100);if(token!==seq||!allowed())return;if(error)throw Error();for(const row of data||[])sourceCard(row,true);status.textContent=data?.length?'Your saved research sources.':'No saved sources yet.';}catch{if(token===seq&&allowed())status.textContent='Could not load saved sources.';}finally{if(token===seq)setBusy(false);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();run('search');});
 trigger.addEventListener('click',()=>{if(allowed()&&!dialog.open)dialog.showModal();});
 function sync(){const ok=allowed();trigger.hidden=!ok;if(!ok&&dialog.open){++seq;dialog.close();clear();q.value='';status.textContent='';setBusy(false);}}
 new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['hidden']});setInterval(sync,1000);sync();
})();
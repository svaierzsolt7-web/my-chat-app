/* Nexus AI: isolated owner-only conversation workspace. No ordinary DM data is accessed. */
(function(){
 'use strict';
 const owner='37181b5b-9893-4fa1-b358-781e10359bda',table='nx_ai_research_sources';
 const app=document.getElementById('app'),trigger=document.getElementById('nxResearchAiBtn');
 if(!app||!trigger)return;
 const allowed=()=>typeof user!=='undefined'&&user?.id===owner&&typeof db!=='undefined'&&!!db&&!app.hidden;
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,fn,cls)=>{const n=make('button',text,cls);n.type='button';n.addEventListener('click',fn);return n;};
 const styles=make('style');
 styles.textContent='#nxResearchAiDialog{position:fixed!important;inset:0!important;margin:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;padding:0!important;background:#191b23!important;color:#e7e9ef!important;box-sizing:border-box;overflow:hidden;font:inherit}#nxResearchAiDialog[open]{display:flex!important;flex-direction:column}#nxResearchAiDialog::backdrop{background:#191b23}#nxResearchAiDialog *{box-sizing:border-box}#nxResearchAiDialog .nxa-head{display:flex;align-items:center;gap:12px;padding:14px 18px;padding-top:max(14px,env(safe-area-inset-top));border-bottom:1px solid #343642;background:#222530;flex:none}#nxResearchAiDialog .nxa-brand{width:40px;height:40px;border-radius:14px;background:#7660df;display:grid;place-items:center;font-weight:800;flex:none}#nxResearchAiDialog .nxa-title{flex:1;min-width:0}#nxResearchAiDialog h2,#nxResearchAiDialog h3,#nxResearchAiDialog p{margin:0}#nxResearchAiDialog h2{font-size:18px}#nxResearchAiDialog small{color:#aeb3c5;font-size:12px}#nxResearchAiDialog .nxa-tools{display:flex;gap:8px;padding:10px max(14px,calc((100% - 850px)/2));overflow-x:auto;border-bottom:1px solid #343642;flex:none}#nxResearchAiDialog button{font:inherit;cursor:pointer;border:0;border-radius:9px;background:#343743;color:#eee;padding:9px 13px;white-space:nowrap}#nxResearchAiDialog button:disabled{opacity:.45;cursor:default}#nxResearchAiDialog .nxa-primary,#nxResearchAiDialog button[aria-pressed=true]{background:#8067ed;color:white}#nxResearchAiDialog .nxa-thread{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px max(16px,calc((100% - 850px)/2));display:flex;flex-direction:column;gap:22px}#nxResearchAiDialog .nxa-msg{max-width:100%;width:100%;display:flex;flex-direction:column;gap:7px;overflow-wrap:anywhere}#nxResearchAiDialog .nxa-user{align-self:flex-end;width:fit-content;max-width:85%;background:#343743;padding:12px 16px;border-radius:16px 16px 4px 16px}#nxResearchAiDialog .nxa-msgbody{white-space:pre-wrap;line-height:1.6;font-size:15px}#nxResearchAiDialog .nxa-author{font-size:12px;font-weight:700;color:#c5b6ff}#nxResearchAiDialog .nxa-card{padding:12px;border:1px solid #3d4050;border-radius:12px;display:flex;flex-direction:column;gap:8px}#nxResearchAiDialog .nxa-card a{color:#baadff}#nxResearchAiDialog .nxa-card button{align-self:flex-start}#nxResearchAiDialog .nxa-welcome{margin:auto 0;text-align:center;display:flex;flex-direction:column;gap:12px}#nxResearchAiDialog .nxa-welcome h3{font-size:26px}#nxResearchAiDialog .nxa-bottom{flex:none;padding:10px max(14px,calc((100% - 850px)/2));padding-bottom:max(12px,env(safe-area-inset-bottom));border-top:1px solid #343642;background:#191b23}#nxResearchAiDialog .nxa-form{display:flex;align-items:flex-end;gap:8px;padding:9px;background:#292c36;border:1px solid #454858;border-radius:16px}#nxResearchAiDialog textarea{min-width:0;flex:1;resize:none;border:0;background:transparent;color:#f4f4fa;font:inherit;padding:8px;max-height:120px;outline:none}#nxResearchAiDialog .nxa-status{font-size:12px;color:#b5b9c9;margin:0 0 8px;min-height:1em}#nxResearchAiDialog .nxa-privacy{display:block;text-align:center;margin-top:8px}';
 document.head.append(styles);
 const view=make('dialog');view.id='nxResearchAiDialog';view.setAttribute('aria-labelledby','nxResearchAiHeading');
 const head=make('header',undefined,'nxa-head'),brand=make('div','N','nxa-brand'),titleBox=make('div',undefined,'nxa-title'),title=make('h2','Nexus AI');
 title.id='nxResearchAiHeading';titleBox.append(title,make('small','Private workspace · Free models'));
 const close=button('Back',()=>view.close());close.setAttribute('aria-label','Return to Nexus');head.append(brand,titleBox,close);
 const tools=make('nav',undefined,'nxa-tools');tools.setAttribute('aria-label','AI conversation tools');
 const thread=make('section',undefined,'nxa-thread');thread.setAttribute('role','log');thread.setAttribute('aria-label','AI conversation');
 const bottom=make('footer',undefined,'nxa-bottom'),status=make('p','','nxa-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const form=make('form',undefined,'nxa-form'),q=make('textarea');q.rows=1;q.maxLength=3000;q.placeholder='Message Nexus AI…';q.setAttribute('aria-label','Message Nexus AI');
 const send=make('button','Send','nxa-primary');send.type='submit';form.append(q,send);
 const privacy=make('small','Recent chat context may be sent to external AI. Do not enter sensitive information. Conversations are saved privately. Recent messages may be sent to the AI.','nxa-privacy');
 bottom.append(status,form,privacy);view.append(head,tools,thread,bottom);document.body.append(view);
 let seq=0,busy=false,mode='chat',history=[],transcript=[],chatId=null,chatTitle='',loaded=false,saveProblem=false;
 const scroll=()=>{thread.scrollTop=thread.scrollHeight;};
 function rich(node,value){
  const lines=String(value||'').split('\n');
  lines.forEach((line,i)=>{if(i)node.append(document.createTextNode('\n'));const parts=line.split(/(\*\*[^*\n]+\*\*)/g);for(const part of parts){if(part.startsWith('**')&&part.endsWith('**')&&part.length>4)node.append(make('strong',part.slice(2,-2)));else node.append(document.createTextNode(part));}});
 }
 function welcome(){thread.replaceChildren();const w=make('div',undefined,'nxa-welcome');w.append(make('h3','What can I help you with?'),make('p','Ask a question, compare independent models, or research public sources.'));thread.append(w);}
 function message(role,content,label){
  thread.querySelector('.nxa-welcome')?.remove();
  const item=make('article',undefined,'nxa-msg '+(role==='user'?'nxa-user':'nxa-assistant'));
  if(role!=='user')item.append(make('div',label||'Nexus AI','nxa-author'));
  const body=make('div',undefined,'nxa-msgbody');if(role==='user')body.textContent=String(content);else rich(body,content);item.append(body);thread.append(item);scroll();return item;
 }
 function setBusy(on){busy=on;send.disabled=on;for(const btn of [compareBtn,researchBtn,savedBtn,newBtn,historyBtn])btn.disabled=on; }
 function setMode(value){mode=value;compareBtn.setAttribute('aria-pressed',String(mode==='compare'));researchBtn.setAttribute('aria-pressed',String(mode==='research'));q.placeholder=mode==='research'?'Search public sources…':mode==='compare'?'Ask multiple free models…':'Message Nexus AI…';}
 const conversationTable='nx_ai_conversations';
 function resetChat(){history=[];transcript=[];chatId=null;chatTitle='';saveProblem=false;welcome();status.textContent='';setMode('chat');q.value='';}
 const newBtn=button('New chat',()=>{if(busy||!allowed())return;if(saveProblem){status.textContent='This conversation has unsaved messages. Retry saving before starting a new chat.';return;}resetChat();q.focus();});
 const historyBtn=button('History',()=>showHistory());
 async function persist(){
  if(!allowed()||!chatId||!transcript.length)return true;
  const row={id:chatId,owner_id:owner,title:chatTitle,messages:transcript,updated_at:new Date().toISOString()};
  try{const {error}=await db.from(conversationTable).upsert(row,{onConflict:'id'});if(error)throw Error();saveProblem=false;return true;}
  catch{saveProblem=true;return false;}
 }
 function remember(role,content,label,context=false,model=''){
  if(!chatId){chatId=crypto.randomUUID();chatTitle=String(content).trim().slice(0,100)||'Conversation';}
  transcript.push({role,content:String(content).slice(0,12000),label:String(label||'').slice(0,200),context:!!context,model:String(model||'').slice(0,200)});
 }
 function restore(row){
  resetChat();chatId=row.id;chatTitle=String(row.title||'Conversation');transcript=Array.isArray(row.messages)?row.messages.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').slice(0,200):[];
  for(const m of transcript){const item=message(m.role,m.content,m.label);if(m.model)item.append(make('small','Powered by '+m.model));}
  history=transcript.filter(m=>m.context).map(m=>({role:m.role,content:m.content})).slice(-16);scroll();
 }
 async function openChat(id,token){
  const {data,error}=await db.from(conversationTable).select('id,title,messages').eq('id',id).single();
  if(token!==seq||!allowed())return;
  if(error||!data)throw Error('Could not open this conversation.');
  restore(data);loaded=true;
 }
 async function initialLoad(){
  if(loaded||busy||!allowed())return;const token=++seq;setBusy(true);status.textContent='Restoring conversation…';
  try{const {data,error}=await db.from(conversationTable).select('id,title,messages').order('updated_at',{ascending:false}).limit(1);if(token!==seq||!allowed())return;if(error)throw Error();if(data?.[0])restore(data[0]);loaded=true;status.textContent='';}
  catch{if(token===seq&&allowed())status.textContent='History could not be loaded. Open History to try again.';}
  finally{if(token===seq)setBusy(false);}
 }
 async function showHistory(){
  if(!allowed()||busy)return;const token=++seq;setBusy(true);status.textContent='Loading conversations…';
  try{
   if(saveProblem&&!(await persist()))throw Error('Unsaved messages could not be saved. Try again.');
   const {data,error}=await db.from(conversationTable).select('id,title,updated_at').order('updated_at',{ascending:false}).limit(100);
   if(token!==seq||!allowed())return;if(error)throw Error('Could not load conversations.');
   const group=message('assistant',data?.length?'Choose a saved conversation to continue.':'No saved conversations yet.','Conversation history');
   for(const row of data||[]){
    const card=make('article',undefined,'nxa-card');card.append(make('strong',row.title),make('small',new Date(row.updated_at).toLocaleString()));
    card.append(button('Open',async()=>{if(busy||!allowed())return;const t=++seq;setBusy(true);try{await openChat(row.id,t);}catch(e){if(t===seq)status.textContent=e.message;}finally{if(t===seq)setBusy(false);}}));
    card.append(button('Delete',async()=>{if(busy||!allowed()||!window.confirm('Permanently delete this conversation?'))return;const t=++seq;setBusy(true);try{const {error}=await db.from(conversationTable).delete().eq('id',row.id);if(t!==seq||!allowed())return;if(error)throw Error();if(chatId===row.id)resetChat();else card.remove();}catch{if(t===seq)status.textContent='Could not delete conversation.';}finally{if(t===seq)setBusy(false);}}));group.append(card);
   }
   loaded=true;status.textContent='';
  }catch(e){if(token===seq&&allowed())status.textContent=e.message||'History unavailable.';}
  finally{if(token===seq){setBusy(false);scroll();}}
 }
 function retryMessage(question,currentMode,reason){
  const item=message('assistant',reason,'Nexus AI');
  item.append(button('Retry',()=>{if(!allowed()||busy)return;setMode(currentMode);q.value=question;q.focus();}));
 }
 async function requestError(error){
  const code=error?.context?.status;
  if(code===401||code===403)return 'Your session or access could not be verified. Reopen Nexus and try again.';
  if(code===429)return 'The free request limit was reached. Try again later.';
  if(code===504||code===502||code===503)return 'The AI service timed out or is temporarily unavailable.';
  if(typeof code==='number')return 'AI request failed (HTTP '+code+').';
  return 'The connection to the AI service was interrupted or timed out.';
 }
 const compareBtn=button('Compare models',()=>setMode(mode==='compare'?'chat':'compare'));
 const researchBtn=button('Find sources',()=>setMode(mode==='research'?'chat':'research'));
 const savedBtn=button('Saved sources',()=>loadSaved());
 tools.append(newBtn,historyBtn,compareBtn,researchBtn,savedBtn);
 function validUrl(url){try{const u=new URL(url);return u.origin==='https://en.wikipedia.org'&&u.pathname.startsWith('/wiki/');}catch{return false;}}
 function sourceCard(source,group,saved=false){
  if(!validUrl(source.source_url))return;
  const card=make('article',undefined,'nxa-card'),link=make('a',String(source.title));link.href=source.source_url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);
  if(source.snippet)card.append(make('p',source.snippet,'nxa-msgbody'));
  card.append(make('small',saved?'Saved '+new Date(source.saved_at).toLocaleDateString():'Research lead · inspect original citations'));
  const action=button(saved?'Remove':'Save source',async()=>{
   if(!allowed())return;action.disabled=true;
   try{const result=saved?await db.from(table).delete().eq('source_url',source.source_url):await db.from(table).insert({source_url:source.source_url,title:source.title});if(!allowed())return;if(result.error&&(!saved&&result.error.code!=='23505'||saved))throw Error();if(saved)card.remove();else action.textContent='Saved';}
   catch{action.disabled=false;status.textContent='Could not update saved sources.';}
  });
  card.append(action);group.append(card);
 }
 async function run(){
  if(!allowed()||busy)return;const question=q.value.trim();if(!question)return;
  const currentMode=mode;
  if(currentMode!=='research'&&(transcript.length>=185||new TextEncoder().encode(JSON.stringify(transcript)).length>250000)){status.textContent='This chat is full. Start a new chat; this one remains saved.';return;}
  const token=++seq,prior=history.slice(-8).map(m=>({role:m.role,content:m.content.slice(0,1500)}));q.value='';message('user',question);setBusy(true);
  if(currentMode!=='research'){remember('user',question,'',false);await persist();if(token!==seq||!allowed())return;}
  status.textContent=currentMode==='research'?'Finding public sources…':currentMode==='compare'?'Consulting independent free models…':'Nexus AI is thinking…';
  try{
   if(currentMode==='research'){
    const params=new URLSearchParams({action:'query',list:'search',srsearch:question.slice(0,300),srlimit:'6',format:'json',origin:'*'});
    const res=await fetch('https://en.wikipedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(15000),credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('Reference search unavailable.');
    const data=await res.json();if(token!==seq||!allowed())return;
    const rows=Array.isArray(data.query?.search)?data.query.search:[];
    const group=message('assistant',rows.length?'Here are public research leads. Check the original references before relying on them.':'No sources found. Try shorter search terms.','Nexus research');
    for(const row of rows){const title=String(row.title||'').slice(0,300);if(!title)continue;const snippet=new DOMParser().parseFromString(String(row.snippet||''),'text/html').body.textContent;sourceCard({title,source_url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_')),snippet},group);}
   }else{
    const {data,error}=await db.functions.invoke('nexus-ai-research',{body:{question,mode:currentMode,history:prior}});
    if(token!==seq||!allowed())return;
    if(error)throw Error(await requestError(error));
    const answers=Array.isArray(data?.answers)?data.answers:[];
    const good=answers.filter(a=>typeof a.answer==='string'&&a.answer.trim());
    if(!answers.length)retryMessage(question,currentMode,data?.notice||'No free model is available right now.');
    for(const answer of answers){const label=currentMode==='compare'?String(answer.model||'Free model'):'Nexus AI';if(typeof answer.answer==='string'&&answer.answer.trim()){const item=message('assistant',answer.answer,label);if(currentMode!=='compare'&&answer.model)item.append(make('small','Powered by '+String(answer.model)));remember('assistant',answer.answer,label,currentMode==='chat'&&answer===good[0],currentMode==='chat'?answer.model:'');}else retryMessage(question,currentMode,answer.error||'No answer returned');}
    if(currentMode==='compare')message('assistant',good.length>1?'These are independent responses, not verified facts. Agreement is not proof. Use Find sources to investigate.':'Only '+good.length+' model returned an answer. Comparison is incomplete.','Comparison summary');
    if(currentMode==='chat'&&good.length){const lastUser=transcript.findLast(m=>m.role==='user');if(lastUser)lastUser.context=true;history.push({role:'user',content:question},{role:'assistant',content:good[0].answer});}
    else if(currentMode==='compare'&&good.length){const lastUser=transcript.findLast(m=>m.role==='user');if(lastUser)lastUser.context=true;history.push({role:'user',content:question});}
    history=history.slice(-16);await persist();if(token!==seq||!allowed())return;
   }
   status.textContent=saveProblem?'Conversation not saved. Open History to retry saving.':'';
  }catch(e){if(token===seq&&allowed()){retryMessage(question,currentMode,e.message||'Request failed.');status.textContent=saveProblem?'Conversation not saved. Open History to retry saving.':'';}}
  finally{if(token===seq){setBusy(false);scroll();}}
 }
 async function loadSaved(){
  if(!allowed()||busy)return;const token=++seq;setBusy(true);status.textContent='Loading saved sources…';
  try{const {data,error}=await db.from(table).select('title,source_url,saved_at').order('saved_at',{ascending:false}).limit(100);if(token!==seq||!allowed())return;if(error)throw Error();const group=message('assistant',data?.length?'Your saved public references.':'No saved sources yet.','Source memory');for(const row of data||[])sourceCard(row,group,true);status.textContent='';}
  catch{if(token===seq&&allowed())status.textContent='Could not load saved sources.';}
  finally{if(token===seq){setBusy(false);scroll();}}
 }
 form.addEventListener('submit',e=>{e.preventDefault();run();});
 q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();run();}});
 trigger.addEventListener('click',()=>{if(allowed()&&!view.open){view.showModal();scroll();initialLoad();}});
 function sync(){const ok=allowed();trigger.hidden=!ok;if(!ok&&(view.open||history.length||thread.querySelector('.nxa-msg')||busy||loaded||chatId)){++seq;if(view.open)view.close();history=[];transcript=[];chatId=null;chatTitle='';loaded=false;saveProblem=false;welcome();q.value='';status.textContent='';setBusy(false);setMode('chat');}}
 new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['hidden']});setInterval(sync,1000);
 welcome();setMode('chat');sync();
})();
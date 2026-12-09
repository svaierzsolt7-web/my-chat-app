/* Nexus 19: approved template catalogue, local tooling and installation readiness.
   No arbitrary source execution, payments or background bot runtime. */
'use strict';
function nxCreatorFee(pence,basisPoints){
 if(!Number.isSafeInteger(pence)||pence<0||pence>10000000||!Number.isInteger(basisPoints)||basisPoints<0||basisPoints>3000)throw Error('Invalid price or fee.');
 const fee=Math.round(pence*basisPoints/10000);
 return {creator:pence,fee,total:pence+fee};
}
function nxCreatorPrice(value){
 const s=String(value).trim();if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(s))throw Error('Enter a valid price in pounds.');
 const [a,b='']=s.split('.'),p=Number(a)*100+Number(b.padEnd(2,'0'));
 if(p>10000000)throw Error('Maximum estimate £100,000.');return p;
}
function nxCreatorMoney(n){return new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n/100);}
function nxCreatorPricing(root,valid){
 const d=el('details','nx-dev-panel');d.append(el('summary','','Creator earnings calculator'),el('p','muted','Illustration only. Paid sales, checkout, refunds and payouts are not enabled. No fee rate has been adopted.'));
 const price=field(d,'Creator price (£)','15.00',10),rate=field(d,'Illustrative platform fee (%)','13.33',5),output=el('p','nx-dev-output');output.setAttribute('role','status');
 const calculate=()=>{if(!valid())return;try{
 const s=rate.value.trim();if(!/^\d{1,2}(?:\.\d{1,2})?$/.test(s))throw Error('Enter a fee from 0 to 30%.');
 const [a,b='']=s.split('.'),fee=Number(a)*100+Number(b.padEnd(2,'0'));
 const result=nxCreatorFee(nxCreatorPrice(price.value),fee);
 output.textContent='Creator price: '+nxCreatorMoney(result.creator)+' · Nexus fee: '+nxCreatorMoney(result.fee)+' · Buyer pays: '+nxCreatorMoney(result.total)+'. Before tax, processing and refunds.';
 }catch(e){output.textContent=e.message;}};
 price.oninput=rate.oninput=calculate;d.append(output);root.append(d);calculate();
}
function nxCreatorDraft(item){
 const rule=JSON.parse(item.visual_rule);
 if(!rule||typeof rule!=='object'||!Array.isArray(item.permissions))throw Error('Invalid visual template.');
 const draft={title:item.title,summary:item.summary,mode:'visual',trigger:rule.trigger,match:rule.match,response:rule.response,permissions:item.permissions};
 nxDevValidate(draft);return draft;
}
function nxCreatorMarket(offset=0){
 const ctx=nxHubPanel('Nexus Creator Marketplace');if(!ctx)return;
 const {root,uid,valid}=ctx;root.classList.add('nx-dev');
 root.append(el('h3','','Creator marketplace'),el('p','muted','Discover free, creator-published visual bot designs approved for review. Copy one into your private Developer Studio draft and simulate it. These templates do not run on servers or receive account data.'));
 const nav=el('div','nx-dev-nav');
 nav.append(btn('Developer Studio',()=>{if(valid())nxDeveloperStudio('mine');},'ghost'),btn('My designs',()=>{if(valid())nxDesignLibrary();},'ghost'));root.append(nav);
 nxCreatorPricing(root,valid);
 const search=el('input');search.type='search';search.placeholder='Search this page of approved templates';search.setAttribute('aria-label','Search creator templates');root.append(search);
 const state=el('p','muted','Loading templates…');state.setAttribute('role','status');const list=el('section','nx-dev');root.append(state,list);
 const pager=el('div','nx-dev-nav');root.append(pager);
 let items=[];
 function paint(){
  if(!valid())return;
  const q=search.value.trim().toLowerCase();list.replaceChildren();
  const rows=items.filter(i=>[i.title,i.summary,i.creator].some(v=>String(v||'').toLowerCase().includes(q)));
  state.textContent=rows.length+' matching templates on this page';
  for(const item of rows){
   const card=el('article','nx-dev-panel');
   card.append(el('h3','',item.title),el('small','muted','Free · '+item.creator),el('p','nx-hub-text',item.summary));
   let draft;
   try{draft=nxCreatorDraft(item);}catch{card.append(el('p','muted','This template is not compatible with the current builder.'));list.append(card);continue;}
   card.append(el('p','muted','Trigger: '+NX_DEV_TRIGGERS[draft.trigger]),el('small','muted','Requested permissions: '+draft.permissions.map(k=>NX_DEV_PERMISSIONS[k]).join(', ')));
   action(card,'Copy into my private draft',()=>{
    if(!valid()||!confirm('Replace your locally saved Developer Studio draft with this visual template?'))return;
    nxWriteLocal('developer-draft-v1',uid,draft);nxDeveloperStudio();
   });
   if(item.mine||isPlatform())action(card,'Remove listing',async()=>{
    if(!valid()||!confirm('Remove this template from the public catalogue? Existing local copies are unaffected.'))return;
    await rpc('nx_creator_publish',{p_id:item.id,p_publish:false});if(valid())nxCreatorMarket(offset);
   });
   action(card,'Report listing',()=>{if(valid())nxOpenSupport(false);});
   card.append(el('small','muted','Listing reference: '+item.id));list.append(card);
  }
  if(!rows.length)list.append(el('p','muted','No matching templates. Creators can publish an approved visual submission from Developer Studio.'));
 }
 search.oninput=paint;
 guarded(async()=>{
  const rows=await rpc('nx_creator_list',{p_offset:offset});if(!valid())return;
  if(!Array.isArray(rows))throw Error('Catalogue response unavailable.');
  items=rows;paint();
  if(offset>0)pager.append(btn('Previous',()=>{if(valid())nxCreatorMarket(Math.max(0,offset-25));},'ghost'));
  if(items.length===25&&offset<5000)pager.append(btn('Next',()=>{if(valid())nxCreatorMarket(offset+25);},'ghost'));
  pager.append(btn('Refresh',()=>{if(valid())nxCreatorMarket(offset);},'ghost'));
 },dialogError);
}
function nxDevRunCases(rule,cases){
 if(!Array.isArray(cases)||cases.length>20)throw Error('Use at most 20 sample events.');
 return cases.map(c=>{if(!['message','member_join'].includes(c.event)||typeof c.text!=='string'||c.text.length>500)throw Error('Invalid sample event.');return {...c,...nxDevSimulate(rule,c.event,c.text)};});
}
function nxDevBatchTest(root,valid,getRule){
 const box=el('details','nx-dev-test');box.append(el('summary','','Batch test sample messages'),el('p','muted','One sample message per line, maximum 20. A line containing [member_join] simulates a join. This deterministic test never runs source code or reads real conversations.'));
 const input=el('textarea');input.rows=4;input.maxLength=10000;input.placeholder='hello\nanother message\n[member_join]';input.setAttribute('aria-label','Sample event lines');
 const out=el('div','nx-dev-output');out.setAttribute('role','status');box.append(input);
 action(box,'Run sample tests',()=>{
  if(!valid())return;
  const cases=input.value.split('\n').filter(x=>x.trim()).map(text=>text.trim()==='[member_join]'?{event:'member_join',text:''}:{event:'message',text});
  const results=nxDevRunCases(getRule(),cases);out.replaceChildren(el('p','muted',results.filter(x=>x.matched).length+' of '+results.length+' events matched'));
  for(const x of results)out.append(el('p','',x.event==='member_join'?'Member joined: '+(x.matched?x.response:'No response'):x.text+' → '+(x.matched?x.response:'No response')));
 });
 box.append(out);root.append(box);
}
function nxDictationConstructor(){
 const C=window.SpeechRecognition||window.webkitSpeechRecognition;
 return typeof C==='function'&&'processLocally' in C.prototype?C:null;
}
let nxDictationRun=null;
function nxCancelDictation(){
 const r=nxDictationRun;nxDictationRun=null;
 if(r){clearInterval(r.timer);try{r.recognition.abort();}catch{}}
}
function nxDictationInsert(original,start,end,transcript,max){
 const text=String(transcript).trim();
 const before=original.slice(0,start),after=original.slice(end);
 const value=before+(before&&!/\s$/.test(before)&&text?' ':'')+text+(after&&!/^\s/.test(after)&&text?' ':'')+after;
 if(value.length>max)throw Error('The transcript would exceed the message length limit.');
 return value;
}
function nxOpenDictation(){
 const c=nxMContext(),target=c?.kind==='group'?$('nxGroupInput'):$('message');
 if(!c||!nxMWritable(c)||!target||target.disabled)throw Error('Open a writable conversation first.');
 const uid=user.id,token=epoch,original=target.value,start=target.selectionStart,end=target.selectionEnd,ctx=nxHubPanel('On-device dictation');
 if(!ctx)return;const {root,valid}=ctx,C=nxDictationConstructor();
 const same=()=>valid()&&user?.id===uid&&epoch===token&&target.isConnected&&nxMWritable(c)&&JSON.stringify(nxMContext())===JSON.stringify(c)&&!document.hidden&&!voice&&!voiceStarting;
 root.append(el('p','muted','Speak into your microphone, review the transcript and insert it into your draft. Nothing is sent automatically. Nexus requires browser-provided on-device speech recognition and will not fall back to a cloud recogniser.'));
 if(!C){root.append(el('p','muted','This browser does not expose the required on-device speech recognition API. Use your operating system keyboard dictation if appropriate.'));return;}
 if(voice||voiceStarting){root.append(el('p','muted','Leave the active call before starting dictation.'));return;}
 const output=el('textarea');output.rows=5;output.maxLength=target.maxLength>0?target.maxLength:4000;output.setAttribute('aria-label','Editable dictated text');root.append(output);
 const status=el('p','muted');status.setAttribute('role','status');root.append(status);
 action(root,'Start microphone dictation',async()=>{
  if(!same())throw Error('Conversation changed or a call is active.');
  nxCancelDictation();
  const recognition=new C();if(!('processLocally' in recognition))throw Error('On-device recognition is not available.');
  recognition.processLocally=true;if(recognition.processLocally!==true)throw Error('Could not enable local recognition.');
  recognition.lang=navigator.language||'en-GB';recognition.interimResults=false;recognition.continuous=false;
  if(typeof C.available==='function'){
   const availability=await C.available({langs:[recognition.lang],processLocally:true});
   if(!same())return;
   if(availability!=='available')throw Error('The on-device language model is not installed or supported. Enable it in your browser settings.');
  }
  if(!same())return;
  const run={recognition,timer:null};nxDictationRun=run;
  const finish=()=>{clearInterval(run.timer);if(nxDictationRun===run)nxDictationRun=null;};
  recognition.onresult=e=>{if(nxDictationRun!==run||!same())return;let text='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text+=' '+e.results[i][0].transcript;const next=(output.value+' '+text).trim();if(next.length<=output.maxLength)output.value=next;else status.textContent='Transcript exceeded the length limit.';};
  recognition.onerror=()=>{if(same())status.textContent='On-device recognition stopped or was unavailable.';finish();};
  recognition.onend=()=>{if(same()&&status.textContent==='Listening locally…')status.textContent='Review the transcript before inserting.';finish();};
  run.timer=setInterval(()=>{if(!same())nxCancelDictation();},250);
  status.textContent='Listening locally…';try{recognition.start();}catch(e){finish();throw e;}
 });
 action(root,'Stop microphone',()=>{if(nxDictationRun)try{nxDictationRun.recognition.stop();}catch{nxCancelDictation();}});
 action(root,'Insert into draft',()=>{
  if(!same()||target.value!==original)throw Error('The conversation or draft changed. Reopen dictation to avoid overwriting it.');
  if(!output.value.trim())throw Error('No transcript to insert.');
  const value=nxDictationInsert(original,start,end,output.value,output.maxLength);
  nxCancelDictation();target.value=value;target.dispatchEvent(new Event('input',{bubbles:true}));$('dialog').close();target.focus();
 });
}
function nxInstallCentre(){
 const ctx=nxHubPanel('Install Nexus');if(!ctx)return;const {root,valid}=ctx;
 root.append(el('h3','','Nexus on your devices'),el('p','muted','Install the current web app as a standalone app where your browser supports it. This is a PWA, not a separately packaged native application.'));
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 root.append(el('p','',standalone?'This device is running Nexus in standalone mode.':'This device is running Nexus in a browser.'));
 for(const [title,detail] of [['Windows / Linux','In Chrome or Edge, use the browser menu → Install Nexus or Install page as app, if offered.'],['macOS','Use Chrome or Edge installation, or Safari Add to Dock on supported macOS versions.'],['Android','In Chrome, use Install app or Add to Home screen.'],['iPhone / iPad','In Safari, use Share → Add to Home Screen.']]){
  const card=el('section','nx-hub-card');card.append(el('h3','',title),el('p','muted',detail));root.append(card);
 }
 action(root,'Open browser installation options',()=>{if(valid())nxShowInstall();});
 action(root,'Check device compatibility',()=>{if(valid())nxDeviceDiagnostics();});
 root.append(el('p','muted','Native signed installers and app-store packages are not available yet. Background calls, notifications and screen sharing depend on the operating system and browser.'));
}
function nxCallBudgetEstimate(quality,fps,peers,budget){
 const q=NX_QUALITY[quality];if(!q||![15,30,60,120].includes(fps)||!Number.isInteger(peers)||peers<1||peers>20||![6,12,24,48].includes(budget))throw Error('Invalid streaming estimate.');
 const desired=q.b*(fps===120?2:fps===60?1:fps===15?.45:.65);
 const perPeer=Math.min(desired,budget*1000000/peers);
 return {perPeer,total:perPeer*peers,desired,limited:perPeer<desired};
}
function nxStreamingPlanner(){
 const ctx=nxHubPanel('Streaming quality planner');if(!ctx)return;const {root,valid}=ctx;root.classList.add('nx-dev');
 root.append(el('p','muted','Nexus currently sends a separate WebRTC copy to each viewer. Estimate the video upload ceiling for one stream. Audio, simultaneous camera use, protocol overhead and network conditions are extra.'));
 const quality=nxDevSelect('Resolution',{'360':'360p','720':'720p','1080':'1080p','1440':'1440p','2160':'4K'},String(nxVP.screenQuality)),fps=nxDevSelect('Frame rate',{'15':'15 FPS','30':'30 FPS','60':'60 FPS','120':'120 FPS'},String(nxVP.screenFps)),budget=nxDevSelect('Upload budget',{'6':'6 Mbps','12':'12 Mbps','24':'24 Mbps','48':'48 Mbps'},String(nxVP.uploadBudget));
 const peers=field(root,'Viewers','3',2);peers.type='number';peers.min=1;peers.max=20;root.append(quality,fps,budget);
 const output=el('p','nx-dev-output');output.setAttribute('role','status');root.append(output);
 const paint=()=>{if(!valid())return;try{const r=nxCallBudgetEstimate(Number(quality.value),Number(fps.value),Number(peers.value),Number(budget.value));output.textContent=(r.perPeer/1000000).toFixed(2)+' Mbps per viewer · '+(r.total/1000000).toFixed(2)+' Mbps total video ceiling. '+(r.limited?'Budget may reduce the requested quality.':'Budget permits the selected bitrate target; delivery is not guaranteed.');}catch(e){output.textContent=e.message;}};
 quality.onchange=fps.onchange=budget.onchange=peers.oninput=paint;paint();
 action(root,'Open voice and streaming settings',()=>{if(valid())return nxVoiceSettings();});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)nxCancelDictation();});

/* Nexus Finance: device-local encrypted planning, no network requests. */
'use strict';
const nxFinanceMoney = n => new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(n/100);
function nxFinancePence(s){
 const v=String(s).trim();if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(v))throw Error('Enter a positive amount with up to two decimal places.');
 const [a,b='']=v.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));
}
function nxFinanceSummary(p){
 const spent=p.expenses.reduce((s,e)=>s+e.amount,0);
 return {spent,remaining:p.income-p.bills-p.savings-spent};
}
function nxFinanceReply(q,p){
 const t=q.toLowerCase(),s=nxFinanceSummary(p),m=nxFinanceMoney;
 if(!p.configured)return 'Set your monthly income, essential bills and savings target first. I cannot calculate affordability without a budget.';
 const prices=[...t.matchAll(/£\s*((?:\d{1,3}(?:,\d{3})+|\d{1,7})(?:\.\d{1,2})?)(?![\d.,])/g)].map(x=>nxFinancePence(x[1].replace(/,/g,'')));
 if(/compare|cheapest|cheaper/.test(t)&&prices.length>=2){const min=Math.min(...prices),max=Math.max(...prices);return 'Of the amounts you entered, '+m(min)+' is cheapest, '+m(max-min)+' less than the highest. Include delivery and fees. '+(s.remaining>=min?'It fits the entered monthly plan, leaving '+m(s.remaining-min)+'.':'It exceeds your entered remaining budget by '+m(min-s.remaining)+'.');}
 if(/afford|budget|buy|purchase|cost|spend/.test(t)&&prices.length===1){const n=prices[0];return n<=s.remaining?'Based on your entered plan, '+m(n)+' fits, leaving '+m(s.remaining-n)+'. Check that all bills and essentials are included.':'This exceeds the remaining monthly budget by '+m(n-s.remaining)+'. Consider waiting or reducing the cost.';}
 if(/sav/.test(t)){const a=t.match(/\b(\d{1,2})\s*months?\b/),months=a?Math.max(1,Number(a[1])):1;return 'At your planned saving rate of '+m(p.savings)+' per month, you would set aside '+m(p.savings*months)+' over '+months+' month(s), assuming the same income and costs. Remaining discretionary budget: '+m(s.remaining)+'.';}
 if(/balance|remaining|summary|budget|spent|spending/.test(t))return 'Monthly plan: income '+m(p.income)+', bills '+m(p.bills)+', savings target '+m(p.savings)+', other expenses '+m(s.spent)+'. Remaining: '+m(s.remaining)+'. This is a budget estimate, not your bank balance.';
 return 'I am a local budget calculator, not a live AI or shopping service yet. Try “Can I afford £120?”, “How much can I save in 6 months?”, “Compare £45 and £60” or “What is my remaining budget?”.';
}
const nxFinanceBlank=()=>({version:1,configured:false,month:'',income:0,bills:0,savings:0,expenses:[]});
function nxFinanceValid(p){
 const amt=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999;
 if(!p||p.version!==1||typeof p.configured!=='boolean'||typeof p.month!=='string'||(p.configured&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.month))||!['income','bills','savings'].every(k=>amt(p[k]))||!Array.isArray(p.expenses)||p.expenses.length>500||!p.expenses.every(e=>e&&typeof e.label==='string'&&e.label.length<=100&&typeof e.category==='string'&&e.category.length<=40&&amt(e.amount)))throw Error('Invalid vault data.');
 return p;
}
const nxFinance64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const nxFinanceBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function nxFinanceKey(pass,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function nxFinanceSeal(p,key,salt,id){
 const iv=crypto.getRandomValues(new Uint8Array(12)),data=new TextEncoder().encode(JSON.stringify(nxFinanceValid(p)));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('nx-finance-v1:'+id)},key,data);
 const bytes=new Uint8Array(cipher);let binary='';for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
 return JSON.stringify({version:1,salt:nxFinance64(salt),iv:nxFinance64(iv),cipher:btoa(binary)});
}
async function nxFinanceOpenVault(raw,pass,id){
 const v=JSON.parse(raw);if(v.version!==1||typeof v.cipher!=='string'||v.cipher.length>1000000)throw Error('Invalid vault.');
 const salt=nxFinanceBytes(v.salt),iv=nxFinanceBytes(v.iv);if(salt.length!==16||iv.length!==12)throw Error('Invalid vault.');
 const key=await nxFinanceKey(pass,salt),clear=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode('nx-finance-v1:'+id)},key,nxFinanceBytes(v.cipher));
 return {key,salt,p:nxFinanceValid(JSON.parse(new TextDecoder().decode(clear)))};
}
function nxFinance(){
 if(!user?.id||document.getElementById('nxFinanceDialog'))return;
 const id=user.id,storage='nx-finance-v1:'+id;
 let raw=null,key=null,salt=null,p=nxFinanceBlank(),dirty=false,closed=false,busy=false;
 const d=document.createElement('dialog');d.id='nxFinanceDialog';d.setAttribute('aria-label','Nexus Finance');d.className='nx-finance-dialog';
 const css=document.createElement('style');css.textContent='.nx-finance-dialog{width:min(1050px,96vw);max-width:96vw;max-height:94dvh;overflow:auto;padding:clamp(14px,3vw,28px);color:var(--text,#eef0fa);background:var(--panel,#181e2b);border:1px solid var(--line,#374458);border-radius:18px;box-sizing:border-box}.nx-finance-dialog::backdrop{background:#080a12c9}.nx-finance-dialog h2,.nx-finance-dialog h3{margin:0 0 10px}.nx-finance-dialog p{line-height:1.5;margin:8px 0}.nx-finance-dialog .nf-head{display:flex;justify-content:space-between;align-items:center;gap:10px}.nx-finance-dialog .nf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin:14px 0}.nx-finance-dialog .nf-card{background:var(--card,#222b3c);border:1px solid var(--line,#374458);border-radius:12px;padding:14px;min-width:0}.nx-finance-dialog .nf-card strong{display:block;font-size:1.45rem;overflow-wrap:anywhere}.nx-finance-dialog form{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:12px 0}.nx-finance-dialog label{display:flex;flex:1 1 140px;flex-direction:column;gap:5px;min-width:0}.nx-finance-dialog input,.nx-finance-dialog select{width:100%;min-width:0;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid var(--line,#374458);background:var(--bg,#11151f);color:var(--text,#eef0fa)}.nx-finance-dialog button{padding:10px 14px;min-height:40px}.nx-finance-dialog .nf-row{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line,#374458);padding:8px 0;overflow-wrap:anywhere}.nx-finance-dialog .nf-bar{height:12px;border-radius:8px;background:var(--bg,#11151f);overflow:hidden}.nx-finance-dialog .nf-fill{height:100%;background:var(--accent,#7462e7)}.nx-finance-dialog .nf-chat{max-height:230px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}.nx-finance-dialog .nf-error{color:#ff9a9a}.nx-finance-dialog .nf-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.nx-finance-dialog .nf-small{font-size:.9rem;color:var(--muted,#b8c3db)}';
 const n=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const add=(parent,tag,text,cls)=>{const e=n(tag,text,cls);parent.append(e);return e;};
 const button=(parent,label,fn)=>{const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;};
 const form=(parent,fn)=>{const f=add(parent,'form');f.onsubmit=e=>{e.preventDefault();if(!active()||busy)return;try{Promise.resolve(fn()).catch(error=>{if(active())status.textContent=error.message||'Action failed.';});}catch(error){status.textContent=error.message||'Action failed.';}};return f;};
 const field=(parent,label,type='text',value='')=>{const l=add(parent,'label',label),i=add(l,'input');i.type=type;i.value=value;i.required=true;return i;};
 const amount=(parent,label,value=0)=>{const i=field(parent,label,'number',(value/100).toFixed(2));i.min='0';i.max='9999999.99';i.step='.01';return i;};
 const submit=(f,label)=>{const b=add(f,'button',label,'primary');b.type='submit';return b;};
 const active=()=>!closed&&user?.id===id&&!document.getElementById('app')?.hidden;
 const finish=()=>{if(closed)return;closed=true;key=null;salt=null;p=nxFinanceBlank();clearInterval(watch);window.removeEventListener('pagehide',finish);d.replaceChildren();if(d.open)d.close();d.remove();};
 const lock=()=>{if(busy)return;if(dirty&&!confirm('Discard unsaved Finance changes and lock?'))return;finish();};
 const header=add(d,'header',undefined,'nf-head');add(header,'h2','Nexus Finance');button(header,'Lock & close',lock);
 add(d,'p','Private, device-local beta · GBP · No bank connection or live AI. Your budget is not your bank balance.','nf-small');
 const status=add(d,'p','');status.setAttribute('role','status');const body=add(d,'div');
 d.addEventListener('cancel',e=>{e.preventDefault();lock();});d.addEventListener('close',finish);
 const watch=setInterval(()=>{if(!active())finish();},250);window.addEventListener('pagehide',finish);
 document.body.append(d);d.showModal();d.prepend(css);
 try{raw=localStorage.getItem(storage);}catch{status.textContent='Browser storage is unavailable; use the session-only mode.';}
 function changed(){dirty=true;status.textContent=key?'Unsaved changes. Save vault before closing.':'Session only — changes are not saved.';}
 function render(){
  if(!active())return;body.replaceChildren();
  const plan=add(body,'section',undefined,'nf-card');add(plan,'h3','Monthly budget');
  add(plan,'p','Enter planned income, essential bills and savings. Record other spending separately to avoid counting bills twice.','nf-small');
  const f=form(plan,()=>{if(p.configured&&month.value!==p.month&&p.expenses.length&&!confirm('Changing month clears this month’s recorded expenses. Continue?'))return;const a=nxFinancePence(income.value),b=nxFinancePence(bills.value),c=nxFinancePence(savings.value);if(p.month!==month.value)p.expenses=[];Object.assign(p,{configured:true,month:month.value,income:a,bills:b,savings:c});changed();render();});
  const now=new Date(),defaultMonth=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  const month=field(f,'Month','month',p.month||defaultMonth),income=amount(f,'Income (£)',p.income),bills=amount(f,'Essential bills (£)',p.bills),savings=amount(f,'Savings target (£)',p.savings);submit(f,'Update budget');
  const s=nxFinanceSummary(p),grid=add(body,'div',undefined,'nf-grid');
  for(const [label,v] of [['Monthly income',p.income],['Bills and essentials',p.bills],['Savings target',p.savings],['Other spending',s.spent],['Remaining budget',s.remaining]]){const c=add(grid,'div',undefined,'nf-card');add(c,'span',label,'nf-small');add(c,'strong',p.configured?nxFinanceMoney(v):'—');}
  const chart=add(body,'section',undefined,'nf-card');add(chart,'h3','Budget breakdown');
  const denom=Math.max(1,p.income,p.bills+p.savings+s.spent);
  for(const [label,v] of [['Bills',p.bills],['Savings',p.savings],['Other spending',s.spent],['Remaining',Math.max(0,s.remaining)]]){add(chart,'p',label+' · '+nxFinanceMoney(v));const bar=add(chart,'div',undefined,'nf-bar'),fill=add(bar,'div',undefined,'nf-fill');fill.style.width=Math.min(100,v/denom*100)+'%';}
  if(p.configured&&s.remaining<0)add(chart,'p','Your entered plan is over budget by '+nxFinanceMoney(-s.remaining)+'.','nf-error');
  const expenses=add(body,'section',undefined,'nf-card');add(expenses,'h3','Other expenses');
  const ef=form(expenses,()=>{if(!p.configured)throw Error('Set a monthly budget first.');if(p.expenses.length>=500)throw Error('Expense limit reached.');const a=nxFinancePence(cost.value),name=label.value.trim();if(!a||!name)throw Error('Enter a name and amount greater than zero.');p.expenses.push({label:name,category:category.value,amount:a});changed();render();});
  const label=field(ef,'Description');label.maxLength=100;const cat=add(ef,'label','Category'),category=add(cat,'select');for(const c of ['Food','Transport','Shopping','Entertainment','Health','Other'])add(category,'option',c);const cost=amount(ef,'Amount (£)');submit(ef,'Add expense');
  const totals=new Map();for(const e of p.expenses)totals.set(e.category,(totals.get(e.category)||0)+e.amount);
  for(const [c,v] of totals){add(expenses,'p',c+' · '+nxFinanceMoney(v));const b=add(expenses,'div',undefined,'nf-bar');add(b,'div',undefined,'nf-fill').style.width=v/Math.max(1,s.spent)*100+'%';}
  p.expenses.forEach((e,i)=>{const r=add(expenses,'div',undefined,'nf-row');add(r,'span',e.label+' · '+e.category+' · '+nxFinanceMoney(e.amount));button(r,'Remove',()=>{p.expenses.splice(i,1);changed();render();});});
  const chat=add(body,'section',undefined,'nf-card');add(chat,'h3','Finance assistant');add(chat,'p','Local calculation only. Conversation is not saved and clears when you update the plan or close Finance.','nf-small');
  const log=add(chat,'div',undefined,'nf-chat');log.setAttribute('role','log');add(log,'p','Try: Can I afford £120? · Save in 6 months · Compare £45 and £60');
  const cf=form(chat,()=>{const q=question.value.trim();if(!q)return;add(log,'p','You: '+q);add(log,'p','Finance: '+nxFinanceReply(q,p));question.value='';log.scrollTop=log.scrollHeight;});const question=field(cf,'Ask about your budget');question.maxLength=500;submit(cf,'Ask');
  const shopping=add(body,'section',undefined,'nf-card');add(shopping,'h3','Shopping search');add(shopping,'p','Opens external shopping results. Only the product search text is sent, not your budget. Prices and availability are not verified by Nexus.','nf-small');
  const sf=form(shopping,()=>{const q=product.value.trim();if(!q)return;const url=new URL('https://www.google.co.uk/search');url.searchParams.set('tbm','shop');url.searchParams.set('q',q);window.open(url.href,'_blank','noopener,noreferrer');});const product=field(sf,'Product name only');product.maxLength=160;submit(sf,'Search retailers');
  const actions=add(body,'div',undefined,'nf-actions');
  if(key)button(actions,'Save encrypted vault',async()=>{if(!active()||busy)return;busy=true;try{if(localStorage.getItem(storage)!==raw)throw Error('Vault changed in another tab. Lock and reopen before saving.');const next=await nxFinanceSeal(p,key,salt,id);if(!active())return;if(localStorage.getItem(storage)!==raw)throw Error('Vault changed in another tab.');localStorage.setItem(storage,next);raw=next;dirty=false;status.textContent='Encrypted vault saved on this browser.';}catch(e){if(active())status.textContent=e.message||'Save failed.';}finally{busy=false;}});
  if(raw)button(actions,'Delete saved vault',()=>{if(!active()||busy||!confirm('Permanently delete the encrypted Finance vault from this browser?'))return;try{localStorage.removeItem(storage);dirty=false;finish();}catch{status.textContent='Could not delete vault.';}});
 }
 function start(){
  add(body,'p',raw?'Unlock your encrypted vault.':'Create a passphrase-protected vault or use a temporary session. A forgotten passphrase cannot be recovered. This does not protect against malicious site code or someone accessing an unlocked session.');
  const f=form(body,async()=>{busy=true;const pass=input.value;input.value='';status.textContent='Unlocking…';try{if(raw){const v=await nxFinanceOpenVault(raw,pass,id);if(!active())return;({key,salt,p}=v);}else{salt=crypto.getRandomValues(new Uint8Array(16));const k=await nxFinanceKey(pass,salt);if(!active())return;key=k;}status.textContent=raw?'Vault unlocked.':'Vault ready. Save your budget to keep it on this device.';render();}catch{if(active())status.textContent='Could not unlock. Check your passphrase or browser support.';}finally{busy=false;}});
  const input=field(f,'Finance passphrase','password');input.autocomplete=raw?'current-password':'new-password';input.minLength=12;input.maxLength=256;submit(f,raw?'Unlock':'Create vault');
  button(body,'Use temporary session',()=>{if(busy)return;key=null;status.textContent='Temporary session. Nothing will be saved.';render();});
  if(raw)button(body,'Delete forgotten vault',()=>{if(busy||!confirm('Permanently delete this encrypted vault? Its contents cannot be recovered.'))return;try{localStorage.removeItem(storage);raw=null;body.replaceChildren();status.textContent='Vault deleted.';start();}catch{status.textContent='Could not delete vault.';}});
 }
 start();
}
document.getElementById('nxFinanceBtn')?.addEventListener('click',()=>nxFinance());
if(typeof module!=='undefined'&&module.exports)module.exports={nxFinancePence,nxFinanceSummary,nxFinanceReply,nxFinanceValid,nxFinanceBlank};

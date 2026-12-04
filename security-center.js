// V12.4: Supabase authenticator flow, data requests, slow mode and local captions.
'use strict';
let nxMfaDialog=null;
function nxCancelMfaGate(){if(nxMfaDialog)nxMfaDialog.cancelGate();}
async function nxMfaState(){
 if(!db?.auth?.mfa)throw Error('Authentication library unavailable. Reload Nexus.');
 const [f,a]=await Promise.all([unwrap(db.auth.mfa.listFactors()),unwrap(db.auth.mfa.getAuthenticatorAssuranceLevel())]);
 return {factors:(f.all||[]).filter(x=>x.status==='verified'),pending:(f.all||[]).filter(x=>x.status!=='verified'),aal:a.currentLevel,next:a.nextLevel};
}
function nxMfaCode(parent){const code=field(parent,'Six-digit authenticator code','',6);code.inputMode='numeric';code.autocomplete='one-time-code';code.pattern='[0-9]{6}';return code;}
function nxMfaCheckCode(code){if(!/^\d{6}$/.test(code.value.trim()))throw Error('Enter the six-digit code from your authenticator.');return code.value.trim();}
async function nxMfaVerify(factor,code){await unwrap(db.auth.mfa.challengeAndVerify({factorId:factor,code}));const s=await nxMfaState();if(s.aal!=='aal2')throw Error('Verification did not establish an authenticated session. Try again.');}
async function nxMfaBeforeStart(session,token){
 const s=await nxMfaState();if(epoch!==token)return null;
 if(s.aal==='aal2'||(!s.factors.length&&s.next!=='aal2'))return session;
 const factors=s.factors.filter(f=>f.factor_type==='totp');if(!factors.length)throw Error('This account has a verification method Nexus cannot currently challenge. Contact support.');
 $('app').hidden=true;$('auth').hidden=false;
 return new Promise(resolve=>{
  const d=el('dialog','nx-security-gate');d.setAttribute('aria-label','Authenticator verification');const panel=el('div','nx-security-panel');
  panel.append(el('h2','','Verify your sign-in'),el('p','muted','Enter the current code from your authenticator app to open Nexus.'));
  const select=el('select');select.setAttribute('aria-label','Authenticator');for(const f of factors){const o=el('option','',f.friendly_name||'Authenticator');o.value=f.id;select.append(o);}panel.append(select);
  const code=nxMfaCode(panel),status=el('p','error');status.setAttribute('role','alert');let working=false,done=false;
  const finish=value=>{if(done)return;done=true;nxMfaDialog=null;d.close();d.remove();resolve(value);};
  d.cancelGate=()=>finish(null);nxMfaDialog=d;
  const verify=btn('Verify and continue',async()=>{if(working||done)return;working=true;verify.disabled=true;status.textContent='';try{await nxMfaVerify(select.value,nxMfaCheckCode(code));const next=await unwrap(db.auth.getSession());if(epoch!==token||next.session?.user?.id!==session.user.id){finish(null);return;}finish(next.session);}catch(e){if(!done)status.textContent=e.message||'Verification failed';}finally{working=false;verify.disabled=false;}},'primary');
  const cancel=btn('Sign out',async()=>{if(working||done)return;working=true;verify.disabled=true;try{await unwrap(db.auth.signOut({scope:'local'}));finish(null);}catch(e){status.textContent=e.message||'Sign-out failed';working=false;verify.disabled=false;}},'ghost');
  d.addEventListener('cancel',e=>e.preventDefault());code.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();verify.click();}});panel.append(status,verify,cancel);d.append(panel);document.body.append(d);d.showModal();code.focus();
 });
}
async function nxOpenMfa(){
 if(!user)return;const uid=user.id,token=epoch,d=modal('Authenticator security'),root=el('section','nx-security-panel');d.append(root);const valid=()=>user?.id===uid&&epoch===token&&root.isConnected&&$('dialog').open;
 root.append(el('p','muted','Use a time-based authenticator app. Save a second authenticator before relying on this feature; recovery codes are not provided. This release protects Nexus Data API requests and existing RLS-enabled Nexus tables. External services and live authorization must still be audited.'));
 let enabled=false;try{enabled=await rpc('nx_mfa_install_status',{});}catch(_){}if(!valid())return;
 if(!enabled){root.append(el('p','error','Install the V12.4 database migration before enrolling an authenticator.'));return;}
 const state=await nxMfaState();if(!valid())return;
 root.append(el('h3','',state.factors.length?'Verified authenticators':'No verified authenticator'),el('p','muted',state.aal==='aal2'?'This session has completed authenticator verification.':'This session uses standard sign-in.'));
 for(const f of [...state.factors,...state.pending]){
  if(f.factor_type!=='totp')continue;const card=el('div','nx-security-card');card.append(el('strong','',f.friendly_name||'Authenticator'),el('small','muted',f.status==='verified'?'Verified':'Unfinished enrollment'));
  action(card,f.status==='verified'?'Remove authenticator':'Discard unfinished enrollment',async()=>{if(!valid())return;if(!confirm('Remove this authenticator? If it is the last one, extra sign-in verification will be disabled.'))return;await unwrap(db.auth.mfa.unenroll({factorId:f.id}));await unwrap(db.auth.refreshSession());if(valid())await nxOpenMfa();});root.append(card);
 }
 const name=field(root,'Authenticator label','My authenticator',40);
 action(root,'Add authenticator',async()=>{
  if(!valid())return;const label=name.value.trim();if(!label)throw Error('Give this authenticator a label.');
  const f=await unwrap(db.auth.mfa.enroll({factorType:'totp',friendlyName:label}));if(!valid())return;
  root.replaceChildren(el('h3','','Set up your authenticator'),el('p','muted','In your authenticator app, add a time-based account with the secret below. Keep this secret private. Enter the generated code to finish.'));
  const secret=el('input');secret.value=f.totp.secret;secret.readOnly=true;secret.setAttribute('aria-label','Authenticator setup secret');secret.autocomplete='off';root.append(secret);
  action(root,'Copy setup secret',async()=>{await navigator.clipboard.writeText(secret.value);dialogError('Copied. Clear your clipboard after setup.');});
  const code=nxMfaCode(root);
  action(root,'Verify and enable authenticator',async()=>{if(!valid())return;await nxMfaVerify(f.id,nxMfaCheckCode(code));secret.value=code.value='';if(valid())await nxOpenMfa();});
  action(root,'Cancel enrollment',async()=>{if(!valid())return;await unwrap(db.auth.mfa.unenroll({factorId:f.id}));secret.value='';if(valid())await nxOpenMfa();});
 });
}
async function nxOpenSlowMode(id=server){
 if(!ownsCurrentServer(id))return;const ctx=nxCommunityPanel('Server slow mode',id);if(!ctx)return;const {root,valid}=ctx;
 root.append(el('p','muted','Set the minimum interval between new server-channel messages per member, across this server. Applies to staff too. It does not affect DMs, group chats or message edits. Off by default.'));
 const seconds=await rpc('nx_slow_get',{p_server:id});if(!valid())return;
 const input=nxCommunitySelect(root,'Minimum interval',[[0,'Off'],...[3,5,10,15,30,60].map(n=>[n,n+' seconds'])].map(([v,n])=>[String(v),n]));input.value=String(seconds);
 action(root,'Save slow mode',async()=>{if(!valid())return;await rpc('nx_slow_set',{p_server:id,p_seconds:Number(input.value)});if(valid())dialogError('Slow mode saved.');});
}
async function nxOpenDeletion(){
 if(!user)return;const uid=user.id,d=modal('Account deletion request'),root=el('section','nx-security-panel');d.append(root);const valid=()=>uid===user?.id&&root.isConnected&&$('dialog').open;
 root.append(el('p','muted','Request review of permanent account deletion. This does not delete or disable your account automatically. Server ownership, retained reports and other records may need individual review. You can cancel a pending request.'));
 const s=await rpc('nx_deletion_status',{});if(!valid())return;
 if(s)root.append(el('strong','','Status: '+s.status),el('p','muted','Requested '+new Date(s.requested_at).toLocaleString()));
 if(s&&['pending','reviewing'].includes(s.status))action(root,'Cancel deletion request',async()=>{if(!valid())return;await rpc('nx_deletion_request',{p_action:'cancel'});if(valid())await nxOpenDeletion();});
 else {const c=check(root,'I understand this is a request for manual review, not instant deletion.',false);action(root,'Request account deletion',async()=>{if(!valid())return;if(!c.checked)throw Error('Confirm that you understand the request process.');await rpc('nx_deletion_request',{p_action:'request'});if(valid())await nxOpenDeletion();});}
}
async function nxOpenDeletionQueue(){
 if(!isPlatform())return;const uid=user.id,d=modal('Account deletion requests'),root=el('section','nx-security-panel');d.append(root);const valid=()=>uid===user?.id&&isPlatform()&&root.isConnected&&$('dialog').open;
 root.append(el('p','muted','CEO-only review queue. Closing a request records its closure; it does not delete the account or certify that erasure was completed. Process the request separately before closing.'));
 const rows=await rpc('nx_deletion_queue',{});if(!valid())return;if(!rows.length)root.append(el('p','muted','No open requests.'));
 for(const r of rows){const card=el('div','nx-security-card');card.append(el('strong','',r.username||'Former user'),el('small','muted',r.user_id),el('small','muted',r.status+' · '+new Date(r.requested_at).toLocaleString()));
 if(r.status==='pending')action(card,'Mark reviewing',async()=>{if(!valid())return;await rpc('nx_deletion_review',{p_user:r.user_id,p_status:'reviewing'});if(valid())await nxOpenDeletionQueue();});
 action(card,'Close request record',async()=>{if(!valid()||!confirm('Close this request record? This does not perform deletion.'))return;await rpc('nx_deletion_review',{p_user:r.user_id,p_status:'closed'});if(valid())await nxOpenDeletionQueue();});root.append(card);}
}
// Browser-local personal microphone captions. Never fall back to remote recognition.
let nxCaptionRun=null;
function nxStopCaptions(){const r=nxCaptionRun;nxCaptionRun=null;if(r){try{r.rec.abort();}catch(_){}r.box.remove();for(const n of document.querySelectorAll('[data-nx-caption-inline]'))n.remove();}}
function nxCaptionPrivacy(){if(nxCaptionRun&&(!voice||voice!==nxCaptionRun.v||voice.muted||voice.deafened||nxVP.ptt||document.hidden))nxStopCaptions();}
function nxCaptionMount(room){if(!nxCaptionRun)return;const p=el('p','nx-caption-inline',nxCaptionRun.text.textContent);p.dataset.nxCaptionInline='1';p.setAttribute('aria-live','polite');room.append(p);}
async function nxToggleCaptions(v){
 if(nxCaptionRun){nxStopCaptions();return;}if(voice!==v||v.muted||v.deafened||nxVP.ptt||document.hidden)throw Error('Unmute, disable push-to-talk and keep Nexus visible to use personal captions.');
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R||typeof R.available!=='function')throw Error('This browser does not support on-device speech recognition. No audio was sent.');
 const rec=new R();if(!('processLocally' in rec))throw Error('On-device recognition is unavailable. No audio was sent.');
 const lang=navigator.language||'en-US';const available=await R.available({langs:[lang],processLocally:true});if(available!=='available')throw Error('On-device language recognition is not installed or supported in this browser. No audio was sent.');
 if(voice!==v||v.muted||v.deafened||nxVP.ptt||document.hidden||nxCaptionRun)return;
 rec.processLocally=true;rec.lang=lang;rec.continuous=true;rec.interimResults=true;
 const box=el('aside','nx-caption-box');box.setAttribute('aria-label','Your microphone captions');const text=el('p','','Listening to your microphone only…');text.setAttribute('aria-live','polite');box.append(el('strong','','Personal captions · this device only'),text,btn('Stop captions',nxStopCaptions,'ghost'));document.body.append(box);
 const run={rec,v,box,text};nxCaptionRun=run;nxRefreshCall(v);
 rec.onresult=e=>{if(nxCaptionRun!==run)return;nxCaptionPrivacy();if(nxCaptionRun!==run)return;const out=Array.from(e.results).slice(-3).map(x=>x[0]?.transcript||'').join(' ');text.textContent=out.slice(-500);for(const n of document.querySelectorAll('[data-nx-caption-inline]'))n.textContent=text.textContent;};
 rec.onerror=()=>{if(nxCaptionRun===run){nxStopCaptions();notice('Local captions stopped.');}};rec.onend=()=>{if(nxCaptionRun===run)nxStopCaptions();};
 try{rec.start();}catch(e){nxStopCaptions();throw e;}
}
document.addEventListener('visibilitychange',nxCaptionPrivacy);

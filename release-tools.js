// Combined account and community tools. Database access is checked again by each RPC.
function nxPasswordField(parent,label){const x=field(parent,label,'',128);x.type='password';x.autocomplete='new-password';return x;}
function nxCheckNewPassword(a,b){if(a.length<12||a.length>128)throw Error('Choose a password of 12–128 characters.');if(a!==b)throw Error('Passwords do not match.');}
function nxAccountSecurity(){
 if(!user)return;const uid=user.id,d=modal('Account security');let working=false,lastCode=0;
 const valid=()=>user?.id===uid&&$('dialog').open&&d.isConnected;
 d.append(el('p','muted','Manage your password and signed-in sessions. Never share reset links or verification codes.'));
 const current=nxPasswordField(d,'Current password (if required)');current.autocomplete='current-password';
 const a=nxPasswordField(d,'New password'),b=nxPasswordField(d,'Confirm new password');
 const code=field(d,'Email verification code (if required)','',12);code.autocomplete='one-time-code';code.inputMode='numeric';
 d.append(el('p','muted','If your account requires a verification code for a password change, request one below.')); 
 action(d,'Send verification code',async()=>{
  if(!valid()||working)return;if(Date.now()-lastCode<60000)throw Error('Wait 60 seconds before requesting another code.');
  working=true;try{const r=await db.auth.reauthenticate();if(r.error)throw Error('Could not send a verification code. Check your email settings or try again later.');lastCode=Date.now();if(valid())dialogError('Verification code requested. Check your inbox and spam folder.');}finally{working=false;}
 });
 action(d,'Change password',async()=>{
  if(!valid()||working)return;nxCheckNewPassword(a.value,b.value);working=true;
  try{const attrs={password:a.value};if(current.value)attrs.current_password=current.value;if(code.value.trim())attrs.nonce=code.value.trim();
   const r=await db.auth.updateUser(attrs);if(r.error)throw Error(r.error.message||'Password change failed.');if(!valid())return;current.value=a.value=b.value=code.value='';notice('Password changed.');dialogError('Password updated.');
  }finally{working=false;}
 });
 d.append(el('h3','','Other devices'),el('p','muted','This revokes refresh tokens for other sessions. Their current access tokens may remain valid until they expire.'));
 action(d,'Sign out other sessions',async()=>{if(!valid()||working)return;if(!confirm('Sign out all other sessions and keep this device signed in?'))return;working=true;try{await unwrap(db.auth.signOut({scope:'others'}));if(valid())dialogError('Other sessions revoked.');}finally{working=false;}});
}
// Device retry guidance only: Supabase remains the authority on email delivery.
let nxRecoveryInFlight=false;
function nxRecoveryDelay(error){
 const code=String(error?.code||'');
 if(code==='over_email_send_rate_limit')return {seconds:3600,kind:'email',message:'The email service has reached a sending limit. The retry time is an estimate, not a confirmed reset time.'};
 if(Number(error?.status)===429||code==='over_request_rate_limit')return {seconds:60,kind:'request',message:'Too many requests. Try again after the countdown.'};
 if(Number(error?.status)>=500)return {seconds:0,kind:'error',message:'The authentication service could not process the request. Try later; the Nexus administrator can check Auth logs.'};
 return {seconds:0,kind:'error',message:'Unable to request a reset email. Check your connection or try again later.'};
}
function nxRecoveryTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
function nxInstallAccountRecovery(){
 const email=$('email'), recovery=$('nxForgotPassword');
 if(!recovery)return;
 recovery.addEventListener('click',()=>{
  try{
   const value=email.value.trim();
   if(value&&email.checkValidity())sessionStorage.setItem('nx-recovery-email',value);
   else sessionStorage.removeItem('nx-recovery-email');
  }catch(_){}
 });
}

function nxServerScope(id){return !!user&&view==='server'&&server===id&&!!role();}
async function nxOpenLfg(id=server){
 if(!nxServerScope(id))return;const uid=user.id,token=epoch,d=modal('Find teammates'),root=el('section','nx-release-tools');d.append(root);
 const valid=()=>token===epoch&&uid===user?.id&&root.isConnected&&nxServerScope(id);
 const top=el('div','nx-release-head');top.append(el('div','', 'Team recruitment'),nxIconButton(btn('Create team',()=>nxLfgCreate(id),'primary'),'plus','Create team'),nxIconButton(btn('Refresh teams',()=>guarded(load,dialogError),'ghost'),'refresh','Refresh teams',true));
 const search=field(root,'Filter by game or title','',100),list=el('div','nx-lfg-list');root.prepend(top);root.append(el('p','muted','Visible to members of this Nexus server. Game names are self-reported, not linked to external accounts.'),list);let rows=[],serial=0;
 function render(){if(!valid())return;list.replaceChildren();const q=search.value.trim().toLowerCase();const shown=rows.filter(x=>!q||[x.title,x.game].some(s=>String(s||'').toLowerCase().includes(q)));
 if(!shown.length)list.append(el('p','muted','No matching teams. Create one or try another search.'));
 for(const x of shown){const card=el('article','nx-lfg-card'),meta=el('div','nx-lfg-meta');meta.append(el('span','nx-lfg-game',x.game),el('small','muted',x.closed?'Closed':`${x.joined}/${x.capacity} members`));card.append(meta,el('h3','',x.title),el('p','',x.details),el('small','muted',`${x.username} · Expires ${new Date(x.expires_at).toLocaleString()}`));
 const controls=el('div','nx-release-head');const change=act=>guarded(async()=>{if(!valid())return;await rpc('nx_lfg_action',{p_server:id,p_post:x.id,p_action:act});if(valid())await load();},dialogError);
 if(!x.closed&&x.author!==uid){const join=btn(x.mine?'Leave team':'Join team',async()=>{join.disabled=true;await change(x.mine?'leave':'join');if(join.isConnected)join.disabled=false;},'ghost');join.disabled=!x.mine&&Number(x.joined)>=Number(x.capacity);controls.append(join);}
 if(x.can_close&&!x.closed)controls.append(btn('Close team',()=>{if(confirm('Close this recruitment post?'))return change('close');},'ghost'));
 card.append(controls);list.append(card);}}
 async function load(){const n=++serial;list.replaceChildren(el('p','muted','Loading teams…'));try{const data=await rpc('nx_lfg_list',{p_server:id});if(!valid()||n!==serial)return;rows=Array.isArray(data)?data:[];render();}catch(e){if(valid()&&n===serial){list.replaceChildren(el('p','muted','Unable to load teams. Use refresh to retry.'));dialogError(e);}}}
 search.oninput=render;await load();
}
function nxLfgCreate(id){
 if(!nxServerScope(id))return;const uid=user.id,d=modal('Create team');d.append(el('p','muted','Invite members of this server to join a game. Do not include account passwords or private contact details.'));
 const game=field(d,'Game','',60),title=field(d,'Team title','',100),details=el('textarea');details.maxLength=400;details.setAttribute('aria-label','Team details');d.append(el('label','','Team details'),details);
 const capacity=field(d,'Team size','5',2);capacity.type='number';capacity.min=2;capacity.max=20;capacity.step=1;
 const hours=el('select');hours.setAttribute('aria-label','Expires after');for(const h of [1,3,6,12,24]){const o=el('option','',h+' hour'+(h===1?'':'s'));o.value=String(h);hours.append(o);}d.append(el('label','','Expires after'),hours);
 action(d,'Create team',async()=>{if(user?.id!==uid||!nxServerScope(id)||!d.isConnected)throw Error('Server access changed.');if(!game.value.trim()||title.value.trim().length<3||!Number.isInteger(+capacity.value)||+capacity.value<2||+capacity.value>20)throw Error('Enter a game, title and team size from 2–20.');await rpc('nx_lfg_create',{p_server:id,p_game:game.value.trim(),p_title:title.value.trim(),p_details:details.value.trim(),p_capacity:+capacity.value,p_hours:+hours.value});if(user?.id===uid&&nxServerScope(id))await nxOpenLfg(id);});
 action(d,'Back to teams',()=>nxOpenLfg(id));
}
async function nxOpenPhraseRules(id=server){
 if(!ownsCurrentServer(id))return;const uid=user.id,token=epoch,d=modal('Automatic moderation'),panel=el('section','nx-release-tools');d.append(panel);panel.append(el('p','muted','Loading rules…'));
 const data=await rpc('nx_phrase_rules_get',{p_server:id});if(uid!==user?.id||token!==epoch||!panel.isConnected||!ownsCurrentServer(id))return;
 panel.replaceChildren(el('p','muted','Optional literal phrase matching for new and edited server channel messages. Applies to all senders, including staff. Does not scan attachments, private chats, team posts or separate thread replies. Existing messages are unchanged.'));
 const enabled=check(panel,'Enable phrase filter',!!data?.enabled),phrases=el('textarea');phrases.setAttribute('aria-label','Blocked phrases, one per line');phrases.rows=8;phrases.maxLength=2430;phrases.value=(data?.phrases||[]).join('\n');panel.append(el('label','','Blocked phrases, one per line'),phrases,el('small','muted','Up to 30 phrases, 2–80 characters each. Matches are case-insensitive substrings; short phrases may catch unrelated words.'));
 action(panel,'Save moderation rules',async()=>{if(uid!==user?.id||token!==epoch||!panel.isConnected||!ownsCurrentServer(id))throw Error('Server access changed.');const p=[...new Set(phrases.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))];if(p.length>30||p.some(s=>s.length<2||s.length>80))throw Error('Use up to 30 phrases of 2–80 characters each.');await rpc('nx_phrase_rules_set',{p_server:id,p_enabled:enabled.checked,p_phrases:p});if(panel.isConnected)dialogError('Moderation rules saved.');});
}

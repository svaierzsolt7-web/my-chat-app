// Dedicated password recovery page. Keep the recovery session in memory only.
'use strict';
(async()=>{
 const base="https://ihtitouawwcobnsmhcso.supabase.co", key="sb_publishable_hvDH3_s-ccg6xcnPFtAqfA_s2lL1nm0";
 const status=document.getElementById('status'),confirmButton=document.getElementById('confirm'),form=document.getElementById('reset'),save=document.getElementById('save');
 const q=new URLSearchParams(location.search), f=new URLSearchParams(location.hash.slice(1));
 let hash=f.get('type')==='recovery'&&f.get('token_hash')?f.get('token_hash'):q.get('type')==='recovery'?q.get('token_hash'):null, token=f.get('type')==='recovery'?f.get('access_token'):null;
 history.replaceState(null,'',location.pathname);
 const show=message=>status.textContent=message;
 let ready=false, verifiedId=null;
 const a=document.getElementById('password'),b=document.getElementById('again'),toggle=document.getElementById('showPassword');
 toggle.onclick=()=>{const visible=a.type==='password';a.type=b.type=visible?'text':'password';toggle.textContent=visible?'Hide passwords':'Show passwords';toggle.setAttribute('aria-pressed',String(visible));};
 async function request(path,method,body,bearer){
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),15000);
  try{const res=await fetch(base+'/auth/v1/'+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctl.signal,cache:'no-store',referrerPolicy:'no-referrer'});let data={};try{data=await res.json();}catch{}if(!res.ok){const e=Error('Authentication request failed');e.status=res.status;e.code=String(data.error_code||data.code||'');throw e;}return data;}finally{clearTimeout(timeout);}
 }
 if(q.has('error')||q.has('error_code')||f.has('error')||f.has('error_code')||(!hash&&!token)){show('Recovery link missing or expired. Request a new password reset email from the Nexus login page.');return;}
 show('Continue to verify your recovery link.');confirmButton.hidden=false;
 confirmButton.onclick=async()=>{
  if(confirmButton.disabled)return;confirmButton.disabled=true;
  try{
   if(hash){const result=await request('verify','POST',{token_hash:hash,type:'recovery'});hash=null;if(!result.access_token||!result.user?.id)throw Error('Invalid recovery session');token=result.access_token;}
   if(!token)throw Error('Missing recovery session');const u=await request('user','GET',null,token);if(!u.id)throw Error('Invalid user');
   verifiedId=u.id;ready=true;confirmButton.hidden=true;form.hidden=false;show('Choose a new password.');document.getElementById('password').focus();
  }catch(e){if(e.status===401||e.status===403||e.code==='otp_expired'){show('This recovery link has expired or is no longer valid. Request a new email.');confirmButton.hidden=true;hash=token=null;}else{show(e.status===429?'Too many requests. Wait before retrying.':e.status>=500||!e.status?'Could not reach the recovery service. Try again; if the link was consumed, request a new email.':'Could not verify this link. It may have expired or already been used.');confirmButton.disabled=false;}}
 };
 form.onsubmit=async e=>{
  e.preventDefault();if(!ready||save.disabled)return;
  if(a.value.length<12||a.value.length>128||a.value!==b.value){show('Use 12–128 characters and make sure both passwords match.');return;}
  save.disabled=true;show('Saving your new password…');
  try{
   const result=await request('user','PUT',{password:a.value},token);
   if(result.id!==verifiedId)throw Error('Update not confirmed');
   a.value=b.value='';ready=false;form.hidden=true;
   const revoke=document.getElementById('signOutAll').checked;
   let revoked=false;
   if(revoke){show('Password changed. Signing out other sessions…');try{await request('logout?scope=global','POST',null,token);revoked=true;}catch{}}
   token=null;
   show(revoke?(revoked?'Password changed. All session refresh tokens were revoked. Existing access tokens may remain valid until expiry. Return to Nexus and sign in.':'Password changed successfully, but signing out other sessions could not be confirmed. Sign in and use Account security to sign out other sessions.'):'Password changed successfully. Return to Nexus and sign in with your new password.');
  }catch(e){
   if(e.status===401||e.status===403||e.code==='otp_expired'){ready=false;token=null;a.value=b.value='';form.hidden=true;show('Your recovery session is no longer valid. Request a fresh reset email.');}
   else if(e.status===429)show('Too many requests. Wait before trying again.');
   else if(e.code==='weak_password'||e.code==='same_password'||e.status===422)show('The password was rejected. Choose a different, strong password that meets the account requirements.');
   else show('Password update could not be confirmed. Try signing in with the new password first; if that fails, retry or request a fresh recovery email.');
  }finally{save.disabled=false;}
 };
})();

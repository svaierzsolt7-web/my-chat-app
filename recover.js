// Dedicated password recovery page. Keep the recovery session in memory only.
'use strict';
(async()=>{
 const base="https://ihtitouawwcobnsmhcso.supabase.co", key="sb_publishable_hvDH3_s-ccg6xcnPFtAqfA_s2lL1nm0";
 const status=document.getElementById('status'),confirmButton=document.getElementById('confirm'),form=document.getElementById('reset'),save=document.getElementById('save');
 const link=nxReadEmailLink(location.search,location.hash);
 if(['email','signup'].includes(link.type)&&!link.error&&nxForwardEmailLink())return;
 let hash=link.type==='recovery'&&!link.error?link.tokenHash:null,token=link.type==='recovery'&&!link.error?link.accessToken:null;
 const codeForm=document.getElementById('recoveryCode'),requestForm=document.getElementById('requestRecovery');
 history.replaceState(null,'',location.pathname);
 const show=message=>status.textContent=message;
 let ready=false, verifiedId=null, checking=false;
 const requestEmail=document.getElementById('requestRecoveryEmail'), codeEmail=document.getElementById('recoveryEmail');
 try{const saved=sessionStorage.getItem('nx-recovery-email');sessionStorage.removeItem('nx-recovery-email');if(saved){requestEmail.value=codeEmail.value=saved;}}catch(_){}
 function restoreRequest(){ready=false;token=null;hash=null;verifiedId=null;form.hidden=true;confirmButton.hidden=true;requestForm.hidden=codeForm.hidden=false;}
 const a=document.getElementById('password'),b=document.getElementById('again'),toggle=document.getElementById('showPassword');
 toggle.onclick=()=>{const visible=a.type==='password';a.type=b.type=visible?'text':'password';toggle.textContent=visible?'Hide passwords':'Show passwords';toggle.setAttribute('aria-pressed',String(visible));};
 async function request(path,method,body,bearer){
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),15000);
  try{const res=await fetch(base+'/auth/v1/'+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctl.signal,cache:'no-store',referrerPolicy:'no-referrer'});let data={};try{data=await res.json();}catch{}if(!res.ok){const e=Error('Authentication request failed');e.status=res.status;e.code=String(data.error_code||data.code||'');throw e;}return data;}finally{clearTimeout(timeout);}
 }
 let lastRequest=0;
 requestForm.onsubmit=async e=>{
  e.preventDefault();const button=requestForm.querySelector('button');if(button.disabled||ready||checking)return;
  if(Date.now()-lastRequest<60000){show('Please wait at least 60 seconds before requesting another code.');return;}
  const email=document.getElementById('requestRecoveryEmail').value.trim();button.disabled=true;codeForm.querySelector('button').disabled=true;confirmButton.disabled=true;lastRequest=Date.now();
  try{await request('recover?redirect_to='+encodeURIComponent(new URL('./recover.html',location.href).href),'POST',{email});document.getElementById('recoveryEmail').value=email;show('If an account exists, a reset code has been requested. Check your email and enter the code below.');document.getElementById('recoveryOtp').focus();}
  catch(e){show(e.status===429?'Too many email requests. Try again later.':'Could not request a code. Try again later.');}
  finally{button.disabled=false;codeForm.querySelector('button').disabled=false;confirmButton.disabled=false;}
 };
 async function openReset(){const u=await request('user','GET',null,token);if(!u.id)throw Error('Invalid user');verifiedId=u.id;ready=true;confirmButton.hidden=true;requestForm.hidden=true;codeForm.hidden=true;codeForm.reset();form.hidden=false;show('Choose a new password.');a.focus();}
 codeForm.onsubmit=async e=>{e.preventDefault();const b=codeForm.querySelector('button');if(b.disabled||ready||checking)return;checking=true;b.disabled=true;confirmButton.disabled=true;requestForm.querySelector('button').disabled=true;show('Checking your code…');try{const result=await request('verify','POST',{email:document.getElementById('recoveryEmail').value.trim(),token:document.getElementById('recoveryOtp').value.trim(),type:'recovery'});if(!result.access_token)throw Error('Missing recovery session');token=result.access_token;hash=null;await openReset();}catch(e){token=null;show(e.status===429?'Too many attempts. Try later.':'Could not verify the reset code. Request a fresh email if needed.');}finally{checking=false;b.disabled=false;confirmButton.disabled=false;requestForm.querySelector('button').disabled=false;}};
 if(link.error||(!hash&&!token)){show('Request a reset code above or enter the code from your email.');}else{show('Continue to verify your recovery link.');confirmButton.hidden=false;}
 confirmButton.onclick=async()=>{
  if(confirmButton.disabled||ready||checking)return;checking=true;confirmButton.disabled=true;codeForm.querySelector('button').disabled=true;requestForm.querySelector('button').disabled=true;
  try{
   if(hash){const result=await request('verify','POST',{token_hash:hash,type:'recovery'});hash=null;if(!result.access_token||!result.user?.id)throw Error('Invalid recovery session');token=result.access_token;}
   if(!token)throw Error('Missing recovery session');await openReset();
  }catch(e){if(e.status===401||e.status===403||e.code==='otp_expired'){show('This recovery link has expired or is no longer valid. Request a new email.');confirmButton.hidden=true;hash=token=null;}else{show(e.status===429?'Too many requests. Wait before retrying.':e.status>=500||!e.status?'Could not reach the recovery service. Try again; if the link was consumed, request a new email.':'Could not verify this link. It may have expired or already been used.');confirmButton.disabled=false;}}finally{checking=false;codeForm.querySelector('button').disabled=false;requestForm.querySelector('button').disabled=false;}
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
   if(e.status===401||e.status===403||e.code==='otp_expired'){a.value=b.value='';restoreRequest();show('Your recovery session is no longer valid. Request a fresh reset email.');}
   else if(e.status===429)show('Too many requests. Wait before trying again.');
   else if(e.code==='weak_password'||e.code==='same_password'||e.status===422)show('The password was rejected. Choose a different, strong password that meets the account requirements.');
   else show('Password update could not be confirmed. Try signing in with the new password first; if that fails, retry or request a fresh recovery email.');
  }finally{save.disabled=false;}
 };
})();

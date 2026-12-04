// Dedicated password recovery page. Keep the recovery session in memory only.
'use strict';
(async()=>{
 const base="https://ihtitouawwcobnsmhcso.supabase.co", key="sb_publishable_hvDH3_s-ccg6xcnPFtAqfA_s2lL1nm0";
 const status=document.getElementById('status'),confirmButton=document.getElementById('confirm'),form=document.getElementById('reset'),save=document.getElementById('save');
 const q=new URLSearchParams(location.search), f=new URLSearchParams(location.hash.slice(1));
 let hash=f.get('type')==='recovery'&&f.get('token_hash')?f.get('token_hash'):q.get('type')==='recovery'?q.get('token_hash'):null, token=f.get('type')==='recovery'?f.get('access_token'):null;
 history.replaceState(null,'',location.pathname);
 const show=message=>status.textContent=message;
 let ready=false;
 async function request(path,method,body,bearer){
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),15000);
  try{const res=await fetch(base+'/auth/v1/'+path,{method,headers:{apikey:key,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctl.signal,cache:'no-store',referrerPolicy:'no-referrer'});let data={};try{data=await res.json();}catch{}if(!res.ok)throw Error('Authentication request failed');return data;}finally{clearTimeout(timeout);}
 }
 if(q.has('error')||q.has('error_code')||f.has('error')||f.has('error_code')||(!hash&&!token)){show('Recovery link missing or expired. Request a new password reset email from the Nexus login page.');return;}
 show('Continue to verify your recovery link.');confirmButton.hidden=false;
 confirmButton.onclick=async()=>{
  if(confirmButton.disabled)return;confirmButton.disabled=true;
  try{
   if(hash){const result=await request('verify','POST',{token_hash:hash,type:'recovery'});hash=null;if(!result.access_token||!result.user?.id)throw Error('Invalid recovery session');token=result.access_token;}
   if(!token)throw Error('Missing recovery session');const u=await request('user','GET',null,token);if(!u.id)throw Error('Invalid user');
   ready=true;confirmButton.hidden=true;form.hidden=false;show('Choose a new password.');document.getElementById('password').focus();
  }catch{show('Could not verify this link. It may be expired or already used; request a new email if retrying fails.');confirmButton.disabled=false;}
 };
 form.onsubmit=async e=>{
  e.preventDefault();if(!ready||save.disabled)return;
  const a=document.getElementById('password'),b=document.getElementById('again');
  if(a.value.length<12||a.value.length>128||a.value!==b.value){show('Use 12–128 characters and make sure both passwords match.');return;}
  save.disabled=true;
  try{const result=await request('user','PUT',{password:a.value},token);if(!result.id)throw Error('Update not confirmed');a.value=b.value='';token=null;ready=false;form.hidden=true;show('Password changed successfully. Return to Nexus and sign in with your new password.');}catch{show('Password update failed. Try again or request a new reset link.');}finally{save.disabled=false;}
 };
})();

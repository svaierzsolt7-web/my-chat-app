'use strict';
(()=>{
 const $=id=>document.getElementById(id),button=$('confirm'),form=$('verifyCode');
 const link=nxReadEmailLink(location.search,location.hash);
 if(link.type==='recovery'&&!link.error&&nxForwardEmailLink())return;
 history.replaceState(null,'',location.pathname);
 const show=(state,title,detail)=>{$('symbol').dataset.state=state;$('symbol').textContent=state==='success'?'✓':state==='error'?'!':'…';$('heading').textContent=title;$('detail').textContent=detail;};
 let busy=false;
 async function request(path,method,body,token){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
  try{const res=await fetch('https://ihtitouawwcobnsmhcso.supabase.co/auth/v1/'+path,{method,headers:{apikey:'sb_publishable_hvDH3_s-ccg6xcnPFtAqfA_s2lL1nm0','Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:ctl.signal,cache:'no-store',referrerPolicy:'no-referrer'});const data=await res.json();if(!res.ok){const e=Error('Verification failed');e.status=res.status;throw e;}return data;}finally{clearTimeout(timer);}
 }
 async function verify(work){
  if(busy)return;busy=true;button.disabled=form.querySelector('button').disabled=true;
  show('pending','Verifying your email','Checking your confirmation securely.');
  try{const user=await work();if(!user?.id||!user.email_confirmed_at)throw Error('Not confirmed');form.reset();form.hidden=button.hidden=true;show('success','Email verified!','Returning to Nexus. Log in with your email and password.');setTimeout(()=>location.replace('./index.html'),1000);}
  catch(e){show('error','Could not verify email',e.status===429?'Too many attempts. Try again later.':'The link or code may be expired or invalid. Request another email, or try signing in if already verified.');}
  finally{busy=false;button.disabled=form.querySelector('button').disabled=false;}
 }
 form.onsubmit=e=>{e.preventDefault();return verify(async()=> (await request('verify','POST',{email:$('codeEmail').value.trim(),token:$('emailCode').value.trim(),type:'email'})).user);};
 if(!link.error&&['email','signup'].includes(link.type)&&link.tokenHash){button.hidden=false;button.onclick=()=>verify(async()=> (await request('verify','POST',{token_hash:link.tokenHash,type:'email'})).user);show('pending','Confirm your email','Press Confirm my email to finish.');}
 else if(!link.error&&['email','signup'].includes(link.type)&&link.accessToken){verify(()=>request('user','GET',null,link.accessToken));}
 else show(link.error?'error':'pending',link.error?'Verification link unavailable':'Verify your email','Enter the code from your confirmation email, or return to Nexus and request a new code.');
})();

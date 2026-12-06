/* Email callbacks remain separate from the normal persisted login session. */
function nxReadEmailLink(search,hash){
 const q=new URLSearchParams(search),f=new URLSearchParams(hash.replace(/^#/,''));
 const conflict=q.has('type')&&f.has('type')&&q.get('type')!==f.get('type');
 return {type:f.get('type')||q.get('type')||'',error:conflict?'invalid_link':f.get('error_code')||q.get('error_code')||f.get('error')||q.get('error')||'',tokenHash:f.get('token_hash')||q.get('token_hash')||'',accessToken:f.get('access_token')||'',code:q.get('code')||f.get('code')||''};
}
function nxEmailDestination(l){return l.type==='recovery'?'recover.html':['email','signup'].includes(l.type)||l.error||l.code?'verify.html':'';}
function nxEmailFragment(l){const p=new URLSearchParams();for(const [k,v] of Object.entries({type:l.type,error_code:l.error,token_hash:l.tokenHash,access_token:l.accessToken,code:l.code}))if(v)p.set(k,v);return p.toString();}
function nxForwardEmailLink(){
 const l=nxReadEmailLink(location.search,location.hash),dest=nxEmailDestination(l);
 if(!dest||!(l.error||l.tokenHash||l.accessToken||l.code))return false;
 const next=new URL('./'+dest,location.href);next.hash=nxEmailFragment(l);
 history.replaceState(null,'',location.pathname);location.replace(next.href);return true;
}

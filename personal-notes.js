'use strict';
function nxPersonalNotes(){
 if(!user?.id)return;const id=user.id,key='nx-personal-notes:'+id,d=modal('Personal notes');
 d.append(el('p','muted','Stored on this browser only, not encrypted or synced. Avoid confidential information on shared devices.'));
 const input=el('textarea');input.maxLength=20000;input.rows=12;input.setAttribute('aria-label','Personal notes');
 const status=el('p','muted');status.setAttribute('role','status');try{input.value=localStorage.getItem(key)||'';}catch{status.textContent='Local storage unavailable.';}
 d.append(input,status);
 action(d,'Save notes',()=>{if(user?.id!==id)return;try{localStorage.setItem(key,input.value);status.textContent='Saved on this device.';}catch{status.textContent='Could not save notes.';}});
 action(d,'Download notes',()=>{if(user?.id!==id)return;const url=URL.createObjectURL(new Blob([input.value],{type:'text/plain;charset=utf-8'}));const link=el('a');link.href=url;link.download='nexus-notes.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);});
}

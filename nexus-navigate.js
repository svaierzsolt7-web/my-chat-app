
/* Quick navigation uses only current authorized membership and contact lists. */
(() => {
 'use strict';
 function rows(){
  if(!user)return [];
  return [
   ...servers.filter(s=>!s.suspended&&memberships.some(m=>m.server_id===s.id)).map(s=>({key:'server:'+s.id,id:s.id,label:s.name,kind:'Server',icon:'hash'})),
   ...friends.filter(f=>f.state==='accepted').map(f=>({key:'dm:'+f.id,id:f.id,label:friendProfile(f).username,kind:'Friend',icon:'chat'})),
   ...nxGroups.filter(g=>g.state==='joined').map(g=>({key:'group:'+g.id,id:g.id,label:g.name,kind:'Group',icon:'people'}))
  ];
 }
 function storeKey(uid){return 'nexus.quick.favorites.'+uid;}
 function favorites(uid){
  try{const v=JSON.parse(localStorage.getItem(storeKey(uid))||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'&&/^(server|dm|group):[0-9a-f-]{36}$/i.test(x)).slice(0,100):[]);}catch{return new Set();}
 }
 function hasDraft(){return !!($('message')?.value.trim()||$('nxGroupInput')?.value.trim()||replyDraft||nxGroupReply||nxFileDraft||pendingImageData||nxRecording||uploadProcessing||nxFileSending||dmSending||nxGroupBusy);}
 function open(){
  if(!user||$('app').hidden||$('dialog').open)return;
  const uid=user.id,token=epoch,d=modal('Quick switch'),root=el('section','nx-switch-panel');
  d.append(root);
  const valid=()=>root.isConnected&&$('dialog').open&&uid===user?.id&&token===epoch;
  const search=el('input');search.placeholder='Find a server, friend or group';search.setAttribute('aria-label','Find a conversation');
  const list=el('div','nx-switch-list');const info=el('p','muted','Star the places you use most. Favourites are saved on this device. Ctrl / Command + K opens Quick switch.');
  const status=el('p','muted');status.setAttribute('role','status');
  let only=false,stars=favorites(uid);
  const filter=btn('Favourites only',()=>{only=!only;filter.setAttribute('aria-pressed',String(only));render();},'ghost');filter.setAttribute('aria-pressed','false');
  root.append(info,search,filter,status,list);
  function render(){
   if(!valid())return;
   const q=search.value.trim().toLowerCase();
   const items=rows().filter(r=>(!only||stars.has(r.key))&&(r.label+' '+r.kind).toLowerCase().includes(q)).sort((a,b)=>Number(stars.has(b.key))-Number(stars.has(a.key))||a.label.localeCompare(b.label));
   list.replaceChildren();status.textContent=items.length+' available';
   for(const r of items.slice(0,100)){
    const line=el('div','nx-switch-row');
    const target=btn('',()=>guarded(async()=>{
     if(!valid()||!rows().some(x=>x.key===r.key))return;
     if(hasDraft()){status.textContent='Finish or save your current draft or upload before switching.';return;}
     $('dialog').close();
     if(r.kind==='Server')await openServer(r.id);else if(r.kind==='Friend')await openDM(r.id);else await nxOpenGroup(r.id);
    }),'nx-switch-target');target.append(nxUiIcon(r.icon),el('span','',r.label),el('small','muted',r.kind));
    const star=btn(stars.has(r.key)?'★':'☆',()=>{
     if(!valid())return;
     if(stars.has(r.key))stars.delete(r.key);else {if(stars.size>=100){status.textContent='Maximum 100 favourites.';return;}stars.add(r.key);}
     try{localStorage.setItem(storeKey(uid),JSON.stringify([...stars]));}catch{status.textContent='Unable to save favourites on this device.';return;}
     render();
    },'nx-switch-star');star.setAttribute('aria-pressed',String(stars.has(r.key)));star.setAttribute('aria-label',(stars.has(r.key)?'Remove favourite ':'Add favourite ')+r.label);
    line.append(target,star);list.append(line);
   }
   if(!items.length)list.append(el('p','muted','No matching conversations.'));
  }
  search.oninput=render;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('.nx-switch-target')?.click();}};
  render();search.focus();
 }
 function install(){
  const anchor=$('nxInbox');if(!anchor||$('nxQuickSwitch'))return;
  const b=nxIconButton(btn('Quick switch',open,'nx-tool'),'eye','Quick switch',true);b.id='nxQuickSwitch';anchor.before(b);
  // A rail entry remains available even when mobile toolbar controls are compacted.
  const rail=document.querySelector('.nx-rail-home');
  if(rail){const rb=nxIconButton(btn('Quick switch',()=>{closeSidebar();open();}),'eye','Quick switch');rb.id='nxQuickSwitchRail';rail.append(rb);}
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&user&&!$('app').hidden&&!$('dialog').open){e.preventDefault();open();}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

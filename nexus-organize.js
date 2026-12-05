/* Pointer-based organisation. Server folders are local; channel layout writes are atomic and permission checked. */
(() => {
'use strict';
const ids=()=>[...$('servers').querySelectorAll('[data-nx-server-id]')].map(n=>n.dataset.nxServerId);
const activeChannels=()=>channels.filter(c=>!c.archived);
function moveItem(order,source,target,after){
 const next=order.filter(x=>x!==source);const i=next.indexOf(target);
 if(i<0)return [...next,source];next.splice(i+(after?1:0),0,source);return next;
}
function serverDrop(source,target,zone){
 const order=ids();if(!order.includes(source))return;
 const o=nxOrganization();o.order=order;
 if(zone==='ungroup'){delete o.assign[source];o.order=moveItem(order,source,null,false);}
 else if(zone==='folder'){
  if(!o.folders.some(f=>f.id===target))return;
  o.assign[source]=target;o.closed=o.closed.filter(i=>i!==target);
 }else{
  if(source===target||!order.includes(target))return;
  let f=o.folders.find(f=>f.id===o.assign[target]);
  if(zone==='group'){
   if(!f){if(o.folders.length>=20)throw Error('Maximum 20 folders.');const name=prompt('Name your server folder','New folder');if(name===null)return;f={id:crypto.randomUUID(),name:name.trim().slice(0,30)||'New folder'};o.folders.push(f);o.assign[target]=f.id;}
   o.assign[source]=f.id;o.closed=o.closed.filter(i=>i!==f.id);
  }else{
   if(f)o.assign[source]=f.id;else delete o.assign[source];
   o.order=moveItem(order,source,target,zone==='after');
  }
 }
 nxSaveOrganization(o);drawRail();
}
let channelBusy=false;
function channelPlan(source,target,zone,category){
 const rows=activeChannels().map(c=>({id:c.id,category:c.category,position:c.position}));
 const current=rows.find(c=>c.id===source);if(!current)return null;
 const next=rows.filter(c=>c.id!==source);
 if(zone==='category'){
  current.category=category;
  let i=-1;for(let j=0;j<next.length;j++)if(next[j].category===category)i=j;
  next.splice(i<0?next.length:i+1,0,current);
 }else{
  const i=next.findIndex(c=>c.id===target);if(i<0)return null;
  current.category=next[i].category;next.splice(i+(zone==='after'?1:0),0,current);
 }
 // Keep each category contiguous. Category order follows its first appearance.
 const grouped=new Map();for(const c of next){if(!grouped.has(c.category))grouped.set(c.category,[]);grouped.get(c.category).push(c);}
 const original=new Map(activeChannels().map(c=>[c.id,c]));
 return [...grouped.values()].flat().map((c,i)=>({id:c.id,category:c.category,position:i,old_category:original.get(c.id).category,old_position:original.get(c.id).position}));
}
async function channelDrop(source,target,zone,category){
 if(channelBusy||view!=='server'||!manager())return;
 const sid=server,uid=user.id,token=epoch;
 if(zone==='category'&&(!category||category.length>60||category.trim().toLowerCase()==='archived'))throw Error('Choose a valid category name.');
 const plan=channelPlan(source,target,zone,category);if(!plan)return;
 channelBusy=true;try{
  await rpc('nx_reorder_channels',{p_server:sid,p_rows:plan});
  if(uid===user?.id&&token===epoch&&server===sid){await loadServer(true);drawSidebar();}
 }finally{channelBusy=false;}
}
function editor(){
 if(!user||view!=='server'||!manager())return;
 const sid=server,uid=user.id,token=epoch,d=modal('Organise channels'),root=el('section','nx-channel-organizer');d.append(root);
 const valid=()=>root.isConnected&&$('dialog').open&&user?.id===uid&&epoch===token&&server===sid&&manager();
 const list=el('div','nx-channel-organize-list');root.append(el('p','muted','Move channels between categories or use up and down. Changes apply to everyone. Archived channels are excluded.'),list);
 async function apply(source,target,zone,category){if(!valid())return;await channelDrop(source,target,zone,category);if(valid())render();}
 function render(){list.replaceChildren();const rows=activeChannels(),cats=[...new Set(rows.map(c=>c.category))];for(const c of rows){
  const line=el('div','nx-channel-organize-entry');line.append(el('strong','',c.name));
  const select=el('select');select.setAttribute('aria-label','Category for '+c.name);
  for(const cat of cats){const o=el('option','',cat);o.value=cat;select.append(o);}const add=el('option','','New category…');add.value='__nx_new__';select.append(add);select.value=c.category;
  select.onchange=()=>guarded(async()=>{let cat=select.value;if(cat==='__nx_new__')cat=prompt('New category name','');if(cat===null||!cat.trim()){select.value=c.category;return;}try{await apply(c.id,null,'category',cat.trim());}catch(e){select.value=c.category;throw e;}},dialogError);
  const peers=rows.filter(x=>x.category===c.category),i=peers.findIndex(x=>x.id===c.id);
  const up=btn('↑',()=>guarded(()=>apply(c.id,peers[i-1]?.id,'before'),dialogError)),down=btn('↓',()=>guarded(()=>apply(c.id,peers[i+1]?.id,'after'),dialogError));up.disabled=i===0;down.disabled=i===peers.length-1;up.setAttribute('aria-label','Move '+c.name+' up');down.setAttribute('aria-label','Move '+c.name+' down');line.append(select,up,down);list.append(line);
 }}
 render();
}
let drag=null,suppressUntil=0;
function clean(){if(!drag)return;clearTimeout(drag.timer);cancelAnimationFrame(drag.raf);drag.source?.classList.remove('nx-drag-source');drag.highlight?.classList.remove('nx-drop-before','nx-drop-after','nx-drop-group');drag.ghost?.remove();drag.zoneEl?.remove();document.documentElement.classList.remove('nx-organizing');drag=null;}
function locate(x,y,d){
 const n=document.elementFromPoint(x,y);if(!n)return null;
 if(d.kind==='server'){
  if(n.closest('#nxUngroupDrop'))return {el:$('nxUngroupDrop'),zone:'ungroup'};
  const b=n.closest('#servers [data-nx-server-id]');if(b&&b!==d.source){const r=b.getBoundingClientRect(),rel=(y-r.top)/r.height;return {el:b,id:b.dataset.nxServerId,zone:rel<.28?'before':rel>.72?'after':'group'};}
  const folder=n.closest('#servers .nx-server-folder>summary');if(folder)return {el:folder,id:folder.parentElement.dataset.nxFolderId,zone:'folder'};
 }else{
  const row=n.closest('#sideBody [data-nx-channel-id]');if(row&&row!==d.source&&activeChannels().some(c=>c.id===row.dataset.nxChannelId)){const r=row.getBoundingClientRect();return {el:row,id:row.dataset.nxChannelId,zone:y<r.top+r.height/2?'before':'after'};}
  const cat=n.closest('#sideBody .nx-channel-category>summary');if(cat&&cat.parentElement.dataset.nxCategory!=='Archived')return {el:cat,zone:'category',category:cat.parentElement.dataset.nxCategory};
 }
 return null;
}
function paint(d){
 if(d!==drag||!d.active)return;
 if(!d.source.isConnected||d.uid!==user?.id||d.epoch!==epoch){clean();return;}
 const {x,y}=d;d.ghost.style.transform='translate('+Math.round(x+12)+'px,'+Math.round(y+12)+'px)';
 const hit=locate(x,y,d);
 d.highlight?.classList.remove('nx-drop-before','nx-drop-after','nx-drop-group');d.highlight=hit?.el;d.hit=hit;
 if(hit)hit.el.classList.add(hit.zone==='before'?'nx-drop-before':hit.zone==='after'?'nx-drop-after':'nx-drop-group');
 const box=d.scroll.getBoundingClientRect();if(y<box.top+35)d.scroll.scrollTop-=7;else if(y>box.bottom-35)d.scroll.scrollTop+=7;
 d.raf=requestAnimationFrame(()=>paint(d));
}
function begin(d){
 if(drag!==d||!d.source.isConnected)return;d.active=true;d.source.classList.add('nx-drag-source');document.documentElement.classList.add('nx-organizing');
 d.ghost=el('div','nx-drag-ghost',d.label);document.body.append(d.ghost);
 if(d.kind==='server'){d.zoneEl=el('div','nx-ungroup-drop','Drop here to ungroup');d.zoneEl.id='nxUngroupDrop';$('servers').after(d.zoneEl);}
 paint(d);
}
document.addEventListener('pointerdown',e=>{
 if(drag||!user||e.button!==0||$('dialog').open)return;
 const icon=e.target.closest('#servers [data-nx-server-id]'),handle=e.target.closest('[data-nx-channel-grab]');
 const source=icon||handle?.closest('[data-nx-channel-id]');if(!source||(!icon&&(!manager()||view!=='server')))return;
 const d={kind:icon?'server':'channel',source,id:icon?source.dataset.nxServerId:source.dataset.nxChannelId,label:icon?source.getAttribute('aria-label'):channels.find(c=>c.id===source.dataset.nxChannelId)?.name,pointer:e.pointerId,uid:user.id,epoch,server,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,lastY:e.clientY,scroll:icon?source.closest('.rail'):$('sideBody'),active:false,touch:e.pointerType!=='mouse',scrolling:false};
 if(!d.scroll)return;drag=d;
 if(d.touch)d.timer=setTimeout(()=>begin(d),350);
},true);
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.pointer)return;d.x=e.clientX;d.y=e.clientY;
 const distance=Math.hypot(d.x-d.startX,d.y-d.startY);
 if(!d.active&&distance>9){clearTimeout(d.timer);if(!d.touch)begin(d);else d.scrolling=true;}
 if(d.scrolling){d.scroll.scrollTop+=d.lastY-d.y;d.lastY=d.y;e.preventDefault();return;}
 if(d.active)e.preventDefault();
},{capture:true,passive:false});
document.addEventListener('pointerup',e=>{
 const d=drag;if(!d||e.pointerId!==d.pointer)return;
 const hit=d.active?locate(e.clientX,e.clientY,d):null;
 if(d.active||d.scrolling)suppressUntil=Date.now()+450;
 clean();if(!hit||d.uid!==user?.id||d.epoch!==epoch)return;
 e.preventDefault();e.stopPropagation();
 if(d.kind==='server')guarded(()=>serverDrop(d.id,hit.id,hit.zone));
 else if(view==='server'&&server===d.server)guarded(()=>channelDrop(d.id,hit.id,hit.zone,hit.category));
},true);
document.addEventListener('pointercancel',clean,true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('#servers [data-nx-server-id],[data-nx-channel-grab]'))e.preventDefault();},true);
document.addEventListener('click',e=>{if(Date.now()<suppressUntil&&e.target.closest('#servers,#sideBody,#nxUngroupDrop')){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){clean();e.preventDefault();}});
window.addEventListener('blur',clean);
function decorate(){
 if(drag)clean();if(!user||view!=='server'||!manager())return;
 const host=$('sideBody'),tool=nxIconButton(btn('Organise channels',editor,'nav'),'folder','Organise channels');host.prepend(tool);
 for(const row of host.querySelectorAll('[data-nx-channel-id]')){
  if(!activeChannels().some(c=>c.id===row.dataset.nxChannelId))continue;
  const h=btn('⠿',editor,'nx-channel-grab');h.dataset.nxChannelGrab='1';h.title='Hold and drag to move channel; tap for organisation controls';h.setAttribute('aria-label','Move channel '+(channels.find(c=>c.id===row.dataset.nxChannelId)?.name||''));row.append(h);
 }
}
function install(){
 const prior=drawSidebar;drawSidebar=function(){prior();decorate();};
 const rail=drawRail;drawRail=function(){if(drag)clean();rail();};
 if(user){drawRail();drawSidebar();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

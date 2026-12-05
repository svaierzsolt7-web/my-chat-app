// V15 — original media library; optional, separately configured KLIPY search.
'use strict';
const NX_KLIPY_UI_ENABLED=false; // Enable only after provider setup and verification.
function nxKlipyMediaUrl(value){return typeof value==='string'&&value.length<=1000&&/^https:\/\/static[12]?\.klipy\.com\/[A-Za-z0-9_/-]+\.(gif|webp|jpg|png)$/i.test(value)?value:null;}
function nxMediaHistory(rows,key,limit=30){return [key,...(Array.isArray(rows)?rows:[]).filter(x=>typeof x==='string'&&x!==key)].slice(0,limit);}
function nxMediaFilter(items,kind,query,mode,history){const q=String(query||'').trim().toLowerCase(),keys=Array.isArray(history)?history:[];return items.filter(x=>(kind==='all'||x.kind===kind)&&(!q||x.name.toLowerCase().includes(q))&&(mode==='all'||keys.includes(x.kind+':'+x.name))).sort((a,b)=>mode==='recent'?keys.indexOf(a.kind+':'+a.name)-keys.indexOf(b.kind+':'+b.name):0);}
function nxMediaHub(kind,active,choose,upload){
 if(!active())return;const uid=user.id,d=modal('GIFs and stickers'),key=x=>x.kind+':'+x.name;
 const still=()=>active()&&uid===user?.id&&$('dialog').open&&$('dialogTitle').textContent==='GIFs and stickers';
 let mode='all',fav=nxReadLocal('media-favourites',uid,[]),recent=nxReadLocal('media-recent',uid,[]);
 fav=Array.isArray(fav)?fav.filter(x=>typeof x==='string').slice(0,100):[];recent=Array.isArray(recent)?recent.filter(x=>typeof x==='string').slice(0,30):[];
 const tabs=el('div','nx-media-tabs'),filters=el('div','nx-media-tabs'),q=el('input'),grid=el('div','nx-media-grid'),status=el('p','muted');
 q.type='search';q.maxLength=80;q.placeholder='Search Nexus GIFs and stickers';q.setAttribute('aria-label',q.placeholder);
 const save=(type,rows)=>{try{nxWriteLocal(type,uid,rows);}catch{status.textContent='Device storage unavailable; changes are temporary.';}};
 function render(){if(!still())return;tabs.replaceChildren();filters.replaceChildren();grid.replaceChildren();
 for(const [k,label] of [['all','All'],['gif','GIFs'],['png','Stickers']])tabs.append(btn(label,()=>{kind=k;render();},kind===k?'primary':'ghost'));
 for(const [k,label] of [['all','Library'],['favourite','Favourites'],['recent','Recent']])filters.append(btn(label,()=>{mode=k;render();},mode===k?'primary':'ghost'));
 for(const item of nxMediaFilter(nxMediaLibrary,kind,q.value,mode,mode==='recent'?recent:fav)){const wrap=el('div'),b=btn('',()=>{if(!still())return;if(choose(item)!==false){recent=nxMediaHistory(recent,key(item));save('media-recent',recent);}},'nx-media-item'),img=el('img');img.src=item.data;img.alt=item.name;img.loading='lazy';b.append(img,el('span','',item.name));const saved=fav.includes(key(item)),star=btn(saved?'★ Favourite':'☆ Favourite',()=>{if(!still())return;fav=saved?fav.filter(x=>x!==key(item)):nxMediaHistory(fav,key(item),100);save('media-favourites',fav);render();},'ghost');star.setAttribute('aria-pressed',String(saved));wrap.append(b,star);grid.append(wrap);}
 if(!grid.childNodes.length)grid.append(el('p','muted','No matching items.'));
 }
 q.addEventListener('input',render);d.append(tabs,filters,q,el('p','muted','Original Nexus media. Favourites and recent selections stay on this device.'),status,grid);
 if(NX_KLIPY_UI_ENABLED)action(d,'Search online GIFs and stickers',()=>{if(still())nxOpenKlipy(active,()=>nxMediaHub(kind,active,choose,upload));});else d.append(el('p','muted','Online GIF search is temporarily unavailable. Use the original library, custom stickers or upload your own media.'));action(d,'Upload your own GIF or image',()=>{if(still())upload();});render();
}
function nxKlipyBrand(root,onReady,onMissing){const brand=el('div'),img=el('img');img.alt='KLIPY';img.style.maxWidth='96px';img.style.maxHeight='32px';brand.append(img,el('small','muted','Powered by KLIPY'));root.append(brand);img.onload=()=>onReady?.();img.onerror=()=>{img.remove();onMissing?.();};img.src='./klipy-logo.svg';}
function nxShowKlipyPreview(url){if(!NX_KLIPY_UI_ENABLED){notice('Online media is temporarily unavailable. You can open the original link yourself.');return;}const safe=nxKlipyMediaUrl(url);if(!safe)return;const d=modal('External media preview');d.append(el('p','muted','Loading contacts KLIPY and reveals your network address to its media host. The file is not copied into Nexus storage.'));const gate=btn('Load image from KLIPY',()=>{gate.disabled=true;nxKlipyBrand(d,()=>{if(!$('dialog').open||$('dialogTitle').textContent!=='External media preview')return;const img=el('img');img.alt='KLIPY GIF or sticker';img.style.maxWidth='100%';img.style.maxHeight='360px';img.referrerPolicy='no-referrer';img.src=safe;d.append(img);},()=>d.append(el('p','muted','Provider attribution is not configured. Use the original message link.')));});d.append(gate);}
function nxOpenKlipy(active,back){
 if(!NX_KLIPY_UI_ENABLED)return;
 const c=nxMContext(),uid=user?.id,token=epoch;if(!c||!active()||!uid)return;
 const d=modal('Online GIFs and stickers'),still=()=>active()&&uid===user?.id&&token===epoch&&nxMMatches(c)&&$('dialog').open&&$('dialogTitle').textContent==='Online GIFs and stickers';
 const q=el('input'),kind=el('select'),status=el('p','muted'),grid=el('div','nx-media-grid');q.type='search';q.placeholder='Search KLIPY';q.maxLength=100;q.setAttribute('aria-label','Search KLIPY');
 for(const [value,label] of [['gifs','GIFs'],['stickers','Stickers']]){const opt=el('option','',label);opt.value=value;kind.append(opt);}kind.setAttribute('aria-label','Media type');
 let ready=false,busy=false;
 const search=btn('Search / trending',async()=>{if(!still()||!ready||busy)return;busy=true;search.disabled=true;grid.replaceChildren();status.textContent='Searching…';try{
 const result=await db.functions.invoke('nexus-klipy',{body:{kind:kind.value,q:q.value.trim()}});
 if(!still())return;if(result.error){const code=result.error.context?.status;throw Error(code===429?'Search quota reached. Try again later.':code===503||code===404?'Online media is not configured yet. Use the Nexus library.':'Online search unavailable. Check the provider function and authentication.');}
 if(!Array.isArray(result.data?.items))throw Error('Unexpected provider response.');
 for(const item of result.data.items){const safe=nxKlipyMediaUrl(item.url),preview=nxKlipyMediaUrl(item.preview);if(!safe||!preview)continue;const b=btn('',()=>{if(!still()||!nxMWritable(c))return;const input=$(c.kind==='group'?'nxGroupInput':'message');if(!input||input.disabled)return;const value=(input.value?input.value+'\n':'')+safe+'\nPowered by KLIPY'+(item.attribution?' · '+String(item.attribution).slice(0,100):'');if(value.length>input.maxLength){status.textContent='Shorten your draft first.';return;}input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));$('dialog').close();input.focus();},'nx-media-item');const img=el('img');img.src=preview;img.alt=String(item.title||'Media');img.loading='lazy';img.referrerPolicy='no-referrer';b.append(img,el('span','',img.alt),el('small','muted',item.attribution||'KLIPY · insert link'));grid.append(b);}
 status.textContent=grid.childNodes.length?'Select an item to insert its link into your draft, then send.':'No results.';
 }catch(e){if(still())status.textContent=e.message||'Search failed.';}finally{busy=false;if(still())search.disabled=!ready;}},'primary');
 search.disabled=true;d.append(el('p','muted','Search sends your query and a pseudonymous identifier to KLIPY. Images load directly from its servers. Shared links are not copied into Nexus file storage. The high content filter is requested.'));
 nxKlipyBrand(d,()=>{ready=true;search.disabled=false;status.textContent='Search or leave the field empty for trending.';},()=>{status.textContent='Online media awaits provider configuration and official attribution. The original library still works.';});
 d.append(kind,q,search,status,grid);action(d,'Back to Nexus library',()=>{if(still())back();});
}

/* Profile appearance is loaded on demand, outside message and member queries. */
const NX_COSMETIC_DEFAULTS = Object.freeze({banner:'',animated_avatar:'',gradient:'default',frame:'none',nameplate:'none',effect:'none'});
const NX_COSMETIC_CHOICES = {
 gradient:[['default','Profile color'],['aurora','Aurora'],['ember','Ember'],['ocean','Deep ocean'],['midnight','Midnight']],
 frame:[['none','None'],['orbit','Orbit'],['prism','Prism'],['halo','Halo']],
 nameplate:[['none','None'],['violet','Violet'],['ocean','Ocean'],['ember','Ember']],
 effect:[['none','None'],['starlight','Starlight'],['aurora','Aurora glow'],['pulse','Pulse']]
};
const NX_CEO_STYLES={gradient:[['ceo_nebula','CEO · Nebula'],['ceo_gold','CEO · Royal gold']],frame:[['ceo_orbit','CEO · Celestial orbit'],['ceo_flare','CEO · Solar flare'],['ceo_royal','CEO · Royal pulse']],nameplate:[['ceo_gold','CEO · Royal gold'],['ceo_nebula','CEO · Nebula']],effect:[['ceo_constellation','CEO · Constellation'],['ceo_radiance','CEO · Radiance']]};
function nxCosmeticChoices(key,id){return [...NX_COSMETIC_CHOICES[key],...(id===PLATFORM_OWNER?NX_CEO_STYLES[key]:[])];}
const nxCosmeticRequests = new Map();
function nxCosmeticImage(v,kind) {
 return typeof v==='string' && v.length<=(kind==='banner'?120000:100000) && (kind==='banner'? /^data:image\/(jpeg|gif);base64,[A-Za-z0-9+/]+={0,2}$/ : /^data:image\/gif;base64,[A-Za-z0-9+/]+={0,2}$/).test(v);
}
function nxCosmeticClean(data,id) {
 const out={...NX_COSMETIC_DEFAULTS};
 for(const k of Object.keys(NX_COSMETIC_CHOICES))if(nxCosmeticChoices(k,id).some(x=>x[0]===data?.[k]))out[k]=data[k];
 for(const k of ['banner','animated_avatar'])if(nxCosmeticImage(data?.[k],k))out[k]=data[k];
 return out;
}
function nxCosmeticsGet(id) {
 const key=epoch+':'+user?.id+':'+id;
 if(nxCosmeticRequests.has(key))return nxCosmeticRequests.get(key);
 const request=rpc('nx_cosmetics_get',{p_user:id}).then(data=>nxCosmeticClean(data,id));
 nxCosmeticRequests.set(key,request);
 request.finally(()=>{if(nxCosmeticRequests.get(key)===request)nxCosmeticRequests.delete(key);}).catch(()=>{});
 return request;
}
function nxProfileMotionAllowed(preferences,systemReduced){return preferences?.profileMotion!==false&&!preferences?.reduce&&!systemReduced;}
function nxCosmeticReduced(){const root=document.documentElement;return !nxProfileMotionAllowed({reduce:root.dataset.reduceMotion==='true',profileMotion:root.dataset.profileMotion!=='false'},matchMedia('(prefers-reduced-motion: reduce)').matches);}

/* Layered profile scenes: deterministic, bounded decoration nodes; no external assets. */
function nxSceneFamily(c){
 if(c.frame==='ceo_royal'||c.frame==='ceo_flare'||c.gradient==='ceo_gold'||c.effect==='ceo_radiance')return 'royal';
 if(c.frame==='ceo_orbit'||c.effect==='ceo_constellation'||c.gradient==='ceo_nebula')return 'celestial';
 if(c.frame==='halo'||c.gradient==='ember')return 'solar';
 if(c.gradient==='ocean')return 'tide';
 if(c.frame==='prism'||c.gradient==='aurora')return 'frost';
 if(c.frame==='orbit'||c.effect==='starlight'||c.gradient==='midnight')return 'celestial';
 if(c.effect==='aurora'||c.effect==='pulse')return 'neon';
 return 'plain';
}
function nxSceneLayer(host,family,kind,count){
 const layer=el('span','nx-scene-layer nx-scene-'+kind);layer.dataset.family=family;layer.setAttribute('aria-hidden','true');
 for(let i=0;i<count;i++){const particle=el('i','nx-scene-particle');particle.style.setProperty('--x',((i*37+11)%93+3)+'%');particle.style.setProperty('--y',((i*23+17)%89+4)+'%');particle.style.setProperty('--delay',(-i*.63)+'s');particle.style.setProperty('--size',(5+i%4*3)+'px');particle.style.setProperty('--drift',((i%2?1:-1)*(9+i%4*7))+'px');layer.append(particle);}
 host.append(layer);return layer;
}
function nxPlayProfileReveal(card){
 if(!card?.isConnected||nxCosmeticReduced())return;
 card.classList.remove('nx-scene-reveal');void card.offsetWidth;card.classList.add('nx-scene-reveal');
}
function nxPaintProfileScene(card,c){
 if(!card.matches('.nx-profile-v2,.nx-store-live-preview'))return;
 const family=nxSceneFamily(c);card.dataset.nxScene=family;
 card.querySelectorAll('.nx-scene-layer').forEach(n=>n.remove());
 if(family!=='plain'){
  nxSceneLayer(card,family,'ambient',12);
  const avatar=card.querySelector('.profile-content .avatar');if(avatar)nxSceneLayer(avatar,family,'avatar',7);
 }
 if(card.classList.contains('nx-profile-v2')&&!card.dataset.nxRevealed){card.dataset.nxRevealed='1';nxPlayProfileReveal(card);}
}

function nxPaintCosmetics(card,p,data) {
 const c=nxCosmeticClean(data,p.id),banner=card.querySelector('.profile-banner'),avatar=card.querySelector('.profile-content .avatar'),name=card.querySelector('.profile-content h2');
 if(!banner||!avatar||!name)return;
 card.classList.add('nx-cosmetic-profile');card.dataset.nxEffect=c.effect;
 card._nxCosmeticSnapshot={profile:p,data:c};banner.dataset.nxGradient=c.gradient;avatar.dataset.nxFrame=c.frame;name.dataset.nxNameplate=c.nameplate;
 banner.querySelector('.nx-profile-cover')?.remove();
 if(c.banner&&(!c.banner.startsWith('data:image/gif;')||!nxCosmeticReduced()))banner.append(nxArtImage(c.banner,'nx-profile-cover'));
 // Always restore the normal static avatar before applying animation.
 paintAvatar(avatar,p,true);
 if(c.animated_avatar&&!nxCosmeticReduced()){
  const img=nxArtImage(c.animated_avatar,'nx-animated-avatar');
  for(const child of [...avatar.childNodes])if(!(child.nodeType===1&&child.classList.contains('dot')))child.remove();
  avatar.prepend(img);
 }
 nxPaintProfileScene(card,c);
}
function nxApplyProfileCosmetics(card,p) {
 if(!p?.id||!user?.id)return;
 const token=epoch,viewer=user.id;
 nxCosmeticsGet(p.id).then(data=>{
  if(token===epoch&&viewer===user?.id&&card.isConnected)nxPaintCosmetics(card,p,data);
 }).catch(()=>{if(token===epoch&&viewer===user?.id&&card.isConnected)nxPaintProfileScene(card,NX_COSMETIC_DEFAULTS);});
}
async function nxCosmeticUpload(file,key) {
 if(!file)throw Error('Choose an image first.');
 if(key==='animated_avatar'){
  if(file.type!=='image/gif'||file.size>74900)throw Error('Choose a GIF smaller than 74 KB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  const w=bytes[6]+256*bytes[7],h=bytes[8]+256*bytes[9];
  if(bytes.length<14||!['GIF87a','GIF89a'].includes(String.fromCharCode(...bytes.slice(0,6)))||!w||!h||w>512||h>512)throw Error('Choose a valid GIF up to 512 × 512.');
  const data=await nxGifFile(file);
  if(!nxCosmeticImage(data,key))throw Error('GIF exceeds the size limit.');
  return data;
 }
 if(key==='banner'&&file.type==='image/gif'){
  if(file.size>89900)throw Error('Choose an animated banner GIF up to 89 KB.');
  const b=new Uint8Array(await file.arrayBuffer());
  const w=b[6]+256*b[7],h=b[8]+256*b[9];
  if(b.length<14||!w||!h||w>960||h>480)throw Error('Choose a GIF up to 960 × 480.');
  const data=await nxGifFile(file);
  if(!nxCosmeticImage(data,key))throw Error('GIF exceeds the banner size limit.');
  return data;
 }
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error('Choose a JPEG, PNG, WebP or small GIF.');
 const image=await createImageBitmap(file);
 try{
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=320;
  const ctx=canvas.getContext('2d'),scale=Math.max(960/image.width,320/image.height);
  ctx.fillStyle='#20222c';ctx.fillRect(0,0,960,320);ctx.drawImage(image,(960-image.width*scale)/2,(320-image.height*scale)/2,image.width*scale,image.height*scale);
  for(const q of [.82,.65,.45,.27]){const data=canvas.toDataURL('image/jpeg',q);if(nxCosmeticImage(data,key))return data;}
  throw Error('Image is too detailed; choose a smaller image.');
 }finally{image.close();}
}
async function nxOpenCosmetics() {
 if(!user||!me)return;
 const viewer=user.id,token=epoch,d=modal('Profile appearance'),panel=el('div','nx-cosmetics-editor');
 d.append(panel);panel.append(el('p','muted','Loading your appearance…'));
 let draft;
 try{draft=await nxCosmeticsGet(viewer);}catch(e){if(panel.isConnected){panel.replaceChildren(el('p','muted','Profile appearance is currently unavailable.'));action(panel,'Retry',nxOpenCosmetics);dialogError(e);}return;}
 if(token!==epoch||viewer!==user?.id||!panel.isConnected)return;
 panel.replaceChildren();
 const fields=el('div','nx-cosmetics-fields'), preview=el('div','nx-cosmetics-preview');
 const card=profileCard(me,null,false);preview.append(el('small','muted','LIVE PREVIEW'),card);panel.append(fields,preview);
 const original={...draft};
 let busy=false,saving=false,save,saveStatus;
 const dirty=()=>JSON.stringify(draft)!==JSON.stringify(original);
 const updateSave=()=>{if(save)save.disabled=busy||saving||!dirty();if(saveStatus)saveStatus.textContent=busy?'Processing image…':saving?'Saving…':dirty()?'You have unsaved changes':'All changes saved';};
 const paint=()=>{nxPaintCosmetics(card,me,draft);updateSave();};paint();
 if(viewer===PLATFORM_OWNER)fields.append(el('p','nx-ceo-banner','CEO collection · Exclusive animated frames, effects, banner colors and nameplates.'));
 fields.append(el('p','muted','All styles are free. Choose a banner, animated avatar, frame, nameplate or profile effect. Your normal avatar remains visible in compact chat lists.'));
 save=nxIconButton(btn('Save appearance',async()=>{
  if(busy||saving||!dirty())return;
  dialogError('');
  try{
  if(busy||token!==epoch||viewer!==user?.id||!panel.isConnected)throw Error('Finish processing your image first.');
  saving=true;updateSave();const submitted={...draft};
  try{await rpc('nx_cosmetics_save',{p_banner:submitted.banner,p_avatar:submitted.animated_avatar,p_gradient:submitted.gradient,p_frame:submitted.frame,p_nameplate:submitted.nameplate,p_effect:submitted.effect});
  if(token===epoch&&viewer===user?.id&&panel.isConnected){Object.assign(original,submitted);notice('Profile appearance saved.');}}
  finally{saving=false;updateSave();}
  }catch(e){if(panel.isConnected&&token===epoch&&viewer===user?.id)dialogError(e);}
 },'primary'),'check','Save appearance');fields.append(save);
 for(const [key,label,detail] of [['banner','Profile banner','JPEG, PNG, WebP · 960 × 320 crop; animated GIF · 89 KB / 960 × 480'],['animated_avatar','Animated avatar','GIF · up to 74 KB / 512 × 512']]){
  const section=el('section','nx-cosmetic-section'),input=el('input');input.type='file';input.hidden=true;input.accept=key==='banner'?'image/jpeg,image/png,image/webp,image/gif':'image/gif';
  const state=el('small','muted',draft[key]?'Custom image selected':'No custom image');
  const pick=nxIconButton(btn('Upload '+label.toLowerCase(),()=>input.click(),'ghost'),'upload','Upload '+label.toLowerCase());
  const remove=nxIconButton(btn('Remove '+label.toLowerCase(),()=>{if(busy||saving)return;draft[key]='';state.textContent='No custom image';paint();},'ghost'),'trash','Remove '+label.toLowerCase(),true);
  input.onchange=async()=>{if(busy||saving||!input.files?.[0])return;busy=true;pick.disabled=remove.disabled=true;updateSave();
   try{const data=await nxCosmeticUpload(input.files[0],key);if(panel.isConnected&&token===epoch&&viewer===user?.id){draft[key]=data;state.textContent='Custom image selected';paint();dialogError('');}}
   catch(e){if(panel.isConnected)dialogError(e);}finally{busy=false;pick.disabled=remove.disabled=false;input.value='';updateSave();}
  };
  section.append(el('h3','',label),el('small','muted',detail),state,pick,remove,input);fields.insertBefore(section,save);
 }
 for(const [key,label] of [['gradient','Banner colors'],['frame','Avatar decorations'],['nameplate','Nameplates'],['effect','Profile effects']]){
  const section=el('section','nx-cosmetic-section'),grid=el('div','nx-cosmetic-options');
  section.append(el('h3','',label),grid);
  for(const [value,title] of nxCosmeticChoices(key,viewer)){
   const b=btn('',()=>{if(busy||saving)return;draft[key]=value;for(const item of grid.children)item.setAttribute('aria-pressed',String(item.dataset.value===value));paint();},'nx-cosmetic-choice');
   b.dataset.value=value;b.setAttribute('aria-pressed',String(draft[key]===value));b.setAttribute('aria-label',label+': '+title);
   const swatch=el('span','nx-cosmetic-swatch');swatch.dataset.kind=key;swatch.dataset.value=value;
   b.append(swatch,el('span','',title));grid.append(b);
  }
  fields.insertBefore(section,save);
 }
 const reset=nxIconButton(btn('Reset appearance',()=>{if(busy||saving)return;draft={...NX_COSMETIC_DEFAULTS};for(const b of fields.querySelectorAll('.nx-cosmetic-choice'))b.setAttribute('aria-pressed',String(b.dataset.value===NX_COSMETIC_DEFAULTS[b.querySelector('.nx-cosmetic-swatch').dataset.kind]));for(const n of fields.querySelectorAll('.nx-cosmetic-section > small:nth-of-type(2)'))n.textContent='No custom image';paint();},'ghost'),'close','Reset appearance');fields.append(reset);
 panel._nxCanLeave=()=>{if(busy||saving){dialogError('Finish the current profile operation first.');return false;}return !dirty()||confirm('Discard unsaved profile appearance changes?');};
 const bar=el('div','nx-profile-savebar');saveStatus=el('span','muted');saveStatus.setAttribute('role','status');bar.append(saveStatus,save);fields.append(bar);updateSave();
 const motion=el('p','muted','Moving gradients, GIF banners and decorations follow your motion preference. GIF banners fall back to the selected gradient when motion is off.');preview.prepend(motion);
}
// Repaint only currently mounted profile cards when the OS motion preference changes.
function nxRefreshProfileMotion(){for(const card of document.querySelectorAll('.nx-cosmetic-profile')){const snapshot=card._nxCosmeticSnapshot;if(snapshot)nxPaintCosmetics(card,snapshot.profile,snapshot.data);}}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',nxRefreshProfileMotion);


/* Nexus Store: free, server-supported cosmetics. No payment, currency or entitlement simulation. */
const NX_STORE_BUNDLES=[
 {id:'bundle-celestial',name:'Celestial Drift',desc:'Violet stars and a spinning orbital halo.',tone:'violet',patch:{gradient:'midnight',frame:'orbit',nameplate:'violet',effect:'starlight'}},
 {id:'bundle-tide',name:'Bioluminescent Tide',desc:'Aqua shimmer and luminous crystal fragments.',tone:'ocean',patch:{gradient:'ocean',frame:'prism',nameplate:'ocean',effect:'aurora'}},
 {id:'bundle-sun',name:'Solar Crown',desc:'Warm golden light and glowing embers.',tone:'gold',patch:{gradient:'ember',frame:'halo',nameplate:'ember',effect:'pulse'}},
 {id:'bundle-polar',name:'Polar Lights',desc:'A moving aurora in a crystal surround.',tone:'mint',patch:{gradient:'aurora',frame:'prism',nameplate:'violet',effect:'aurora'}},
 {id:'bundle-eclipse',name:'Violet Eclipse',desc:'An animated orbit against a dark sky.',tone:'violet',patch:{gradient:'midnight',frame:'orbit',nameplate:'ocean',effect:'pulse'}},
 {id:'bundle-dawn',name:'Golden Dawn',desc:'Soft morning colours and drifting stars.',tone:'gold',patch:{gradient:'aurora',frame:'halo',nameplate:'ember',effect:'starlight'}}
];
const NX_STORE_TYPES={frame:'Avatar decorations',effect:'Profile effects',nameplate:'Nameplates',gradient:'Profile colours'};
const NX_STORE_TONES={orbit:'violet',prism:'mint',halo:'gold',starlight:'violet',aurora:'mint',pulse:'violet',ocean:'ocean',ember:'gold',midnight:'violet',violet:'violet'};
function nxStoreCatalogue(uid){
 const items=NX_STORE_BUNDLES.map(x=>({...x,kind:'bundle'}));
 for(const [kind,label] of Object.entries(NX_STORE_TYPES))for(const [value,name] of nxCosmeticChoices(kind,uid)){
  if(value==='none'||value==='default')continue;
  items.push({id:kind+':'+value,kind,name,desc:label,tone:NX_STORE_TONES[value]||(value.includes('gold')||value.includes('flare')||value.includes('royal')?'gold':'violet'),patch:{[kind]:value},exclusive:value.startsWith('ceo_')});
 }
 return items;
}
function nxStorePatch(current,item,uid){
 const allowed=nxStoreCatalogue(uid).find(x=>x.id===item?.id);
 if(!allowed)throw Error('This style is unavailable.');
 return nxCosmeticClean({...current,...allowed.patch},uid);
}
function nxStoreMatches(item,filter,q,favorites){
 return (filter==='all'||filter==='favorites'&&favorites.includes(item.id)||item.kind===filter)&&(!q||(item.name+' '+item.desc).toLowerCase().includes(q.toLowerCase().trim()));
}
function nxStoreArt(item,large=false){
 const art=el('div','nx-store-art'+(large?' nx-store-art-large':''));art.dataset.tone=item.tone;art.dataset.kind=item.kind;art.setAttribute('aria-hidden','true');
 const core=el('span','nx-store-core');core.append(nxUiIcon(item.kind==='nameplate'?'edit':item.kind==='gradient'?'image':'people'));
 const orbit=el('span','nx-store-orbit');for(let i=0;i<6;i++){const gem=el('i','nx-store-gem');gem.style.setProperty('--angle',(i*60)+'deg');orbit.append(gem);}
 art.append(core,orbit,el('span','nx-store-shimmer'));return art;
}
function nxStyleGallery(){
 if(!user?.id||!me)return;const uid=user.id,token=epoch,catalogue=nxStoreCatalogue(uid),d=modal('Nexus Store'),root=el('section','nx-store');d.append(root);$('dialog').classList.add('nx-store-dialog','nx-full-settings');
 const valid=()=>root.isConnected&&uid===user?.id&&token===epoch&&$('dialog').open;
 let filter='all',query='',busy=false;
 const favorites=()=>{const a=nxReadLocal('store-favorites',uid,[]);return Array.isArray(a)?a.filter(x=>catalogue.some(c=>c.id===x)):[];};
 function toggle(id){const a=favorites();nxWriteLocal('store-favorites',uid,a.includes(id)?a.filter(x=>x!==id):[...a,id]);}
 function heart(item,update){const b=btn('♥',()=>guarded(()=>{if(!valid())return;toggle(item.id);sync();update?.();},dialogError),'nx-store-heart ghost');function sync(){const on=favorites().includes(item.id);b.textContent=on?'♥':'♡';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove from favourites: ':'Add to favourites: ')+item.name);}sync();return b;}
 function browse(){
  if(!valid())return;root.replaceChildren();const hero=el('div','nx-store-hero');hero.append(el('small','','NEXUS ORIGINALS'),el('h2','','Express yourself'),el('p','','Animated styles. Always free.'),nxStoreArt(catalogue[0]));root.append(hero);
  const search=el('input','nx-store-search');search.type='search';search.placeholder='Search the store';search.setAttribute('aria-label','Search store');search.value=query;root.append(search);
  const tabs=el('div','nx-store-tabs'),list=el('div','nx-store-list');root.append(tabs,list);
  const choices=[['all','Discover'],['bundle','Bundles'],['frame','Decorations'],['effect','Effects'],['nameplate','Nameplates'],['gradient','Colours'],['favorites','Favourites']];
  function render(){
   if(!valid())return;for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));list.replaceChildren();
   const selected=catalogue.filter(x=>nxStoreMatches(x,filter,query,favorites()));
   if(!selected.length){list.append(el('p','muted',filter==='favorites'?'Save a style using its heart button.':'No matching styles.'));return;}
   const groups=filter==='all'?[['Featured bundles',selected.filter(x=>x.kind==='bundle')],['Avatar decorations',selected.filter(x=>x.kind==='frame')],['Profile effects',selected.filter(x=>x.kind==='effect')],['Nameplates',selected.filter(x=>x.kind==='nameplate')],['Profile colours',selected.filter(x=>x.kind==='gradient')]]:[[choices.find(x=>x[0]===filter)?.[1]||'Styles',selected]];
   for(const [label,items] of groups){if(!items.length)continue;const section=el('section','nx-store-section'),grid=el('div','nx-store-grid');section.append(el('h3','',label),grid);for(const item of items){const card=el('article','nx-store-card'),open=btn('',()=>detail(item),'nx-store-product');open.append(nxStoreArt(item),el('strong','',item.name),el('small','muted',item.exclusive?'CEO exclusive':item.kind==='bundle'?'4 items · Free':'Free'));open.setAttribute('aria-label','Preview '+item.name);card.append(open,heart(item,filter==='favorites'?render:null));grid.append(card);}list.append(section);}
  }
  for(const [key,label] of choices){const b=btn(label,()=>{if(valid()){filter=key;render();}},'ghost');b.dataset.filter=key;tabs.append(b);}
  search.oninput=()=>{query=search.value;render();};render();
 }
 async function detail(item){
  if(!valid()||busy)return;root.replaceChildren();const back=btn('‹ Back to store',browse,'ghost');root.append(back);
  const top=el('div','nx-store-detail-top');top.append(nxStoreArt(item,true),heart(item));root.append(top,el('h2','',item.name),el('p','muted',item.desc));
  const panel=el('section','nx-store-preview'),status=el('p','muted','Loading your profile…');status.setAttribute('role','status');root.append(panel,status);
  const keys=Object.keys(item.patch);root.append(el('h3','',keys.length>1?'Bundle includes '+keys.length+' items':'Included style'));const picks=el('div','nx-store-picks');root.append(picks);
  let current=null,chosen=keys[0],mode=keys.length>1?'all':keys[0];const preview=profileCard(me,null,false);preview.classList.add('nx-store-live-preview');panel.append(preview);const replay=btn('Replay profile reveal',()=>{if(valid()&&current)nxPlayProfileReveal(preview);},'ghost');replay.disabled=true;root.append(replay);
  const equip=action(root,keys.length>1?'Equip free bundle':'Equip for free',async()=>{
   if(!valid()||busy||!current)return;busy=true;equip.disabled=true;back.disabled=true;status.textContent='Applying style…';
   try{const fresh=await nxCosmeticsGet(uid);if(!valid())return;const next=nxStorePatch(fresh,item,uid);
    await rpc('nx_cosmetics_save',{p_banner:next.banner,p_avatar:next.animated_avatar,p_gradient:next.gradient,p_frame:next.frame,p_nameplate:next.nameplate,p_effect:next.effect});
    if(valid()){current=next;paint();status.textContent='Equipped successfully.';equip.textContent='Equipped';notice('Profile style equipped.');}
   }catch(e){if(valid())status.textContent='Could not equip this style. Try again.';}finally{busy=false;if(valid()){back.disabled=false;equip.disabled=!current;}}
  });equip.disabled=true;
  function paint(){if(!current||!valid())return;const base={...current},patch=mode==='all'?item.patch:{[mode]:item.patch[mode]};const next=nxCosmeticClean({...base,...patch},uid);nxPaintCosmetics(preview,me,next);for(const b of picks.children)b.setAttribute('aria-pressed',String(b.dataset.key===mode));}
  function pick(key,label){const b=btn('',()=>{if(valid()&&!busy){mode=key;paint();nxPlayProfileReveal(preview);}},'nx-store-pick ghost');b.dataset.key=key;b.append(nxStoreArt({...item,kind:key==='all'?'bundle':key}),el('span','',label));b.setAttribute('aria-pressed',String(mode===key));picks.append(b);}
  if(keys.length>1)pick('all','All items');for(const k of keys)pick(k,NX_STORE_TYPES[k]||k);
  root.append(el('p','muted','Free to use. Existing uploaded avatar and banner are preserved.'));
  try{const value=await nxCosmeticsGet(uid);if(!valid()||!panel.isConnected)return;current=value;paint();nxPlayProfileReveal(preview);replay.disabled=false;equip.disabled=false;status.textContent='Preview on your profile. Equip to save.';}catch{if(valid()&&panel.isConnected)status.textContent='Could not load your profile. Go back and try again.';}
 }
 browse();
}

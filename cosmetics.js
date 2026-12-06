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
}
function nxApplyProfileCosmetics(card,p) {
 if(!p?.id||!user?.id)return;
 const token=epoch,viewer=user.id;
 nxCosmeticsGet(p.id).then(data=>{
  if(token===epoch&&viewer===user?.id&&card.isConnected)nxPaintCosmetics(card,p,data);
 }).catch(()=>{}); // A missing migration must not prevent basic profiles from opening.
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
 try{draft=await nxCosmeticsGet(viewer);}catch(e){if(panel.isConnected){panel.replaceChildren(el('p','muted','Profile appearance is unavailable. Check the V11.1 database update.'));action(panel,'Retry',nxOpenCosmetics);dialogError(e);}return;}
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
 for(const [key,label,detail] of [['banner','Profile banner','JPEG, PNG, WebP · 960 × 320 crop; animated GIF · 89 KB / 960 × 480 (database update required)'],['animated_avatar','Animated avatar','GIF · up to 74 KB / 512 × 512']]){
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

/* A free, original Nexus cosmetics catalogue. Preview only; saving stays in the existing editor. */
function nxStyleGallery(){
 if(!user?.id||!me)return;const uid=user.id,token=epoch,d=modal('Style gallery'),root=el('section','nx-style-gallery');d.append(root);
 const valid=()=>root.isConnected&&uid===user?.id&&token===epoch&&$('dialog').open;
 root.append(el('h2','','Make it yours'),el('p','muted','Browse original Nexus styles for free. Previews do not change your saved appearance.'));
 let selected={...NX_COSMETIC_DEFAULTS};const preview=profileCard(me,null,false);preview.classList.add('nx-style-preview');root.append(preview);nxPaintCosmetics(preview,me,selected);
 const status=el('p','muted','Preview: default appearance');status.setAttribute('role','status');root.append(status);
 for(const [key,label] of [['gradient','Profile colours'],['frame','Avatar decorations'],['nameplate','Nameplates'],['effect','Profile effects']]){
  const section=el('section','nx-gallery-section'),grid=el('div','nx-gallery-grid');section.append(el('h3','',label),grid);
  for(const [value,name] of nxCosmeticChoices(key,uid)){
   const b=btn('',()=>{if(!valid())return;selected={...selected,[key]:value};nxPaintCosmetics(preview,me,selected);status.textContent='Preview: '+name;for(const x of grid.children)x.setAttribute('aria-pressed',String(x===b));},'nx-gallery-item');
   const art=el('span','nx-gallery-art');art.dataset.nxStyle=value;art.append(nxUiIcon(key==='frame'?'people':key==='nameplate'?'edit':key==='effect'?'image':'gear'));
   b.append(art,el('strong','',name),el('small','muted','Free'));b.setAttribute('aria-pressed',String(selected[key]===value));grid.append(b);
  }root.append(section);
 }
 action(root,'Open profile editor',nxOpenCosmetics);
}

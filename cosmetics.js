/* Profile appearance is loaded on demand, outside message and member queries. */

const NX_PREMIUM_THEMES={
 midnight_hare:{name:'Midnight Hare',desc:'Moonlit velvet, silver lace and a mischievous moon hare.',tone:'violet',ink:'#20162e',metal:'#a89abf',light:'#f4e9ff',accent:'#a878eb',ornament:'hare'},
 snow_bloom:{name:'Snow Bloom Frost',desc:'Ice blossoms, a winter fox and drifting crystal snow.',tone:'mint',ink:'#183752',metal:'#80b4ef',light:'#f1fdff',accent:'#b5a8ff',ornament:'frost'},
 solar_crown:{name:'Solar Crown',desc:'Gilded sun rays, molten ribbons and a radiant crown.',tone:'gold',ink:'#49251b',metal:'#c88b39',light:'#fff1b0',accent:'#f5a549',ornament:'sun'},
 neon_phantom:{name:'Neon Phantom',desc:'Cyber mask, electric circuitry and flowing holograms.',tone:'violet',ink:'#1a173d',metal:'#795eff',light:'#ddffff',accent:'#e04cda',ornament:'neon'},
 ocean_bloom:{name:'Ocean Bloom',desc:'Pearlescent shells, coral gardens and luminous tide currents.',tone:'ocean',ink:'#0b3a45',metal:'#46afa9',light:'#ddfff4',accent:'#80cafa',ornament:'ocean'},
 royal_cathedral:{name:'Royal Cathedral',desc:'Gold tracery, amethyst glass and a majestic crown.',tone:'gold',ink:'#29203e',metal:'#ae8a50',light:'#fff1c9',accent:'#c696ff',ornament:'royal'}
};
const NX_PREMIUM_KEYS=['frame','nameplate','effect','profile_frame'];

const NX_COSMETIC_DEFAULTS = Object.freeze({banner:'',animated_avatar:'',gradient:'default',frame:'none',nameplate:'none',effect:'none',profile_frame:'none'});
const NX_COSMETIC_CHOICES = {
 gradient:[['default','Profile color'],['aurora','Aurora'],['ember','Ember'],['ocean','Deep ocean'],['midnight','Midnight']],
 frame:[['none','None'],['orbit','Orbit'],['prism','Prism'],['halo','Halo']],
 nameplate:[['none','None'],['violet','Violet'],['ocean','Ocean'],['ember','Ember']],
 effect:[['none','None'],['starlight','Starlight'],['aurora','Aurora glow'],['pulse','Pulse']],
 profile_frame:[['none','None']]
};
for(const key of NX_PREMIUM_KEYS)NX_COSMETIC_CHOICES[key].push(...Object.entries(NX_PREMIUM_THEMES).map(([id,t])=>[id,t.name]));
const NX_CEO_STYLES={gradient:[['ceo_nebula','CEO · Nebula'],['ceo_gold','CEO · Royal gold']],frame:[['ceo_orbit','CEO · Celestial orbit'],['ceo_flare','CEO · Solar flare'],['ceo_royal','CEO · Royal pulse']],nameplate:[['ceo_gold','CEO · Royal gold'],['ceo_nebula','CEO · Nebula']],effect:[['ceo_constellation','CEO · Constellation'],['ceo_radiance','CEO · Radiance']]};
function nxCosmeticChoices(key,id){return [...NX_COSMETIC_CHOICES[key],...(id===PLATFORM_OWNER?(NX_CEO_STYLES[key]||[]):[])];}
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


/* Original illustrated SVG ornaments. Only fixed catalogue data enters markup. */
let nxPremiumSerial=0;
function nxPremiumMotif(t,fill){
 const stroke=t.light,accent=t.accent;
 if(t.ornament==='hare')return '<g stroke="'+stroke+'" stroke-width="1.5" stroke-linejoin="round"><path d="M-18 -5Q-51 -55 -31 -58Q-9 -54 -4 -16M18 -5Q51 -55 31 -58Q9 -54 4 -16" fill="'+fill+'"/><path d="M-24 -20Q-43 -47 -31 -48Q-20 -45 -14 -14M24 -20Q43 -47 31 -48Q20 -45 14 -14" fill="'+t.ink+'"/><ellipse cy="4" rx="24" ry="21" fill="'+fill+'"/><path d="M-23 -3L-43 -15 -43 7 -23 5M23 -3L43 -15 43 7 23 5" fill="'+t.ink+'"/><path d="M-13 1l8 0m-4 -4v8M8 -3l7 8m0 -8l-7 8M-4 11q4 4 8 0" fill="none" stroke="'+t.ink+'" stroke-width="2.5"/><path d="M0 22l6 9 -6 10 -6 -10Z" fill="'+accent+'"/></g>';
 if(t.ornament==='frost')return '<g stroke="'+stroke+'" stroke-width="1.2"><path d="M-26 -8L-29 -36 -8 -22Q0 -26 8 -22L29 -36 26 -8Q34 12 16 22Q0 31 -16 22Q-34 12 -26 -8" fill="'+fill+'"/><path d="M-25 -27l13 10 -11 3M25 -27l-13 10 11 3" fill="'+accent+'"/><path d="M-15 3q5 5 10 0M5 3q5 5 10 0M-3 10q3 4 6 0" stroke="'+t.ink+'" fill="none" stroke-width="2.4"/><path d="M-18 20Q0 29 18 20L14 29 -14 29Z" fill="'+t.metal+'"/>'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+') translate(0 -42)" d="M0 -13L5 0 0 11 -5 0Z" fill="'+fill+'"/>').join('')+'</g>';
 if(t.ornament==='sun')return '<g stroke="'+stroke+'" stroke-width="1.2">'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M-5 -22Q-10 -37 0 -48Q10 -37 5 -22L0 -29Z" fill="'+fill+'"/>').join('')+'<circle r="22" fill="'+fill+'"/><circle r="14" fill="'+t.ink+'"/><path d="M0 -17L5 -4 17 0 5 4 0 17 -5 4 -17 0 -5 -4Z" fill="'+stroke+'"/></g>';
 if(t.ornament==='neon')return '<g stroke="'+stroke+'" stroke-width="2" stroke-linejoin="round"><path d="M-37 -18L-19 -35H19L37 -18 28 18 0 34 -28 18Z" fill="'+t.ink+'"/><path d="M-30 -7L-9 -12 0 -2 9 -12 30 -7 22 8 7 8 0 17 -7 8 -22 8Z" fill="'+fill+'"/><path d="M-27 -25L-40 -38 -49 -38M27 -25L40 -38 49 -38M-27 19L-45 25 -50 17M27 19L45 25 50 17" fill="none" stroke="'+accent+'"/></g>';
 if(t.ornament==='ocean')return '<g stroke="'+stroke+'" stroke-width="1.4"><path d="M0 27Q-47 14 -40 -15Q-28 -49 0 -24Q28 -49 40 -15Q47 14 0 27Z" fill="'+fill+'"/>'+[-28,-17,0,17,28].map(x=>'<path d="M0 24Q'+x+' -5 '+x+' -24" fill="none" stroke="'+t.metal+'" stroke-width="2"/>').join('')+'<circle cy="6" r="12" fill="'+stroke+'"/><path d="M-30 14Q-47 8 -47 -12M30 14Q47 8 47 -12" fill="none" stroke="'+accent+'" stroke-width="4" stroke-linecap="round"/></g>';
 return '<g stroke="'+stroke+'" stroke-width="1.4"><path d="M-38 13L-44 -25 -20 -12 0 -42 20 -12 44 -25 38 13Z" fill="'+fill+'"/><path d="M-38 13H38L34 23H-34Z" fill="'+t.ink+'"/><path d="M0 -22L13 -3 0 13 -13 -3Z" fill="'+accent+'"/><circle cx="-27" cy="-6" r="4" fill="'+stroke+'"/><circle cx="27" cy="-6" r="4" fill="'+stroke+'"/><path d="M0 27l7 9 -7 11 -7 -11Z" fill="'+accent+'"/></g>';
}

function nxPremiumEdge(t,metal){
 const g=(x,y,scale,body)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
 const ice='<g stroke="'+t.light+'" stroke-width="1" fill="'+metal+'"><path d="M0 -4L-8 16 0 30 8 16Z"/><path d="M0 0L15 10 8 19Z"/><path d="M0 0L-15 10 -8 19Z"/></g>';
 const flower='<g fill="'+t.light+'" stroke="'+t.metal+'" stroke-width=".6">'+Array.from({length:5},(_,i)=>'<ellipse cy="-5" rx="3.5" ry="6" transform="rotate('+i*72+')"/>').join('')+'<circle r="2.5" fill="'+t.accent+'"/></g>';
 if(t.ornament==='hare')return '<g fill="none" stroke="'+t.light+'" stroke-width=".8">'+[11,229].map(x=>Array.from({length:14},(_,i)=>'<ellipse cx="'+x+'" cy="'+(38+i*17)+'" rx="3.5" ry="7" transform="rotate('+(i%2?28:-28)+' '+x+' '+(38+i*17)+')"/>').join('')).join('')+'</g>'+g(31,49,1,flower)+g(209,49,1,flower)+g(26,257,1.1,flower)+g(214,257,1.1,flower);
 if(t.ornament==='frost')return [23,48,76,164,192,217].map((x,i)=>g(x,24,.55+i%3*.14,ice)).join('')+g(19,250,1.1,flower)+g(27,263,.8,flower)+g(221,250,1.1,flower)+g(213,263,.8,flower);
 if(t.ornament==='sun')return '<g fill="'+metal+'" stroke="'+t.light+'" stroke-width=".6">'+[20,220].map(x=>Array.from({length:7},(_,i)=>'<path d="M'+x+' '+(55+i*32)+'l'+(x===20?16:-16)+' -8 '+(x===20?-10:10)+' 16Z"/>').join('')).join('')+'</g>';
 if(t.ornament==='neon')return '<g fill="none" stroke="'+t.accent+'" stroke-width="2"><path d="M17 64h11V37h34M223 64h-11V37h-34M17 236h11v27h34M223 236h-11v27h-34M17 100h8v30h-8M223 100h-8v30h8"/><path d="M17 157h8v30h-8M223 157h-8v30h8" stroke="'+t.light+'"/></g>';
 if(t.ornament==='ocean')return '<g fill="none" stroke="'+t.accent+'" stroke-width="2.7" stroke-linecap="round"><path d="M20 275q24 -15 16 -38m-16 26q-7 -11 4 -27m4 24q19 -2 22 -15M220 275q-24 -15 -16 -38m16 26q7 -11 -4 -27m-4 24q-19 -2 -22 -15"/></g>'+g(25,277,.6,nxPremiumMotif(t,metal))+g(215,277,.6,nxPremiumMotif(t,metal));
 return '<g stroke="'+metal+'" fill="none" stroke-width="2"><path d="M16 115V57Q30 38 45 57V83M224 115V57Q210 38 195 57V83M16 240V197Q30 178 45 197V240M224 240V197Q210 178 195 197V240"/><path d="M20 58L30 49 40 58 30 79Z M220 58L210 49 200 58 210 79Z" fill="'+t.accent+'"/></g>';
}

function nxPremiumMarkup(id,kind,uid='nxart'){
 const t=NX_PREMIUM_THEMES[id];if(!t||!NX_PREMIUM_KEYS.includes(kind)||!/^[a-zA-Z0-9_-]+$/.test(uid))return '';
 const metal='url(#'+uid+'m)',glass='url(#'+uid+'g)',glow='url(#'+uid+'r)';
 const defs='<defs><linearGradient id="'+uid+'m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+t.light+'"/><stop offset=".28" stop-color="'+t.metal+'"/><stop offset=".53" stop-color="'+t.ink+'"/><stop offset=".76" stop-color="'+t.light+'"/><stop offset="1" stop-color="'+t.metal+'"/></linearGradient><linearGradient id="'+uid+'g"><stop stop-color="'+t.ink+'"/><stop offset=".5" stop-color="'+t.metal+'" stop-opacity=".6"/><stop offset="1" stop-color="'+t.ink+'"/></linearGradient><radialGradient id="'+uid+'r"><stop stop-color="'+t.accent+'" stop-opacity=".55"/><stop offset="1" stop-color="'+t.accent+'" stop-opacity="0"/></radialGradient></defs>';
 const motif=nxPremiumMotif(t,metal);
 const jewel=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -11L8 0 0 13 -8 0Z" fill="'+metal+'" stroke="'+t.light+'" stroke-width=".8"/><path d="M0 -8L4 0 0 8 -4 0Z" fill="'+t.accent+'"/></g>';
 const vine=(flip=1)=>'<g transform="scale('+flip+' 1)" fill="none" stroke="'+metal+'" stroke-width="2"><path d="M0 0Q35 -16 55 12T93 7Q101 -2 91 -6M6 4Q30 25 51 17T78 22"/>'+[18,36,54,72].map((x,i)=>'<path d="M'+x+' '+(i%2?10:0)+'q12 -15 15 -4 -6 12 -15 4" fill="'+metal+'"/>').join('')+'</g>';
 let body='',box='0 0 240 240',aspect='xMidYMid meet';
 if(kind==='frame'){
  body='<circle cx="120" cy="120" r="108" fill="'+glow+'" opacity=".6"/><circle cx="120" cy="120" r="83" fill="none" stroke="'+t.ink+'" stroke-width="10"/><circle cx="120" cy="120" r="85" fill="none" stroke="'+metal+'" stroke-width="5"/><circle cx="120" cy="120" r="92" fill="none" stroke="'+t.light+'" stroke-dasharray="1 6" stroke-width="2"/><g transform="translate(120 38) scale(.66)" class="nx-art-crest">'+motif+'</g><g transform="translate(120 197) scale(.72)">'+vine()+vine(-1)+jewel(0,12,1.25)+'</g>';
  body+=[-65,-35,35,65,115,245].map((a,i)=>'<g transform="rotate('+a+' 120 120)">'+jewel(120,33,i%2?.65:.9)+'</g>').join('');
 }else if(kind==='nameplate'){
  box='0 0 240 80';aspect='none';body='<path d="M0 40L22 14Q50 5 72 15H168Q190 5 218 14L240 40 218 66Q190 75 168 65H72Q50 75 22 66Z" fill="'+glass+'" stroke="'+metal+'" stroke-width="3"/><path d="M12 40L28 21H212L228 40 212 59H28Z" fill="'+t.ink+'" fill-opacity=".82" stroke="'+t.light+'" stroke-width=".8"/><g transform="translate(18 40) scale(.32)">'+motif+'</g><g transform="translate(222 40) scale(.32)">'+motif+'</g>'+jewel(120,9,.48)+jewel(120,71,.48);
 }else if(kind==='profile_frame'){
  box='0 0 240 300';aspect='none';
  body='<rect x="9" y="17" width="222" height="274" rx="17" fill="none" stroke="'+t.ink+'" stroke-width="14"/><rect x="10" y="17" width="220" height="272" rx="16" fill="none" stroke="'+metal+'" stroke-width="6"/><rect x="15" y="23" width="210" height="260" rx="11" fill="none" stroke="'+t.light+'" stroke-opacity=".75" stroke-dasharray="1 4"/>';
  for(const side of [13,227]){body+='<path d="M'+side+' 29Q'+(side===13?30:210)+' 75 '+side+' 120T'+side+' 210L'+side+' 279" stroke="'+metal+'" stroke-width="3" fill="none"/>';for(let y=44;y<280;y+=24)body+=jewel(side,y,.45);}
  body+='<g transform="translate(120 42) scale(.67)" class="nx-art-crest">'+motif+'</g><g transform="translate(120 24) scale(1.05)">'+vine()+vine(-1)+'</g><g transform="translate(120 281) scale(1.05)">'+vine()+vine(-1)+jewel(0,4,1.15)+'</g>'+nxPremiumEdge(t,metal);
 }else{
  box='0 0 240 300';aspect='none';
  body='<ellipse cx="155" cy="165" rx="120" ry="110" fill="'+glow+'"/><g class="nx-art-ribbon" fill="none" stroke-linecap="round"><path d="M-30 230Q105 120 245 190T260 30" stroke="'+t.accent+'" stroke-opacity=".2" stroke-width="24"/><path d="M-30 230Q105 120 245 190T260 30" stroke="'+t.light+'" stroke-opacity=".66" stroke-width="1.5"/><path d="M-5 270Q100 190 245 225" stroke="'+t.metal+'" stroke-opacity=".6" stroke-width="4"/></g><g class="nx-art-familiar" transform="translate(188 238) scale(.72)">'+motif+'</g>';
  for(let i=0;i<12;i++)body+='<g class="nx-art-spark" style="--i:'+i+'" transform="translate('+((i*47+19)%216+10)+' '+((i*61+27)%260+12)+')">'+jewel(0,0,.2+(i%3)*.14)+'</g>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" preserveAspectRatio="'+aspect+'" aria-hidden="true" focusable="false">'+defs+body+'</svg>';
}
function nxPremiumNode(id,kind){
 const host=el('span','nx-premium-art nx-premium-'+kind);host.dataset.theme=id;host.setAttribute('aria-hidden','true');
 const markup=nxPremiumMarkup(id,kind,'nxp'+(++nxPremiumSerial));if(markup){const template=document.createElement('template');template.innerHTML=markup;host.append(template.content.firstElementChild);}
 return host;
}

/* Layout-sized frame parts: no stretching a whole ornate image over user text. */
function nxPremiumCrest(id){
 const t=NX_PREMIUM_THEMES[id],uid='nxcrest'+(++nxPremiumSerial);
 const host=el('span','nx-trim-crest-art');if(!t)return host;
 const markup='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -65 116 119" aria-hidden="true"><defs><linearGradient id="'+uid+'"><stop stop-color="'+t.light+'"/><stop offset=".45" stop-color="'+t.metal+'"/><stop offset=".72" stop-color="'+t.ink+'"/><stop offset="1" stop-color="'+t.light+'"/></linearGradient></defs>'+nxPremiumMotif(t,'url(#'+uid+')')+'</svg>';
 const template=document.createElement('template');template.innerHTML=markup;host.append(template.content.firstElementChild);return host;
}
function nxPremiumTrim(id){
 const t=NX_PREMIUM_THEMES[id];if(!t)return null;
 const trim=el('span','nx-premium-art nx-safe-trim');trim.dataset.theme=id;trim.setAttribute('aria-hidden','true');
 for(const [k,v] of Object.entries({metal:t.metal,light:t.light,ink:t.ink,accent:t.accent}))trim.style.setProperty('--trim-'+k,v);
 for(const side of ['top','right','bottom','left']){
  const rail=el('span','nx-trim-rail nx-trim-'+side);rail.append(el('i','nx-trim-light'));trim.append(rail);
 }
 for(const side of ['tl','tr','bl','br']){const corner=el('span','nx-trim-corner nx-trim-'+side);corner.append(el('i','nx-trim-jewel'));trim.append(corner);}
 const crest=el('span','nx-trim-crest');crest.append(nxPremiumCrest(id));trim.append(crest);
 const lower=el('span','nx-trim-bottom-jewel');trim.append(lower);return trim;
}
const NX_MOTION_GLYPHS={midnight_hare:['☾','✦','·'],snow_bloom:['❄','✧','❄'],solar_crown:['✦','✧','·'],neon_phantom:['◇','⌁','▱'],ocean_bloom:['○','◌','✧'],royal_cathedral:['✦','◇','✧']};
function nxPremiumMotion(id,kind){
 const t=NX_PREMIUM_THEMES[id];if(!t)return null;
 const host=el('span','nx-premium-art nx-motion-layer nx-motion-'+kind);host.dataset.theme=id;host.setAttribute('aria-hidden','true');
 host.style.setProperty('--motion-accent',t.accent);host.style.setProperty('--motion-light',t.light);
 if(kind==='banner'){
  host.append(el('span','nx-motion-wave'),el('span','nx-motion-wave nx-motion-wave-second'));
  const figure=el('span','nx-motion-figure');figure.append(nxPremiumCrest(id));host.append(figure);
 }
 const glyphs=NX_MOTION_GLYPHS[id],count=kind==='banner'?12:5;
 for(let i=0;i<count;i++){
  const p=el('span','nx-motion-mote',glyphs[i%glyphs.length]);p.style.setProperty('--px',((i*29+7)%90+5)+'%');p.style.setProperty('--py',((i*41+13)%78+10)+'%');p.style.setProperty('--phase',(-i*.43)+'s');p.style.setProperty('--duration',(3.1+i%4*.65)+'s');p.style.setProperty('--size',(kind==='banner'?11+i%4*6:7+i%3*3)+'px');host.append(p);
 }
 return host;
}
function nxPremiumReplay(card){
 if(!card?.isConnected)return false;
 if(nxCosmeticReduced())return false;
 nxPlayProfileReveal(card);
 for(const layer of card.querySelectorAll('.nx-motion-layer,.nx-safe-trim')){
  layer.classList.remove('nx-motion-start');void layer.offsetWidth;layer.classList.add('nx-motion-start');
 }
 return true;
}
function nxPremiumMotionMessage(){
 const root=document.documentElement;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return 'Your device has reduced motion enabled.';
 if(root.dataset.reduceMotion==='true')return 'Reduced motion is enabled in Nexus Appearance.';
 if(root.dataset.profileMotion==='false')return 'Profile animations are turned off in Nexus Appearance.';
 return 'Profile animation replayed.';
}

function nxPaintPremium(card,c){
 card.querySelectorAll('.nx-premium-art').forEach(n=>n.remove());const a=card.querySelector('.profile-content .avatar'),n=card.querySelector('.profile-content h2');
 card.classList.toggle('nx-premium-card',!!NX_PREMIUM_THEMES[c.profile_frame]);
 if(NX_PREMIUM_THEMES[c.profile_frame])card.append(nxPremiumTrim(c.profile_frame));
 const banner=card.querySelector('.profile-banner');
 if(banner&&NX_PREMIUM_THEMES[c.effect])banner.append(nxPremiumMotion(c.effect,'banner'));
 if(a&&NX_PREMIUM_THEMES[c.frame]){a.append(nxPremiumNode(c.frame,'frame'));a.append(nxPremiumMotion(c.frame,'avatar'));}
 if(n&&NX_PREMIUM_THEMES[c.nameplate])n.prepend(nxPremiumNode(c.nameplate,'nameplate'));
}
function nxSaveCosmeticSelection(c){return rpc('nx_cosmetics_save_v2',{p_banner:c.banner,p_avatar:c.animated_avatar,p_gradient:c.gradient,p_frame:c.frame,p_nameplate:c.nameplate,p_effect:c.effect,p_profile_frame:c.profile_frame});}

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
  if(!NX_PREMIUM_THEMES[c.effect])nxSceneLayer(card,family,'ambient',12);
  const avatar=card.querySelector('.profile-content .avatar');if(avatar&&!NX_PREMIUM_THEMES[c.frame])nxSceneLayer(avatar,family,'avatar',7);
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
 nxPaintPremium(card,c);
 if(!nxCosmeticReduced())for(const layer of card.querySelectorAll('.nx-motion-layer,.nx-safe-trim'))layer.classList.add('nx-motion-start');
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
  try{await nxSaveCosmeticSelection(submitted);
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
 for(const [key,label] of [['gradient','Banner colors'],['frame','Avatar decorations'],['nameplate','Nameplates'],['effect','Profile effects'],['profile_frame','Profile frames']]){
  const section=el('section','nx-cosmetic-section'),grid=el('div','nx-cosmetic-options');
  section.append(el('h3','',label),grid);
  for(const [value,title] of nxCosmeticChoices(key,viewer)){
   const b=btn('',()=>{if(busy||saving)return;draft[key]=value;for(const item of grid.children)item.setAttribute('aria-pressed',String(item.dataset.value===value));paint();},'nx-cosmetic-choice');
   b.dataset.value=value;b.setAttribute('aria-pressed',String(draft[key]===value));b.setAttribute('aria-label',label+': '+title);
   const swatch=el('span','nx-cosmetic-swatch');swatch.dataset.kind=key;swatch.dataset.value=value;
   if(NX_PREMIUM_THEMES[value])swatch.append(nxPremiumNode(value,key));b.append(swatch,el('span','',title));grid.append(b);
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

const NX_STORE_BUNDLES=Object.entries(NX_PREMIUM_THEMES).map(([id,t])=>({id:'bundle-'+id,name:t.name+' Bundle',desc:t.desc,tone:t.tone,theme:id,patch:Object.fromEntries(NX_PREMIUM_KEYS.map(k=>[k,id]))}));
const NX_STORE_TYPES={frame:'Avatar Decoration',nameplate:'Nameplate',effect:'Profile Effect',profile_frame:'Profile Frame',gradient:'Profile colours'};
function nxStoreCatalogue(uid){
 const items=NX_STORE_BUNDLES.map(x=>({...x,kind:'bundle'}));
 for(const [kind,label] of Object.entries(NX_STORE_TYPES))for(const [value,name] of nxCosmeticChoices(kind,uid)){
  const t=NX_PREMIUM_THEMES[value],exclusive=value.startsWith('ceo_');if(!t&&!exclusive)continue;
  items.push({id:kind+':'+value,kind,name:t?t.name+' · '+label:name,desc:t?t.desc:label,tone:t?.tone||(value.includes('gold')||value.includes('flare')||value.includes('royal')?'gold':'violet'),theme:t?value:null,patch:{[kind]:value},exclusive});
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
 if(item.theme&&NX_PREMIUM_THEMES[item.theme]){art.dataset.premium=item.theme;art.append(nxPremiumNode(item.theme,item.kind==='bundle'?'profile_frame':item.kind));if(item.kind==='bundle')art.append(nxPremiumNode(item.theme,'frame'));return art;}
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
  const choices=[['all','Discover'],['bundle','Bundles'],['frame','Decorations'],['effect','Effects'],['nameplate','Nameplates'],['profile_frame','Profile frames'],['favorites','Favourites'],...(uid===PLATFORM_OWNER?[['gradient','CEO colours']]:[])];
  function render(){
   if(!valid())return;for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));list.replaceChildren();
   const selected=catalogue.filter(x=>nxStoreMatches(x,filter,query,favorites()));
   if(!selected.length){list.append(el('p','muted',filter==='favorites'?'Save a style using its heart button.':'No matching styles.'));return;}
   const groups=filter==='all'?[['Featured bundles',selected.filter(x=>x.kind==='bundle')],['Avatar decorations',selected.filter(x=>x.kind==='frame')],['Profile effects',selected.filter(x=>x.kind==='effect')],['Nameplates',selected.filter(x=>x.kind==='nameplate')],['Profile frames',selected.filter(x=>x.kind==='profile_frame')],['CEO colours',selected.filter(x=>x.kind==='gradient')]]:[[choices.find(x=>x[0]===filter)?.[1]||'Styles',selected]];
   for(const [label,items] of groups){if(!items.length)continue;const section=el('section','nx-store-section'),grid=el('div','nx-store-grid');section.append(el('h3','',label),grid);for(const item of items){const card=el('article','nx-store-card'),open=btn('',()=>detail(item),'nx-store-product');open.append(nxStoreArt(item),el('strong','',item.name),el('small','muted',item.exclusive?'CEO exclusive':item.kind==='bundle'?'4 items · Free':'Free'));open.setAttribute('aria-label','Preview '+item.name);card.append(open,heart(item,filter==='favorites'?render:null));grid.append(card);}list.append(section);}
  }
  for(const [key,label] of choices){const b=btn(label,()=>{if(valid()){filter=key;render();}},'ghost');b.dataset.filter=key;tabs.append(b);}
  search.oninput=()=>{query=search.value;render();};render();
 }
 async function detail(item){
  if(!valid()||busy)return;root.replaceChildren();const back=btn('‹ Back to store',browse,'ghost');root.append(back);
  const top=el('div','nx-store-detail-top');top.append(heart(item));root.append(top);
  const panel=el('section','nx-store-preview'),status=el('p','muted','Loading your profile…');status.setAttribute('role','status');top.prepend(panel);root.append(el('h2','',item.name),el('p','muted',item.desc),status);
  const keys=Object.keys(item.patch);root.append(el('h3','',keys.length>1?'Bundle includes '+keys.length+' items':'Included style'));const picks=el('div','nx-store-picks');root.append(picks);
  let current=null,chosen=keys[0],mode=keys.length>1?'all':keys[0];const preview=profileCard(me,null,false);preview.classList.add('nx-store-live-preview');panel.append(preview);const replay=btn('Replay profile reveal',()=>{if(valid()&&current){if(!nxPremiumReplay(preview))status.textContent=nxPremiumMotionMessage();}},'ghost');replay.disabled=true;root.append(replay);
  const equip=action(root,keys.length>1?'Equip free bundle':'Equip for free',async()=>{
   if(!valid()||busy||!current)return;busy=true;equip.disabled=true;back.disabled=true;status.textContent='Applying style…';
   try{const fresh=await nxCosmeticsGet(uid);if(!valid())return;const selectedItem=mode==='all'||keys.length===1?item:catalogue.find(x=>x.id===mode+':'+item.patch[mode]);const next=nxStorePatch(fresh,selectedItem,uid);
    await nxSaveCosmeticSelection(next);
    if(valid()){current=next;paint();status.textContent='Equipped successfully.';equip.textContent='Equipped';notice('Profile style equipped.');}
   }catch(e){if(valid())status.textContent='Could not equip this style. Try again.';}finally{busy=false;if(valid()){back.disabled=false;equip.disabled=!current;}}
  });equip.disabled=true;
  function paint(){if(!current||!valid())return;const base={...current},patch=mode==='all'?item.patch:{[mode]:item.patch[mode]};const next=nxCosmeticClean({...base,...patch},uid);nxPaintCosmetics(preview,me,next);for(const b of picks.children)b.setAttribute('aria-pressed',String(b.dataset.key===mode));}
  function pick(key,label){const b=btn('',()=>{if(valid()&&!busy){mode=key;paint();equip.textContent=key==='all'?'Equip free bundle':'Equip this item';nxPremiumReplay(preview);}},'nx-store-pick ghost');b.dataset.key=key;b.append(nxStoreArt({...item,kind:key==='all'?'bundle':key}),el('span','',label));b.setAttribute('aria-pressed',String(mode===key));picks.append(b);}
  if(keys.length>1)pick('all','All items');for(const k of keys)pick(k,NX_STORE_TYPES[k]||k);
  root.append(el('p','muted','Free to use. Existing uploaded avatar and banner are preserved.'));
  try{const value=await nxCosmeticsGet(uid);if(!valid()||!panel.isConnected)return;current=value;paint();nxPremiumReplay(preview);replay.disabled=false;equip.disabled=false;status.textContent='Preview on your profile. Equip to save.';}catch{if(valid()&&panel.isConnected)status.textContent='Could not load your profile. Go back and try again.';}
 }
 browse();
}

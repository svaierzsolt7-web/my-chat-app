/* Profile appearance is loaded on demand, outside message and member queries. */

const NX_PREMIUM_THEMES={
 midnight_hare:{name:'Midnight Hare',desc:'Moonlit velvet, silver lace and a mischievous moon hare.',tone:'violet',ink:'#20162e',metal:'#a89abf',light:'#f4e9ff',accent:'#a878eb',ornament:'hare'},
 snow_bloom:{name:'Snow Bloom Frost',desc:'Ice blossoms, a winter fox and drifting crystal snow.',tone:'mint',ink:'#183752',metal:'#80b4ef',light:'#f1fdff',accent:'#b5a8ff',ornament:'frost'},
 solar_crown:{name:'Solar Crown',desc:'Gilded sun rays, molten ribbons and a radiant crown.',tone:'gold',ink:'#49251b',metal:'#c88b39',light:'#fff1b0',accent:'#f5a549',ornament:'sun'},
 neon_phantom:{name:'Neon Phantom',desc:'Cyber mask, electric circuitry and flowing holograms.',tone:'violet',ink:'#1a173d',metal:'#795eff',light:'#ddffff',accent:'#e04cda',ornament:'neon'},
 ocean_bloom:{name:'Ocean Bloom',desc:'Pearlescent shells, coral gardens and luminous tide currents.',tone:'ocean',ink:'#0b3a45',metal:'#46afa9',light:'#ddfff4',accent:'#80cafa',ornament:'ocean'},
 royal_cathedral:{name:'Royal Cathedral',desc:'Gold tracery, amethyst glass and a majestic crown.',tone:'gold',ink:'#29203e',metal:'#ae8a50',light:'#fff1c9',accent:'#c696ff',ornament:'royal'},
 outlaw_heat:{name:'Outlaw Heat',desc:'A rogue courier, comic-book action, red hearts and smoke.',tone:'gold',ink:'#271a23',metal:'#a83e43',light:'#ffe1c0',accent:'#fa675e',ornament:'outlaw'}
};
const NX_PREMIUM_KEYS=['frame','nameplate','effect','profile_frame'];
const NX_LOOP_DECORATIONS={
 orbit:{file:'violet-orbit',format:'png',desc:'A violet orbit with luminous blue highlights.',tone:'violet'},
 prism:{file:'mint-aurora',format:'webp',desc:'Mint and sky-blue ribbons of light.',tone:'mint'},
 midnight_hare:{file:'midnight-hare',format:'webp'},
 snow_bloom:{file:'snow-bloom',format:'png'},
 solar_crown:{file:'solar-crown',format:'webp'},
 neon_phantom:{file:'neon-phantom',format:'png'},
 ocean_bloom:{file:'ocean-bloom',format:'webp'},
 royal_cathedral:{file:'royal-cathedral',format:'png'},
 outlaw_heat:{file:'outlaw-heat',format:'webp'}
};

const NX_COSMETIC_DEFAULTS = Object.freeze({banner:'',animated_avatar:'',gradient:'default',frame:'none',nameplate:'none',effect:'none',profile_frame:'none'});
const NX_COSMETIC_CHOICES = {
 gradient:[['default','Profile color'],['aurora','Aurora'],['ember','Ember'],['ocean','Deep ocean'],['midnight','Midnight']],
 frame:[['none','None'],['orbit','Orbit'],['prism','Prism'],['halo','Halo']],
 nameplate:[['none','None'],['violet','Violet'],['ocean','Ocean'],['ember','Ember']],
 effect:[['none','None'],['starlight','Starlight'],['aurora','Aurora glow'],['pulse','Pulse']],
 profile_frame:[['none','None']]
};
for(const key of NX_PREMIUM_KEYS)NX_COSMETIC_CHOICES[key].push(...Object.entries(NX_PREMIUM_THEMES).map(([id,t])=>[id,t.name]));
NX_COSMETIC_CHOICES.gradient.push(...Object.entries(NX_PREMIUM_THEMES).map(([id,t])=>[id,t.name+' · Animated scene']));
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
 if(t.ornament==='outlaw')return '<g stroke="'+stroke+'" stroke-width="1.5" stroke-linejoin="round"><path d="M-37 -15L-24 -37 -9 -27 5 -44 20 -24 39 -17 30 15 0 31 -30 15Z" fill="'+t.ink+'"/><path d="M-32 -15L-9 -20 0 -8 10 -20 32 -15 22 2 9 7 0 1 -9 7 -22 2Z" fill="'+fill+'"/><path d="M-23 12L0 23 23 12 20 27 0 37 -20 27Z" fill="'+accent+'"/><path d="M0 -7L-3 6 5 6" fill="none"/><path d="M-17 -12l9 2m16 0 9 -2" stroke="#fff0c9" stroke-width="4"/></g>';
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


/* Midnight Hare: layered original silverwork, silk, floral ornaments and lunar art. */
function nxHareIllustration(kind,uid){
 const metal='url(#'+uid+'silver)',silk='url(#'+uid+'silk)',gem='url(#'+uid+'gem)',fur='url(#'+uid+'fur)';
 const defs='<defs><linearGradient id="'+uid+'silver" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3a344a"/><stop offset=".16" stop-color="#f0e8ee"/><stop offset=".32" stop-color="#81788e"/><stop offset=".52" stop-color="#241d30"/><stop offset=".72" stop-color="#d9cbd9"/><stop offset=".89" stop-color="#faf2fb"/><stop offset="1" stop-color="#554960"/></linearGradient><linearGradient id="'+uid+'silk" x2="0" y2="1"><stop stop-color="#9a86b1"/><stop offset=".24" stop-color="#2f243d"/><stop offset=".54" stop-color="#100d18"/><stop offset=".79" stop-color="#51405e"/><stop offset="1" stop-color="#15111f"/></linearGradient><radialGradient id="'+uid+'gem"><stop stop-color="#fff"/><stop offset=".23" stop-color="#dcbcff"/><stop offset=".55" stop-color="#7f52b5"/><stop offset="1" stop-color="#211332"/></radialGradient><radialGradient id="'+uid+'fur" cx=".35" cy=".25"><stop stop-color="#f6eff5"/><stop offset=".48" stop-color="#bdb0c4"/><stop offset=".76" stop-color="#74657e"/><stop offset="1" stop-color="#39303f"/></radialGradient></defs>';
 const place=(x,y,s,b)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+b+'</g>';
 const jewel='<path d="M0 -12L7 -3 5 7 0 15 -5 7 -7 -3Z" fill="'+gem+'" stroke="'+metal+'" stroke-width="1.5"/><path d="M0 -12V15M-7 -3L5 7M7 -3L-5 7" stroke="#f3dcff" stroke-opacity=".55" stroke-width=".65" fill="none"/>';
 const flower='<g>'+Array.from({length:7},(_,i)=>'<path transform="rotate('+i*51.43+')" d="M0 2Q-16 -12 -5 -22Q9 -23 9 -12Q8 -4 0 2Z" fill="'+fur+'" stroke="#dfc7ec" stroke-width=".65"/><path transform="rotate('+i*51.43+')" d="M0 1L-3 -15" stroke="#63506f" stroke-width=".7"/>').join('')+'<circle r="4" fill="'+gem+'" stroke="#f6e6f6"/></g>';
 const ear='<path d="M-6 18Q-37 -25 -23 -59Q-18 -70 -4 -57Q23 -25 9 18Z" fill="'+fur+'" stroke="#dfd0e2" stroke-width="1.2"/><path d="M-4 10Q-24 -24 -16 -48Q-10 -58 -4 -45Q12 -19 3 11Z" fill="'+silk+'"/>'+Array.from({length:17},(_,i)=>'<path d="M'+(-20+i%4)+' '+(-52+i*3.7)+'l'+(-4-i%3)+' -4" stroke="#efdfef" stroke-opacity=".75" stroke-width=".7"/>').join('');
 const bow='<g stroke="'+metal+'" stroke-width="1"><path d="M0 0Q-38 -31 -39 -12Q-42 10 -5 9L-27 34 -13 29 -1 12L13 29 27 34 5 9Q42 10 39 -12Q38 -31 0 0Z" fill="'+silk+'"/><path d="M-32 -13L-5 0 -27 5M32 -13L5 0 27 5" fill="none" stroke="#9680a7"/><ellipse rx="7" ry="9" fill="'+metal+'"/></g>';
 const hare='<g>'+place(-17,-14,.8,'<g transform="rotate(-25)">'+ear+'</g>')+place(17,-14,.8,'<g transform="scale(-1 1) rotate(-25)">'+ear+'</g>')+'<path d="M-30 -4Q-24 -24 0 -22Q25 -24 30 -4Q37 24 0 30Q-37 24 -30 -4Z" fill="'+fur+'" stroke="'+metal+'" stroke-width="2"/><path d="M0 -19L-4 -9 2 0 -3 10" stroke="#33283b" fill="none" stroke-width="1.2"/><circle cx="-12" cy="1" r="9" fill="#1c1526" stroke="'+metal+'" stroke-width="2"/><path d="M-12 -6L-10 -1 -5 1 -10 3 -12 8 -14 3 -19 1 -14 -1Z" fill="'+gem+'"/><circle cx="12" cy="1" r="9" fill="#231a29"/><path d="M7 -4l10 10m0 -10L7 6" stroke="#e4d4e2" stroke-width="2.5"/><path d="M-4 13L4 13 0 17Z" fill="#241828"/><path d="M0 17q-5 5 -9 2m9 -2q5 5 9 2" fill="none" stroke="#302434"/>'+place(-30,21,.5,bow)+place(30,21,.5,bow)+place(0,35,.5,jewel)+'</g>';
 const vine='<path d="M0 0Q22 -23 45 0T90 0Q104 -11 91 -20M0 0Q26 18 48 3T94 7" fill="none" stroke="'+metal+'" stroke-width="2.3"/>'+Array.from({length:5},(_,i)=>'<path d="M'+(12+i*18)+' '+(i%2?8:-5)+'q3 -16 14 -12 -2 13 -14 12Z" fill="'+metal+'" stroke="#d9c9e0" stroke-width=".55"/>').join('');
 const lace=(w)=>'<g fill="none" stroke="#d8c6df" stroke-width=".8">'+Array.from({length:Math.floor(w/12)},(_,i)=>'<path d="M'+i*12+' 0q6 15 12 0m-10 4q4 6 8 0"/><circle cx="'+(i*12+6)+'" cy="10" r="1.3"/>').join('')+'</g>';
 let box='0 0 240 240',aspect='xMidYMid meet',body='';
 if(kind==='frame'){
  body='<circle cx="120" cy="120" r="86" fill="none" stroke="#1a1423" stroke-width="9"/><circle cx="120" cy="120" r="88" fill="none" stroke="'+metal+'" stroke-width="4"/><circle cx="120" cy="120" r="93" fill="none" stroke="#d6bedc" stroke-dasharray="1 4" stroke-width="1.5"/>'+place(120,37,.78,hare)+place(46,151,.58,flower)+place(187,162,.68,flower)+place(120,207,.7,jewel)+place(53,180,.7,'<g transform="rotate(-35)">'+vine+'</g>')+place(187,180,.7,'<g transform="scale(-1 1) rotate(-35)">'+vine+'</g>');
 }else if(kind==='nameplate'){
  box='0 0 240 80';aspect='none';body='<path d="M5 40Q24 15 54 18H186Q216 15 235 40Q216 65 186 62H54Q24 65 5 40Z" fill="'+silk+'" stroke="'+metal+'" stroke-width="3"/><path d="M23 40Q33 25 56 25H184Q207 25 217 40Q207 55 184 55H56Q33 55 23 40Z" fill="#171020" stroke="#d2bce5" stroke-width=".7"/>'+place(10,31,.52,vine)+place(230,49,.52,'<g transform="rotate(180)">'+vine+'</g>')+place(22,40,.45,flower)+place(218,40,.45,flower)+place(120,67,.52,jewel);
 }else if(kind==='profile_frame'){
  box='0 0 240 300';aspect='none';body='<rect x="13" y="23" width="214" height="264" rx="12" fill="none" stroke="#251c30" stroke-width="11"/><rect x="13" y="23" width="214" height="264" rx="12" fill="none" stroke="'+metal+'" stroke-width="3"/>'+place(13,23,1,lace(216))+place(13,286,1,lace(216))+place(120,26,.65,hare)+place(50,24,.68,bow)+place(190,24,.68,bow)+place(120,287,.75,jewel);
  for(const x of [13,227])body+='<g stroke="'+metal+'" fill="none" stroke-width="1.2">'+Array.from({length:19},(_,i)=>'<ellipse cx="'+x+'" cy="'+(40+i*13)+'" rx="3" ry="7" transform="rotate('+(i%2?24:-24)+' '+x+' '+(40+i*13)+')"/>').join('')+'</g>';
 }else{
  box='0 0 240 300';aspect='none';body='<circle cx="164" cy="82" r="33" fill="#e4d5f4" opacity=".85"/><circle cx="177" cy="72" r="31" fill="#221b36"/><g fill="#29243e"><path d="M0 168L16 140 25 147 39 104 53 148 63 133 73 152 92 98 103 144 120 127 143 172V204H0Z"/><path d="M133 178L151 150 164 157 179 115 190 154 210 137 240 170V204H133Z"/></g><g class="nx-art-ribbon" fill="none" stroke="#c9a3ff" stroke-linecap="round"><path d="M-10 240Q72 165 155 224T260 130" stroke-width="18" opacity=".18"/><path d="M-10 240Q72 165 155 224T260 130" stroke-width="1.8"/></g>'+place(174,243,.85,hare)+place(215,274,.85,flower)+place(45,282,.6,flower);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" preserveAspectRatio="'+aspect+'" aria-hidden="true" focusable="false">'+defs+body+'</svg>';
}

function nxPremiumMarkup(id,kind,uid='nxart'){
 const t=NX_PREMIUM_THEMES[id];if(!t||!NX_PREMIUM_KEYS.includes(kind)||!/^[a-zA-Z0-9_-]+$/.test(uid))return '';
 if(id==='midnight_hare')return nxHareIllustration(kind,uid);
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

/* Optional self-contained illustrated asset pack. Only locally shipped WebP data is used. */
const NX_ART_ALIASES={frame:{orbit:'midnight_hare',prism:'snow_bloom',halo:'solar_crown',ceo_orbit:'neon_phantom',ceo_flare:'solar_crown',ceo_royal:'royal_cathedral'},nameplate:{violet:'midnight_hare',ocean:'ocean_bloom',ember:'solar_crown',ceo_gold:'royal_cathedral',ceo_nebula:'neon_phantom'},effect:{starlight:'midnight_hare',aurora:'snow_bloom',pulse:'neon_phantom',ceo_constellation:'royal_cathedral',ceo_radiance:'solar_crown'}};
function nxArtTheme(id,kind){return Object.hasOwn(NX_PREMIUM_THEMES,id)?id:(Object.hasOwn(NX_ART_ALIASES[kind]||{},id)?NX_ART_ALIASES[kind][id]:'');}
function nxIllustratedAsset(id,kind){
 const pack=typeof window!=='undefined'?window.NX_ILLUSTRATED_ASSETS:null;
 if(!Object.hasOwn(NX_PREMIUM_THEMES,id)||!['frame','nameplate','effect','profile_frame','hero'].includes(kind))return '';
 const v=pack?.[id]?.[kind];
 return typeof v==='string'&&v.length<300000&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)?v:'';
}
function nxIllustratedImage(src,cls){
 const img=el('img',cls);img.src=src;img.alt='';img.draggable=false;img.decoding='async';return img;
}
function nxLoopDecorationSpec(frame){
 const key=Object.hasOwn(NX_LOOP_DECORATIONS,frame)?frame:nxArtTheme(frame,'frame');
 return NX_LOOP_DECORATIONS[key];
}
function nxCinematicDecorationTheme(frame){return Object.hasOwn(NX_PREMIUM_THEMES,frame)?frame:'';}
function nxLoopDecorationSource(frame,still){
 const theme=nxCinematicDecorationTheme(frame);
 if(theme)return './assets/decorations/articulated-'+theme.replaceAll('_','-')+(still?'-still':'')+'.png';
 const {file,format}=nxLoopDecorationSpec(frame);
 return './assets/decorations/'+file+(still?'-still':'')+'.'+format;
}
// Decode animated overlays only while visible; keep the exact matching still elsewhere.
const nxLoopVisibility=new WeakMap();
const nxLoopObserver=typeof IntersectionObserver==='function'&&typeof MutationObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.target.isConnected){nxLoopObserver.unobserve(entry.target);nxLoopVisibility.delete(entry.target);continue;}
  nxLoopVisibility.set(entry.target,entry.isIntersecting);
  nxLoopDecorationMotion(entry.target,nxCosmeticReduced());
 }
}):null;
function nxLoopDecorationMotion(image,still){
 const useStill=still||document.hidden||image.dataset.nxLoopFailed==='true'||(nxLoopObserver&&!nxLoopVisibility.get(image));
 const src=nxLoopDecorationSource(image.dataset.nxDecoration,useStill);
 if(image.getAttribute('src')!==src)image.src=src;
}
function nxLoopWatch(image){
 if(!nxLoopObserver)return;
 nxLoopVisibility.set(image,false);
 nxLoopObserver.observe(image);
 nxLoopDecorationMotion(image,nxCosmeticReduced());
}
function nxLoopDecoration(frame,accentOnly=false){
 const art=el('span','nx-loop-decoration');
 art.setAttribute('aria-hidden','true');
 const theme=nxCinematicDecorationTheme(frame);
 if(theme&&!accentOnly){art.classList.add('nx-cinematic-decoration');art.dataset.theme=theme;art.style.setProperty('--nx-cinematic-avatar','url("./assets/decorations/cinematic-'+theme.replaceAll('_','-')+'-art.webp")');}
 const image=el('img');
 image.alt='';image.draggable=false;image.decoding='async';image.loading='lazy';
 image.dataset.nxDecoration=frame;
 image.addEventListener('error',()=>{
  if(image.getAttribute('src')===nxLoopDecorationSource(frame,false)){
   image.dataset.nxLoopFailed='true';nxLoopDecorationMotion(image,true);
  }
 });
 nxLoopDecorationMotion(image,nxCosmeticReduced());
 art.append(image);
 return art;
}
// Observe only attached overlays. Handle recycled and moved message rows without retaining removed nodes.
if(nxLoopObserver&&typeof MutationObserver==='function'){
 const selector='img[data-nx-decoration]';
 const imagesIn=node=>node.nodeType===1?[...(node.matches(selector)?[node]:[]),...node.querySelectorAll(selector)]:[];
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.removedNodes)for(const image of imagesIn(node)){
   if(!image.isConnected){nxLoopObserver.unobserve(image);nxLoopVisibility.delete(image);}
  }
  for(const record of records)for(const node of record.addedNodes)for(const image of imagesIn(node)){
   if(image.isConnected&&!nxLoopVisibility.has(image))nxLoopWatch(image);
  }
 }).observe(document.documentElement,{childList:true,subtree:true});
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 for(const image of document.querySelectorAll('.nx-loop-decoration > img'))nxLoopDecorationMotion(image,nxCosmeticReduced());
 if(document.hidden)for(const card of document.querySelectorAll('.nx-cosmetic-profile'))nxClearIntro(card);
});
function nxLoopDecorationPreview(frame){
 const preview=el('span','nx-loop-decoration-preview');
 const avatar=el('span','nx-loop-decoration-preview-avatar');
 avatar.append(nxUiIcon('people'));
 preview.append(avatar,nxLoopDecoration(frame));
 return preview;
}

/* Individually articulated local SVG ornaments, not a rotation of the whole avatar.
   SVG paths are fixed catalogue data; each element has independent CSS timing. */
function nxLivingOrnaments(id,kind){
 const t=NX_PREMIUM_THEMES[id],host=el('span','nx-living-art nx-living-'+kind);
 host.dataset.theme=id;host.setAttribute('aria-hidden','true');if(!t)return host;
 host.style.setProperty('--nx-live-light',t.light);host.style.setProperty('--nx-live-metal',t.metal);host.style.setProperty('--nx-live-accent',t.accent);
 if(kind==='profile_frame'||kind==='nameplate'){
  host.classList.add('nx-material-motion');
  // Animate reflections on the material rather than scattering oversized glyphs.
  if(kind==='profile_frame')for(const side of ['top','right','bottom','left'])host.append(el('i','nx-material-rail nx-material-'+side));
  return host;
 }
 if(kind==='banner'&&nxLoopDecorationSpec(id)){
  const motion=nxLoopDecoration(id,true);motion.classList.add('nx-ambient-loop');host.append(motion);return host;
 }
 const shapes={
  midnight_hare:'<path d="M13 3A10 10 0 1 0 21 18 9 9 0 0 1 13 3Z" fill="L" stroke="M"/><path d="M18 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="L"/>',
  snow_bloom:'<g stroke="L" stroke-width="1.5" stroke-linecap="round">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 12 12)" d="M12 12V2m-3 3 3 3 3-3"/>').join('')+'</g><circle cx="12" cy="12" r="2" fill="M"/>',
  solar_crown:'<g fill="L"><path d="M12 0l2 7 5-5-1 7 6 3-6 2 1 7-5-4-2 7-2-7-5 4 1-7-6-2 6-3-1-7 5 5z"/></g><circle cx="12" cy="12" r="5" fill="M" stroke="L"/>',
  neon_phantom:'<path d="M12 1 23 12 12 23 1 12Z M12 6 18 12 12 18 6 12Z" fill="none" stroke="L" stroke-width="1.6"/><path d="M1 12h5m12 0h5" stroke="M" stroke-width="2"/>',
  ocean_bloom:'<circle cx="12" cy="12" r="9" fill="M" fill-opacity=".25" stroke="L" stroke-width="1.2"/><circle cx="9" cy="8" r="3" fill="L"/><path d="M7 18q6 3 10-3" fill="none" stroke="L"/>',
  royal_cathedral:'<path d="M12 1 21 9 18 19 12 23 6 19 3 9Z" fill="M" stroke="L"/><path d="M12 1 8 10 12 23 16 10Z" fill="L" fill-opacity=".8"/><path d="M3 9h18" stroke="L"/>',
  outlaw_heat:'<path d="M12 21C-8 8 4-3 12 6 20-3 32 8 12 21Z" fill="M" stroke="L" stroke-width="1.4"/><path d="M5 7q2-3 5 0" fill="none" stroke="L" stroke-width="2"/>'
 };
 const shape=shapes[id].replace(/"L"/g,'"'+t.light+'"').replace(/"M"/g,'"'+t.metal+'"');
 const count=kind==='frame'?3:kind==='profile_frame'?8:kind==='nameplate'?3:kind==='effect'?10:8;
 for(let i=0;i<count;i++){
  const piece=el('i','nx-living-piece');piece.style.setProperty('--nx-i',i);piece.style.setProperty('--nx-phase',(-i*.57)+'s');
  let x,y;
  if(kind==='profile_frame'){const spots=[[7,4],[50,3],[93,4],[97,35],[97,83],[50,97],[3,83],[3,35]];[x,y]=spots[i];}
  else if(kind==='frame'){[x,y]=[[18,12],[88,25],[75,90]][i];}
  else if(kind==='nameplate'){x=68+i*13;y=25+(i%2)*50;}
  else{x=8+(i*37)%86;y=12+(i*29)%74;}
  piece.style.setProperty('--nx-x',x+'%');piece.style.setProperty('--nx-y',y+'%');piece.style.setProperty('--nx-depth',((i%3-1)*12)+'px');piece.style.setProperty('--nx-tilt',(i%2?22:-22)+'deg');
  const template=document.createElement('template');template.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" focusable="false">'+shape+'</svg>';const depth=el('span','nx-spatial-ornament');depth.append(template.content.firstElementChild);piece.append(depth);host.append(piece);
 }
 return host;
}

function nxPremiumNode(id,kind){
 const host=el('span','nx-premium-art nx-premium-'+kind);host.dataset.theme=id;host.setAttribute('aria-hidden','true');
 const image=nxIllustratedAsset(id,kind);if(image){host.classList.add('nx-illustrated-layer');host.append(nxIllustratedImage(image,'nx-illustrated-image'));if(kind==='frame'||kind==='profile_frame'||kind==='nameplate')host.append(nxLivingOrnaments(id,kind));return host;}
 const markup=nxPremiumMarkup(id,kind,'nxp'+(++nxPremiumSerial));if(markup){const template=document.createElement('template');template.innerHTML=markup;host.append(template.content.firstElementChild);}
 if(kind==='frame'||kind==='profile_frame'||kind==='nameplate')host.append(nxLivingOrnaments(id,kind));
 return host;
}

/* Layout-sized frame parts: no stretching a whole ornate image over user text. */
function nxPremiumCrest(id){
 const t=NX_PREMIUM_THEMES[id],uid='nxcrest'+(++nxPremiumSerial);
 const host=el('span','nx-trim-crest-art');if(!t)return host;
 const markup=id==='midnight_hare'?nxHareIllustration('frame',uid):'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -65 116 119" aria-hidden="true"><defs><linearGradient id="'+uid+'"><stop stop-color="'+t.light+'"/><stop offset=".45" stop-color="'+t.metal+'"/><stop offset=".72" stop-color="'+t.ink+'"/><stop offset="1" stop-color="'+t.light+'"/></linearGradient></defs>'+nxPremiumMotif(t,'url(#'+uid+')')+'</svg>';
 const template=document.createElement('template');template.innerHTML=markup;host.append(template.content.firstElementChild);return host;
}
function nxPremiumTrim(id){
 const t=NX_PREMIUM_THEMES[id];if(!t)return null;
 const trim=el('span','nx-premium-art nx-safe-trim');trim.dataset.theme=id;trim.setAttribute('aria-hidden','true');
 const image=nxIllustratedAsset(id,'profile_frame');if(image){trim.classList.add('nx-illustrated-trim');trim.style.setProperty('--nx-trim-art','url("'+image+'")');for(const [k,v] of Object.entries({metal:t.metal,light:t.light,ink:t.ink}))trim.style.setProperty('--trim-'+k,v);trim.append(el('span','nx-art-frame-glint'));return trim;}
 for(const [k,v] of Object.entries({metal:t.metal,light:t.light,ink:t.ink,accent:t.accent}))trim.style.setProperty('--trim-'+k,v);
 for(const side of ['top','right','bottom','left']){
  const rail=el('span','nx-trim-rail nx-trim-'+side);rail.append(el('i','nx-trim-light'));trim.append(rail);
 }
 for(const side of ['tl','tr','bl','br']){const corner=el('span','nx-trim-corner nx-trim-'+side);corner.append(el('i','nx-trim-jewel'));trim.append(corner);}
 const crest=el('span','nx-trim-crest');crest.append(nxPremiumCrest(id));trim.append(crest);
 const lower=el('span','nx-trim-bottom-jewel');trim.append(lower);
 if(id==='midnight_hare'){for(const side of ['left','right']){const lace=el('span','nx-hare-lace nx-hare-lace-'+side);trim.append(lace);}}
 return trim;
}
const NX_MOTION_GLYPHS={midnight_hare:['☾','✦','·'],snow_bloom:['❄','✧','❄'],solar_crown:['✦','✧','·'],neon_phantom:['◇','⌁','▱'],ocean_bloom:['○','◌','✧'],royal_cathedral:['✦','◇','✧'],outlaw_heat:['♥','✦','·']};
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

/* Original short-form profile effects. Each theme has separate silhouettes, staging and motion. */
const NX_INTRO_DURATION=8000;
const NX_INTRO_SCENES={
 midnight_hare:{kind:'moon',count:6},
 snow_bloom:{kind:'winter',count:16},
 solar_crown:{kind:'sunrise',count:10},
 neon_phantom:{kind:'hologram',count:8},
 ocean_bloom:{kind:'undersea',count:12},
 royal_cathedral:{kind:'cathedral',count:8},
 outlaw_heat:{kind:'comic',count:9}
};
function nxIntroArt(id,uid='nxfx'){
 const t=NX_PREMIUM_THEMES[id],spec=NX_INTRO_SCENES[id];
 if(!t||!spec||!/^[a-zA-Z0-9_-]+$/.test(uid))return '';
 const motif=nxPremiumMotif(t,'url(#'+uid+'m)'),glow='url(#'+uid+'g)';
 const defs='<defs><linearGradient id="'+uid+'m" x2="1" y2="1"><stop stop-color="'+t.light+'"/><stop offset=".45" stop-color="'+t.metal+'"/><stop offset="1" stop-color="'+t.ink+'"/></linearGradient><radialGradient id="'+uid+'g"><stop stop-color="'+t.light+'" stop-opacity=".8"/><stop offset=".35" stop-color="'+t.accent+'" stop-opacity=".45"/><stop offset="1" stop-color="'+t.accent+'" stop-opacity="0"/></radialGradient></defs>';
 const group=(cls,body)=>'<g class="'+cls+'">'+body+'</g>';
 const place=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
 const star='<path d="M0 -11L3 -3 11 0 3 3 0 11 -3 3 -11 0 -3 -3Z" fill="'+t.light+'"/>';
 const heart='<path d="M0 9C-25 -6 -10 -21 0 -10C10 -21 25 -6 0 9Z" fill="#ff746e" stroke="#ffd6bf" stroke-width="1"/>';
 const butterfly='<g fill="#21162d" stroke="#dfc3ff" stroke-width="1.2"><path class="nx-fx-wing-left" d="M0 3C-36 -37 -48 5 -15 11C-38 24 -10 34 0 3Z"/><path class="nx-fx-wing-right" d="M0 3C36 -37 48 5 15 11C38 24 10 34 0 3Z"/><path d="M0 -7V13" stroke="#f9eaff" stroke-width="2"/></g>';
 const snow='<g stroke="#e9fdff" stroke-width="1.8" stroke-linecap="round">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="M0 0V-14M0 -8L-4 -11M0 -8L4 -11"/>').join('')+'</g>';
 let scene='',particles='';
 switch(id){
 case 'midnight_hare':
  scene=group('nx-fx-backdrop','<circle cx="140" cy="96" r="77" fill="'+glow+'"/><path d="M155 28A65 65 0 1 0 203 137A58 58 0 0 1 155 28Z" fill="#ded4f1" opacity=".9"/><path d="M0 250Q75 190 140 250T280 250V380H0Z" fill="#1e1530" opacity=".8"/>')+group('nx-fx-actor',place(140,244,1.55,motif));
  for(let i=0;i<spec.count;i++)particles+=place(35+i*42,190+i%3*36,.48+i%2*.18,group('nx-fx-particle nx-fx-butterfly',butterfly));
  break;
 case 'snow_bloom':
  scene=group('nx-fx-backdrop','<path d="M0 0H280V120L247 83 218 128 181 67 142 112 105 52 65 111 22 73 0 108Z" fill="#bde8ff" opacity=".7"/><path d="M0 380V280L49 245 104 297 171 242 228 279 280 224V380Z" fill="#cfefff" opacity=".62"/>')+group('nx-fx-actor',place(144,230,1.6,motif));
  for(let i=0;i<spec.count;i++)particles+=place((i*67+11)%270,20+(i*43)%320,.45+(i%4)*.23,group('nx-fx-particle',snow));
  break;
 case 'solar_crown':
  scene=group('nx-fx-backdrop','<circle cx="140" cy="190" r="170" fill="'+glow+'"/>'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 140 190)" d="M136 122L120 -15H160L144 122Z" fill="#ffd488" opacity=".25"/>').join(''))+group('nx-fx-actor',place(140,190,2.15,motif));
  for(let i=0;i<spec.count;i++)particles+=place((i*61+10)%270,100+(i*47)%250,.6+(i%3)*.3,group('nx-fx-particle',star));
  break;
 case 'neon_phantom':
  scene=group('nx-fx-backdrop','<path d="M0 55H90L125 90H280M0 115H45L110 180H280M0 290H90L125 255H280M0 350H50L110 290H280" fill="none" stroke="#52dbef" stroke-width="3" opacity=".6"/><path d="M0 195H280V208H0Z" fill="#ed80ff" opacity=".5"/>')+group('nx-fx-actor',place(140,205,2.1,motif));
  for(let i=0;i<spec.count;i++)particles+=place((i*53+10)%265,40+(i*59)%290,1,group('nx-fx-particle','<path d="M-18 -3H8L18 3H-8Z" fill="'+(i%2?'#5cf1ee':'#f5a1fd')+'"/>'));
  break;
 case 'ocean_bloom':
  scene=group('nx-fx-backdrop','<path d="M-20 235Q70 180 140 235T300 235V380H-20Z" fill="#167f9d" opacity=".62"/><path d="M-20 270Q70 200 140 270T300 270V380H-20Z" fill="#46cfc1" opacity=".38"/><path d="M0 380V285Q26 320 18 259M280 380V275Q246 320 255 246" stroke="#75ebc6" stroke-width="9" fill="none" stroke-linecap="round"/>')+group('nx-fx-actor',place(140,255,1.9,motif));
  for(let i=0;i<spec.count;i++)particles+=place((i*53+10)%270,70+(i*47)%290,1,group('nx-fx-particle','<circle r="'+(4+i%5*2)+'" fill="#99fcf1" fill-opacity=".12" stroke="#d1fff9" stroke-width="1.5"/><circle cx="-2" cy="-2" r="1.6" fill="#fff"/>'));
  break;
 case 'royal_cathedral':
  scene=group('nx-fx-backdrop','<path d="M20 340V115Q140 -45 260 115V340Z" fill="#30254e" fill-opacity=".8" stroke="#e8bd77" stroke-width="3"/><path d="M42 340V125Q140 0 238 125V340Z" fill="none" stroke="#e4c38f" stroke-width="2"/>'+Array.from({length:6},(_,i)=>'<path d="M140 110L'+(30+i*44)+' 335H'+(66+i*44)+'Z" fill="'+(i%2?'#b28aff':'#ffd88a')+'" opacity=".25"/>').join(''))+group('nx-fx-actor',place(140,210,1.85,motif));
  for(let i=0;i<spec.count;i++)particles+=place((i*57+12)%255,45+(i*61)%280,.8,group('nx-fx-particle',star));
  break;
 case 'outlaw_heat':
  scene=group('nx-fx-backdrop','<path d="M140 12L156 110 250 40 209 143 280 152 222 196 278 272 184 255 155 380 120 267 16 320 60 222 0 200 65 166 12 75 112 118Z" fill="#9d303b" fill-opacity=".6" stroke="#ffe1b8" stroke-width="2"/><path d="M0 310L100 265 65 380H0ZM280 30L204 130 280 98Z" fill="#1b1726"/>')+group('nx-fx-actor','<g transform="translate(140 230)"><path d="M-100 130L-87 50 -49 15 -30 0H30L49 15 87 50 100 130Z" fill="#a83e43" stroke="#f0c2a6" stroke-width="3"/><path d="M-53 21L-15 74 0 42 15 74 53 21 42 100H-42Z" fill="#321e28" stroke="#e7b495" stroke-width="2"/>'+place(0,-25,1.7,motif)+'</g>');
  for(let i=0;i<spec.count;i++)particles+=place((i*61+13)%260,55+(i*41)%290,.55+(i%3)*.25,group('nx-fx-particle',i%2?heart:star));
  break;
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+defs+scene+particles+'</svg>';
}
function nxClearIntro(card){card.querySelectorAll('.nx-profile-intro-effect').forEach(n=>{clearTimeout(n._nxIntroTimer);n._nxDispose?.();n.remove();});}
function nxPlayIntroEffect(card,id){
 if(!card?.isConnected||!card.querySelector('.profile-banner'))return false;
 nxClearIntro(card);
 if(typeof nxArtTheme==='function')id=nxArtTheme(id,'effect')||id;
 if(nxCosmeticReduced()||!NX_INTRO_SCENES[id])return false;
 const layer=el('div','nx-profile-intro-effect nx-full-profile-effect');layer.dataset.theme=id;layer.setAttribute('aria-hidden','true');
 const template=document.createElement('template');template.innerHTML=nxIntroArt(id,'nxintro'+(++nxPremiumSerial));layer.append(template.content.firstElementChild);
 const picture=typeof nxIllustratedAsset==='function'?nxIllustratedAsset(id,'effect'):'';
 const cleanup=()=>{clearTimeout(layer._nxIntroTimer);layer._nxDispose?.();layer.remove();};
 layer.addEventListener('animationend',e=>{if(e.target===layer&&e.animationName==='nxIntroLifetime')cleanup();});
 const start=()=>{clearTimeout(layer._nxIntroTimer);layer.classList?.remove('nx-effect-loading');layer._nxIntroTimer=setTimeout(cleanup,NX_INTRO_DURATION+150);};
 if(!picture){layer.append(nxLivingOrnaments(id,'effect'));card.append(layer);start();return true;}
 // Keep the original illustration stationary and faint. The separate APNG has independent
 // articulated motion in each frame, a transparent center/background and no runtime 3D.
 layer.prepend(nxIllustratedImage(picture,'nx-cinematic-fx-back'));
 layer.classList.add('nx-illustrated-intro','nx-multilayer-intro','nx-cinematic-intro','nx-effect-loading','nx-articulated-intro');
 const motion=el('img','nx-illustrated-fx nx-articulated-reveal');motion.alt='';motion.draggable=false;motion.decoding='async';layer.append(motion);
 const src='./assets/decorations/reveal-'+id.replaceAll('_','-')+'.png';
 let url='',disposed=false,started=false;
 const abort=new AbortController();
 layer._nxDispose=()=>{if(disposed)return;disposed=true;abort.abort();if(url)URL.revokeObjectURL(url);};
 const ready=()=>{if(disposed||started)return;if(!layer.isConnected){cleanup();return;}started=true;if(nxCosmeticReduced()||document.hidden){cleanup();return;}start();};
 const fallback=()=>{if(disposed||started)return;if(!layer.isConnected){cleanup();return;}motion.remove();layer.classList.remove('nx-articulated-intro','nx-cinematic-intro','nx-multilayer-intro','nx-illustrated-intro');layer.querySelector('.nx-cinematic-fx-back')?.remove();ready();};
 motion.addEventListener('load',ready,{once:true});motion.addEventListener('error',fallback,{once:true});
 card.append(layer);
 // Cache the network response, but use a fresh object URL so replay restarts from frame one.
 layer._nxIntroTimer=setTimeout(fallback,8000);
 fetch(src,{cache:'force-cache',signal:abort.signal}).then(r=>{if(!r.ok)throw Error('Effect unavailable');return r.blob();}).then(blob=>{
  if(disposed||started)return;if(!layer.isConnected){cleanup();return;}
  url=URL.createObjectURL(blob);motion.src=url;
 }).catch(()=>{if(!disposed)fallback();});
 return true;
}

/* Independent foreground and environmental layers, using original local artwork. */
const NX_ART_MOTION={
 midnight_hare:{objects:['ribbon','moon','ribbon']},
 snow_bloom:{objects:['ice','aurora','ice']},
 solar_crown:{objects:['sunray','sunring','sunray']},
 neon_phantom:{objects:['scan','circuit','scan']},
 ocean_bloom:{objects:['wave','caustic','wave']},
 royal_cathedral:{objects:['glass','arch','glass']},
 outlaw_heat:{objects:['comic','heart','comic']}
};
function nxArtMotionLayers(layer,id){
 const spec=NX_ART_MOTION[id];if(!spec)return;
 const environment=el('span','nx-art-environment');environment.setAttribute('aria-hidden','true');
 spec.objects.forEach((kind,i)=>{const node=el('i','nx-art-object nx-art-object-'+kind);node.style.setProperty('--fx-index',String(i));environment.append(node);});
 layer.append(environment);
}

function nxPremiumReplay(card){
 return nxPlayIntroEffect(card,card?._nxCosmeticSnapshot?.data.effect);
}
function nxPremiumMotionMessage(){
 const root=document.documentElement;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return 'Your device has reduced motion enabled.';
 if(root.dataset.reduceMotion==='true')return 'Reduced motion is enabled in Nexus Appearance.';
 if(root.dataset.profileMotion==='false')return 'Profile animations are turned off in Nexus Appearance.';
 return 'No profile effect selected.';
}

function nxPaintPremium(card,c){
 card.querySelectorAll('.nx-premium-art').forEach(n=>n.remove());
 const avatar=card.querySelector('.profile-content .avatar');
 const name=card.querySelector('.nx-profile-nameplate');
 card.classList.toggle('nx-premium-card',!!NX_PREMIUM_THEMES[c.profile_frame]);card.dataset.nxPremiumTheme=NX_PREMIUM_THEMES[c.profile_frame]?c.profile_frame:'';
 if(NX_PREMIUM_THEMES[c.profile_frame]){card.append(nxPremiumTrim(c.profile_frame));const motion=nxLivingOrnaments(c.profile_frame,'profile_frame');motion.classList.add('nx-premium-art','nx-live-frame-overlay');card.append(motion);}
 nxClearIntro(card);
 const decoration=nxArtTheme(c.frame,'frame'),plate=nxArtTheme(c.nameplate,'nameplate');
 if(name){name.style.removeProperty('--nx-plate-metal');name.style.removeProperty('--nx-plate-light');}
 if(avatar&&nxLoopDecorationSpec(c.frame)){
  const loop=nxLoopDecoration(c.frame);
  loop.classList.add('nx-premium-art');
  avatar.append(loop);
 }else if(avatar&&decoration){avatar.append(nxPremiumNode(decoration,'frame'));const polish=el('span','nx-premium-art nx-jewelled-ring');polish.dataset.theme=decoration;polish.style.setProperty('--nx-gem',NX_PREMIUM_THEMES[decoration].light);polish.style.setProperty('--nx-metal',NX_PREMIUM_THEMES[decoration].metal);polish.setAttribute('aria-hidden','true');avatar.append(polish,nxPremiumMotion(decoration,'avatar'));}
 if(name&&plate){
  const image=nxIllustratedAsset(plate,'nameplate');
  const ornament=image?el('span','nx-premium-art nx-nameplate-trim'):nxPremiumNode(plate,'nameplate');
  if(image){
   ornament.dataset.theme=plate;
   ornament.setAttribute('aria-hidden','true');
   ornament.style.setProperty('--nx-nameplate-art','url("'+image+'")');
  }
  name.style.setProperty('--nx-plate-metal',NX_PREMIUM_THEMES[plate].metal);name.style.setProperty('--nx-plate-light',NX_PREMIUM_THEMES[plate].light);name.prepend(ornament);const motion=nxLivingOrnaments(plate,'nameplate');motion.classList.add('nx-premium-art','nx-profile-plate-motion');name.append(motion);
 }
}

/* Shared identity cosmetics: existing authorized profile RPC, visible rows only,
   session-scoped cache and four concurrent requests. No schema or policy changes. */
const nxWearCache=new Map(),nxWearQueue=[],nxWearJobs=new Map();
let nxWearActive=0,nxWearScope='',nxWearObserver=null;
function nxWearSession(){
 const key=String(epoch)+':'+(user?.id||'');
 if(key!==nxWearScope){nxWearScope=key;nxWearCache.clear();nxWearJobs.clear();for(const job of nxWearQueue.splice(0))job.resolve(null);}
 return key;
}
function nxWearPump(){
 while(nxWearActive<4&&nxWearQueue.length){
  const job=nxWearQueue.shift();
  if(job.scope!==nxWearSession()){job.resolve(null);continue;}
  nxWearActive++;
  nxCosmeticsGet(job.id).then(c=>{
   if(job.scope!==nxWearSession())return null;
   if(nxWearJobs.get(job.id)!==job)return nxWearCache.get(job.id)?.data||null;
   const data={frame:c.frame,nameplate:c.nameplate};
   nxWearCache.set(job.id,{data,until:Date.now()+90000});return data;
  }).catch(()=>{if(job.scope===nxWearSession()&&nxWearJobs.get(job.id)===job)nxWearCache.set(job.id,{data:null,until:Date.now()+20000});return null;}).then(job.resolve).finally(()=>{
   if(nxWearJobs.get(job.id)===job)nxWearJobs.delete(job.id);nxWearActive--;nxWearPump();
  });
 }
}
function nxWearLoad(id){
 const scope=nxWearSession(),cached=nxWearCache.get(id);
 if(cached&&cached.until>Date.now())return Promise.resolve(cached.data);
 const existing=nxWearJobs.get(id);if(existing)return existing.promise;
 let resolve;const promise=new Promise(r=>resolve=r);
 const job={scope,id,promise,resolve};nxWearJobs.set(id,job);nxWearQueue.push(job);nxWearPump();return promise;
}
function nxWearPaint(node,kind,data){
 if(kind==='avatar'){
  const frame=data?.frame,theme=nxArtTheme(frame,'frame');const current=node.querySelector(':scope > .nx-worn-avatar');if(theme&&current?.dataset.frame===frame)return;
  current?.remove();node.classList.remove('nx-worn-avatar-host');if(!theme)return;
  const art=nxLoopDecorationSpec(frame)?nxLoopDecoration(frame):nxPremiumNode(theme,'frame');
  art.dataset.frame=frame;art.classList.add('nx-worn-avatar');node.classList.add('nx-worn-avatar-host');node.append(art);
 }else{
  const theme=nxArtTheme(data?.nameplate,'nameplate');const current=node.querySelector(':scope > .nx-worn-plate-motion');if(theme&&current?.dataset.theme===theme&&node.classList.contains('nx-worn-plate'))return;
  current?.remove();node.classList.remove('nx-worn-plate');node.style.removeProperty('--nx-worn-image');node.style.removeProperty('--nx-worn-tint');node.style.removeProperty('--nx-worn-light');if(!theme)return;
  const t=NX_PREMIUM_THEMES[theme],src=nxIllustratedAsset(theme,'nameplate');
  node.style.setProperty('--nx-worn-tint',t.ink);node.style.setProperty('--nx-worn-light',t.light);
  if(src)node.style.setProperty('--nx-worn-image','url("'+src+'")');
  node.classList.add('nx-worn-plate');const motion=nxLivingOrnaments(theme,'nameplate');motion.classList.add('nx-worn-plate-motion');node.append(motion);
 }
}
function nxWearResolve(node){
 const id=node.dataset.nxWearUser,kind=node.dataset.nxWearKind,scope=nxWearSession();
 if(!node.isConnected||!user||!id||(kind==='avatar'&&node.closest('.profile-hero,.nx-cosmetic-profile')))return;
 nxWearLoad(id).then(data=>{if(node.isConnected&&scope===nxWearSession()&&node.dataset.nxWearUser===id&&node.dataset.nxWearKind===kind)nxWearPaint(node,kind,data);});
}
function nxWearClear(node){
 const kind=node.dataset.nxWearKind;
 if(!kind)return;
 nxWearObserver?.unobserve(node);
 delete node.dataset.nxWearUser;
 delete node.dataset.nxWearKind;
 nxWearPaint(node,kind,null);
}
function nxWearIdentity(node,id,kind='plate'){
 if(!node||!user||typeof id!=='string'||!(/^[0-9a-f-]{36}$/i.test(id)))return node;
 if(node.dataset.nxWearUser!==id){nxWearPaint(node,kind,null);node.dataset.nxWearUser=id;}
 node.dataset.nxWearKind=kind;
 queueMicrotask(()=>{
  if(!node.isConnected||node.dataset.nxWearUser!==id||node.dataset.nxWearKind!==kind||(kind==='avatar'&&node.closest('.profile-hero,.nx-cosmetic-profile')))return;
  if(typeof IntersectionObserver==='undefined'){nxWearResolve(node);return;}
  if(!nxWearObserver)nxWearObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){nxWearObserver.unobserve(entry.target);nxWearResolve(entry.target);}}, {rootMargin:'80px'});
  nxWearObserver.observe(node);
  // Detached elements must not remain retained by the observer.
  setTimeout(()=>{if(!node.isConnected)nxWearObserver?.unobserve(node);},10000);
 });return node;
}
function nxWearSaved(id,c){
 nxWearSession();const data={frame:c.frame,nameplate:c.nameplate};
 nxWearCache.set(id,{data,until:Date.now()+90000});nxWearJobs.delete(id);
 for(const node of document.querySelectorAll('[data-nx-wear-user]'))if(node.dataset.nxWearUser===id&&!node.closest('.profile-hero,.nx-cosmetic-profile'))nxWearPaint(node,node.dataset.nxWearKind,data);
}

async function nxSaveCosmeticSelection(c){const uid=user?.id,scope=epoch;const result=await rpc('nx_cosmetics_save_v2',{p_banner:c.banner,p_avatar:c.animated_avatar,p_gradient:c.gradient,p_frame:c.frame,p_nameplate:c.nameplate,p_effect:c.effect,p_profile_frame:c.profile_frame});if(uid===user?.id&&scope===epoch)nxWearSaved(uid,c);return result;}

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
 if(!card.matches('.nx-profile-v2,.nx-store-live-preview,.nx-studio-preview .profile-hero'))return;
 const family=nxSceneFamily(c);card.dataset.nxScene=family;
 card.querySelectorAll('.nx-scene-layer').forEach(n=>n.remove());
 if(family!=='plain'){
  if(!nxArtTheme(c.effect,'effect'))nxSceneLayer(card,family,'ambient',12);
  const avatar=card.querySelector('.profile-content .avatar');if(avatar&&!nxArtTheme(c.frame,'frame'))nxSceneLayer(avatar,family,'avatar',7);
 }
 if(card.classList.contains('nx-profile-v2')&&!card.dataset.nxRevealed){card.dataset.nxRevealed='1';nxPlayProfileReveal(card);}
}

/* Original illustrated profile covers, built locally so uploads and saved IDs stay intact. */
/* Matching illustrated environments use local collection artwork.
   The first two scenes crop the landscape-only region of the original concept.
   The remaining five reuse their full original effect illustration, without UI text. */
const NX_BUNDLE_SCENES={
 midnight_hare:{title:'Moonlit Cathedral',crop:[322,174,285,220],size:[720,585],position:'50% 45%'},
 snow_bloom:{title:'Frozen Aurora',crop:[321,129,285,218],size:[720,524],position:'50% 48%'},
 solar_crown:{title:'Solar Eclipse',position:'50% 42%'},
 neon_phantom:{title:'Phantom Rift',position:'53% 40%'},
 ocean_bloom:{title:'Luminous Coral',position:'50% 52%'},
 royal_cathedral:{title:'Amethyst Sanctuary',position:'50% 43%'},
 outlaw_heat:{title:'Crimson Outlaw',position:'50% 40%'}
};
const nxBundleSceneCache=new Map();
function nxBundleSceneSource(id){
 const spec=NX_BUNDLE_SCENES[id];if(!spec)return '';
 if(nxBundleSceneCache.has(id))return nxBundleSceneCache.get(id);
 let src=nxIllustratedAsset(id,'effect');
 if(spec.crop){const hero=nxIllustratedAsset(id,'hero');if(hero){
  const [x,y,w,h]=spec.crop,[iw,ih]=spec.size;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(' ')+'"><image href="'+hero+'" width="'+iw+'" height="'+ih+'" preserveAspectRatio="none"/></svg>';
  src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 }}
 nxBundleSceneCache.set(id,src);return src;
}
function nxPaintBundleEnvironment(card,id){
 card.querySelector(':scope > .nx-bundle-environment')?.remove();
 card.classList.toggle('nx-bundle-scene',!!NX_BUNDLE_SCENES[id]);
 if(!NX_BUNDLE_SCENES[id]){delete card.dataset.nxBundleScene;return;}
 const source=nxBundleSceneSource(id);if(!source)return;
 card.dataset.nxBundleScene=id;const theme=NX_PREMIUM_THEMES[id],layer=el('div','nx-bundle-environment');
 layer.setAttribute('aria-hidden','true');layer.style.setProperty('--nx-scene-accent',theme.accent);layer.style.setProperty('--nx-scene-ink',theme.ink);
 const art=nxIllustratedImage(source,'nx-bundle-backdrop');art.style.objectPosition=NX_BUNDLE_SCENES[id].position;
 layer.append(art,el('span','nx-bundle-atmosphere'));
 const particles=el('span','nx-bundle-particles');particles.dataset.theme=id;
 for(let i=0;i<10;i++){const mote=el('i','nx-bundle-mote');mote.style.setProperty('--mx',((i*73+13)%92+4)+'%');mote.style.setProperty('--my',((i*41+17)%86+7)+'%');mote.style.setProperty('--mz',((i%3-1)*26)+'px');mote.style.setProperty('--md',(-i*.91)+'s');mote.style.setProperty('--ms',(2+i%4)+'px');particles.append(mote);}
 layer.append(particles);card.prepend(layer);
}

const NX_COVER_PALETTES={
 aurora:['#111c38','#256b78','#96ffe0','#d3b7ff'],ember:['#291725','#923d32','#ffac59','#ffe0a2'],
 ocean:['#071d35','#126377','#78d9e6','#cffbf5'],midnight:['#110f2a','#3d2868','#a48df0','#f3dfff'],
 ceo_nebula:['#170b32','#66307d','#d98bff','#8deaff'],ceo_gold:['#201510','#75501c','#e4ac4d','#fff0b1']
};
function nxCoverArtwork(id){
 if(Object.hasOwn(NX_PREMIUM_THEMES,id))return nxBundleSceneSource(id);
 const p=NX_COVER_PALETTES[id];if(!p)return '';
 const [dark,mid,glow,light]=p;
 const stars=Array.from({length:64},(_,i)=>'<circle cx="'+((i*137+31)%900)+'" cy="'+((i*71+17)%286)+'" r="'+(i%8===0?1.8:.65)+'" fill="'+light+'" opacity="'+(.18+i%5*.13)+'"/>').join('');
 let terrain='';
 if(id==='ocean')terrain='<path d="M0 214Q150 135 300 205T600 180T900 175V300H0Z" fill="'+mid+'" opacity=".65"/><path d="M0 260Q175 190 350 244T700 219T900 240V300H0Z" fill="'+dark+'"/>';
 else if(id==='ember'||id==='ceo_gold')terrain='<path d="M0 250L135 157 235 235 410 112 530 225 675 140 900 235V300H0Z" fill="'+dark+'"/><path d="M0 280Q240 205 455 268T900 250V300H0Z" fill="'+mid+'" opacity=".55"/>';
 else terrain='<path d="M0 255L110 182 170 222 290 124 430 242 550 171 720 248 810 190 900 230V300H0Z" fill="'+dark+'" opacity=".86"/><path d="M0 275L170 230 315 266 535 215 700 272 900 238V300H0Z" fill="'+dark+'"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300"><defs><linearGradient id="sky" x2=".8" y2="1"><stop stop-color="'+dark+'"/><stop offset=".6" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><radialGradient id="halo"><stop stop-color="'+light+'" stop-opacity=".8"/><stop offset=".25" stop-color="'+glow+'" stop-opacity=".3"/><stop offset="1" stop-color="'+glow+'" stop-opacity="0"/></radialGradient><filter id="blur"><feGaussianBlur stdDeviation="12"/></filter><linearGradient id="ribbon"><stop stop-color="'+glow+'" stop-opacity="0"/><stop offset=".48" stop-color="'+glow+'" stop-opacity=".7"/><stop offset="1" stop-color="'+light+'" stop-opacity="0"/></linearGradient></defs><rect width="900" height="300" fill="url(#sky)"/>'+stars+'<circle cx="695" cy="92" r="130" fill="url(#halo)"/><circle cx="695" cy="92" r="35" fill="'+light+'" opacity=".93"/><circle cx="686" cy="84" r="8" fill="'+mid+'" opacity=".16"/><path d="M-80 172Q130 -20 365 104T940 26" fill="none" stroke="url(#ribbon)" stroke-width="45" filter="url(#blur)"/><path d="M-80 172Q130 -20 365 104T940 26" fill="none" stroke="url(#ribbon)" stroke-width="2"/>'+terrain+'</svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function nxPaintCover(banner,c){
 banner.querySelector('.nx-original-cover')?.remove();banner.querySelector('.nx-cover-motion')?.remove();
 const isBundle=Object.hasOwn(NX_PREMIUM_THEMES,c.gradient);if(c.banner&&!isBundle)return;
 const src=nxCoverArtwork(c.gradient);if(!src)return;
 const art=nxIllustratedImage(src,'nx-original-cover'+(isBundle?' nx-bundle-cover':''));if(isBundle){art.style.objectPosition=NX_BUNDLE_SCENES[c.gradient].position;banner.style.setProperty('--nx-scene-accent',NX_PREMIUM_THEMES[c.gradient].accent);}else banner.style.removeProperty('--nx-scene-accent');banner.prepend(art);
 const theme=isBundle?c.gradient:({aurora:'snow_bloom',ember:'solar_crown',ocean:'ocean_bloom',midnight:'midnight_hare',ceo_nebula:'neon_phantom',ceo_gold:'royal_cathedral'})[c.gradient];
 if(theme){const motion=nxLivingOrnaments(theme,'banner');motion.classList.add('nx-cover-motion');banner.append(motion);}
}

function nxPaintCosmetics(card,p,data) {
 const c=nxCosmeticClean(data,p.id),banner=card.querySelector('.profile-banner'),avatar=card.querySelector('.profile-content .avatar'),name=card.querySelector('.nx-profile-nameplate');
 if(!banner||!avatar||!name)return;
 const still=nxCosmeticReduced();
 card.classList.add('nx-cosmetic-profile');card.dataset.nxEffect=c.effect;
 card._nxCosmeticSnapshot={profile:p,data:c,still};banner.dataset.nxGradient=c.gradient;avatar.dataset.nxFrame=c.frame;name.dataset.nxNameplate=c.nameplate;
 banner.querySelector('.nx-profile-cover')?.remove();
 if(c.banner&&!Object.hasOwn(NX_PREMIUM_THEMES,c.gradient)&&(!c.banner.startsWith('data:image/gif;')||!still))banner.append(nxArtImage(c.banner,'nx-profile-cover'));
 nxPaintCover(banner,c);nxPaintBundleEnvironment(card,c.gradient);
 // Always restore the normal static avatar before applying animation.
 paintAvatar(avatar,p,true);
 if(c.animated_avatar&&!still){
  const img=nxArtImage(c.animated_avatar,'nx-animated-avatar');
  for(const child of [...avatar.childNodes])if(!(child.nodeType===1&&child.classList.contains('dot')))child.remove();
  avatar.prepend(img);
 }
 nxPaintProfileScene(card,c);
 nxPaintPremium(card,c);
 if(!still)for(const layer of card.querySelectorAll('.nx-motion-layer,.nx-safe-trim'))layer.classList.add('nx-motion-start');
 if(card.classList.contains('nx-profile-v2')&&!card.dataset.nxIntroOpened){card.dataset.nxIntroOpened='1';nxPlayIntroEffect(card,c.effect);}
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
function nxOpenCosmetics() { return nxOpenProfileEditor('styles'); }

function nxOpenProfileEditor(initialPage) {
 if(!user||!me)return;
 const uid=user.id, token=epoch, body=modal('Edit profile');
 body.classList.add('profile-editor');
 $('dialog').classList.add('nx-profile-studio-dialog');
 const studio=el('section','nx-profile-studio');
 body.append(studio);
 const currentAccount=()=>uid===user?.id&&token===epoch;
 const active=()=>currentAccount()&&studio.isConnected&&$('dialog').open;
 const defaults={username:'',bio:'',status_text:'',presence:'available',accent:'#7469ed',avatar_style:'initial',avatar_data:''};
 const saved=Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,me[key]||value]));
 const draft={...saved};
 let savedStyle=null, style={...NX_COSMETIC_DEFAULTS}, busy=false, saving=false, styleLoading=false, category='frame';
 const changed=(base,next)=>Object.fromEntries(Object.entries(base||{}).filter(([key,value])=>next[key]!==value).map(([key])=>[key,next[key]]));
 const profileDirty=()=>Object.keys(changed(saved,draft)).length>0;
 const styleDirty=()=>Object.keys(changed(savedStyle,style)).length>0;
 const dirty=()=>profileDirty()||styleDirty();
 const nav=el('nav','nx-studio-tabs');
 nav.setAttribute('aria-label','Profile editor sections');
 const layout=el('div','nx-studio-layout'), fields=el('div','nx-studio-fields');
 const panels={identity:el('fieldset','nx-studio-panel'),images:el('fieldset','nx-studio-panel'),styles:el('fieldset','nx-studio-panel')};
 fields.append(...Object.values(panels));
 const preview=el('section','nx-studio-preview');
 const previewHead=el('div','nx-studio-preview-head');
 previewHead.append(el('h2','','Live preview'));
 const card=profileCard({...me,...draft},null,false);
 const replay=btn('Replay effect',()=>{if(!nxPremiumReplay(card))feedback.textContent=nxPremiumMotionMessage();},'ghost');
 replay.hidden=true;
 previewHead.append(replay);
 preview.append(previewHead,card);
 layout.append(fields,preview);
 const feedback=el('p','nx-studio-status muted','');
 feedback.setAttribute('role','status');
 const bar=el('div','nx-studio-save');
 const reset=btn('Discard changes',()=>{
  Object.assign(draft,saved);
  style={...(savedStyle||NX_COSMETIC_DEFAULTS)};
  for(const [key,input] of Object.entries(inputs))input.value=saved[key];
  dialogError('');
  render();
 },'ghost');
 const save=btn('Save changes',saveProfile,'primary');
 const buttons=el('div','nx-studio-save-actions');
 buttons.append(reset,save);
 bar.append(feedback,buttons);
 studio.append(nav,layout,bar);
 const tabs={};
 for(const [key,label] of [['identity','Identity'],['images','Images'],['styles','Styles'],['preview','Preview']]){
  tabs[key]=btn('',()=>showPage(key,true),'ghost');
  tabs[key].textContent=label;
  nav.append(tabs[key]);
 }
 function showPage(page,scroll=false){
  studio.dataset.page=page;
  for(const [key,node] of Object.entries(panels))node.hidden=key!==page;
  for(const [key,tab] of Object.entries(tabs))tab.setAttribute('aria-current',key===page?'true':'false');
  if(scroll)body.scrollTop=0;
  if(page==='preview'&&!replay.hidden)nxPremiumReplay(card);
 }

 panels.identity.append(el('h2','','Identity'));
 const inputs={};
 function addField(panel,key,label,tag,max){
  const entry=el('div','nx-studio-field'), input=el(tag);
  input.id='nx-studio-'+key;
  const caption=el('label','',label);
  caption.htmlFor=input.id;
  if(max)input.maxLength=max;
  if(tag==='textarea')input.rows=4;
  if(key==='accent')input.type='color';
  if(key==='presence')for(const value of ['available','away','busy','invisible']){
   const option=el('option','',presenceLabel(value));option.value=value;input.append(option);
  }
  input.value=saved[key];
  entry.append(caption,input);
  if(max&&tag==='textarea'){
   const count=el('small','muted');
   const update=()=>{count.textContent=input.value.length+' / '+max;};
   update();
   input.addEventListener('input',update);
   entry.append(count);
   input._nxUpdateCount=update;
  }
  inputs[key]=input;
  input.oninput=()=>{draft[key]=input.value.trim();renderPreview();sync();};
  panel.append(entry);
 }
 addField(panels.identity,'username','Display name','input',32);
 addField(panels.identity,'bio','About me','textarea',240);
 addField(panels.identity,'status_text','Custom status','input',80);
 addField(panels.identity,'presence','Preferred availability','select');
 addField(panels.identity,'accent','Profile colour','input');

 panels.images.append(el('h2','','Images'));
 const imageRows=[];
 function imageRow(label,key,accept,process,details,cosmetic=false){
  const row=el('section','nx-studio-image');
  const copy=el('div','nx-studio-image-copy');
  copy.append(el('h3','',label),el('small','muted',details));
  const controls=el('div','nx-studio-image-actions');
  const file=el('input');file.type='file';file.accept=accept;file.hidden=true;
  file.setAttribute('aria-label',label+' file');
  const pick=btn('Change '+label.toLowerCase(),()=>file.click(),'ghost');
  const remove=btn('Remove '+label.toLowerCase(),()=>{
   (cosmetic?style:draft)[key]='';
   render();
  },'ghost');
  file.onchange=async()=>{
   const selected=file.files?.[0];
   file.value='';
   if(!selected||!active()||busy||saving)return;
   busy=true;dialogError('');sync();
   try{
    const image=await process(selected);
    if(active()){
     (cosmetic?style:draft)[key]=image;
     if(key==='banner')style.gradient='default';
     if(key==='avatar_data'&&savedStyle)style.animated_avatar='';
     render();
    }
   }catch(e){if(active())dialogError(e);}
   finally{busy=false;if(active())sync();}
  };
  controls.append(pick,remove,file);row.append(copy,controls);panels.images.append(row);
  imageRows.push({key,pick,remove,cosmetic});
 }
 imageRow('Avatar','avatar_data','image/jpeg,image/png,image/webp',avatarFile,'JPG, PNG or WebP · up to 10 MB');
 const presets=el('div','avatar-choice nx-studio-presets');
 for(const [id,symbol] of Object.entries(avatarStyles)){
  const b=btn(symbol,()=>{draft.avatar_style=id;draft.avatar_data='';style.animated_avatar='';render();},'ghost');
  b.dataset.style=id;
  b.setAttribute('aria-label',id==='initial'?'Use your initial':'Use '+id+' avatar');
  presets.append(b);
 }
 panels.images.append(presets);
 imageRow('Animated avatar','animated_avatar','image/gif',file=>nxCosmeticUpload(file,'animated_avatar'),'GIF · up to 74 KB. Plays when profile motion is on.',true);
 imageRow('Banner','banner','image/jpeg,image/png,image/webp,image/gif',file=>nxCosmeticUpload(file,'banner'),'Images are cropped to 3:1. GIFs up to 89 KB.',true);

 const styleTitle=el('div','nx-studio-section-head');
 styleTitle.append(el('h2','','Styles'),btn('Browse Store',()=>{if(studio._nxCanLeave())nxStyleGallery();},'ghost'));
 const sections={frame:'Avatar decorations',nameplate:'Nameplates',profile_frame:'Frames',effect:'Effects',gradient:'Backgrounds'};
 const group=el('div','nx-studio-style-tabs');group.setAttribute('role','group');group.setAttribute('aria-label','Cosmetic type');
 for(const [key,label] of Object.entries(sections)){
  const b=btn(label,()=>{category=key;renderStyles();},'ghost');
  b.dataset.category=key;
  group.append(b);
 }
 const choices=el('div','nx-studio-style-grid');
 const styleState=el('div','nx-studio-load');
 const styleStatus=el('p','muted');styleStatus.setAttribute('role','status');
 const retry=btn('Retry loading styles',loadStyles,'ghost');
 styleState.append(styleStatus,retry);
 panels.styles.append(styleTitle,styleState,group,choices);

 function renderStyles(){
  for(const button of group.children)button.setAttribute('aria-pressed',String(button.dataset.category===category));
  choices.replaceChildren();
  if(!savedStyle)return;
  const options=nxCosmeticChoices(category,uid);
  if(category!=='gradient')options.sort(([a],[b])=>{
   const priority=value=>value==='none'?0:Object.hasOwn(NX_PREMIUM_THEMES,value)?1:2;
   return priority(a)-priority(b);
  });
  for(const [value,title] of options){
   const b=btn('',()=>{
    style[category]=value;
    for(const option of choices.children)option.setAttribute('aria-pressed',String(option.dataset.value===value));
    renderPreview();sync();
    if(category==='effect'&&preview.getClientRects().length)nxPremiumReplay(card);
   },'nx-studio-style');
   b.dataset.value=value;
   b.setAttribute('aria-pressed',String(style[category]===value));
   const artwork=nxArtTheme(value,category);
   const swatch=el('span','nx-cosmetic-swatch');
   swatch.dataset.value=value;swatch.dataset.kind=category;swatch.setAttribute('aria-hidden','true');
   if(category==='frame'&&nxLoopDecorationSpec(value))swatch.append(nxLoopDecorationPreview(value));
   else if(category==='gradient'&&nxCoverArtwork(value))swatch.append(nxIllustratedImage(nxCoverArtwork(value),'nx-cover-swatch'));
   else if(artwork)swatch.append(nxPremiumNode(artwork,category));
   else if(value==='none')swatch.append(nxUiIcon('close'));
   b.append(swatch,el('span','',title));
   choices.append(b);
  }
 }
 function renderPreview(){
  const profile={...me,...draft};
  nxProfileNameLabel(card.querySelector('.nx-profile-nameplate bdi'),draft.username);
  card.querySelector('.profile-banner').style.background='linear-gradient(125deg,'+draft.accent+',#222638)';
  const status=card.querySelector('.nx-profile-status');
  status.hidden=!draft.status_text;
  status.textContent=draft.status_text;
  card.querySelector('.nx-profile-presence').textContent=presenceLabel(draft.presence);
  card.querySelector('.nx-profile-bio').textContent=draft.bio||'No bio yet.';
  nxPaintCosmetics(card,profile,style);
  replay.hidden=!nxArtTheme(style.effect,'effect');
 }
 function sync(message){
  for(const panel of Object.values(panels))panel.disabled=busy||saving;
  save.disabled=busy||saving||!dirty();
  reset.disabled=save.disabled;
  for(const b of presets.children)b.setAttribute('aria-pressed',String(draft.avatar_style===b.dataset.style&&!draft.avatar_data&&!style.animated_avatar));
  for(const b of presets.children)b.disabled=styleLoading;
  for(const row of imageRows){
   row.pick.disabled=styleLoading||(row.cosmetic&&!savedStyle);
   row.remove.disabled=row.pick.disabled;
   row.remove.hidden=!(row.cosmetic?style:draft)[row.key];
  }
  group.hidden=choices.hidden=!savedStyle;
  styleState.hidden=!!savedStyle;
  retry.hidden=styleLoading;
  feedback.textContent=message||(busy?'Processing image…':saving?'Saving…':dirty()?'Unsaved changes':'All changes saved');
 }
 function render(){
  for(const input of Object.values(inputs))input._nxUpdateCount?.();
  renderPreview();renderStyles();sync();
 }
 async function loadStyles(){
  if(styleLoading||!active())return;
  styleLoading=true;styleStatus.textContent='Loading your styles…';sync();
  try{
   const data=await nxCosmeticsGet(uid);
   if(active()){savedStyle={...data};style={...data};render();}
  }catch{
   if(active())styleStatus.textContent='Could not load your saved styles.';
  }finally{
   styleLoading=false;if(active())sync();
  }
 }
 async function saveProfile(){
  if(!active()||busy||saving||!dirty())return;
  if(profileDirty()&&draft.username.length<2){
   showPage('identity',true);inputs.username.focus();
   dialogError('Display name must have at least 2 characters.');
   return;
  }
  const patch=changed(saved,draft),stylePatch=changed(savedStyle,style);
  saving=true;dialogError('');sync();
  let savedDetails=false,savedAppearance=false;
  try{
   if(Object.keys(patch).length){
    await unwrap(db.from('profiles').update(patch).eq('id',uid));
    if(!currentAccount())return;
    Object.assign(saved,patch);Object.assign(me,patch);savedDetails=true;
    updateIdentity();
   }
   if(active()&&Object.keys(stylePatch).length){
    const latest=await nxCosmeticsGet(uid);
    if(!active())return;
    const next={...latest,...stylePatch};
    await nxSaveCosmeticSelection(next);
    if(active()){savedStyle={...next};style={...next};savedAppearance=true;}
   }
  }catch{
   if(active())dialogError(savedDetails?'Profile details saved. Retry to save your styles.':'Changes could not be saved. Try again.');
  }finally{
   saving=false;
   if(active()){
    render();
    if(savedAppearance||(savedDetails&&!dirty()))sync('Profile saved');
   }
   if(savedDetails&&currentAccount())refresh(true).catch(()=>{});
  }
 }
 studio._nxCanLeave=()=>{
  if(busy||saving){dialogError('Wait for the current change to finish.');return false;}
  return !dirty()||confirm('Discard your unsaved profile changes?');
 };
 showPage(initialPage);
 render();
 return loadStyles();
}
function nxRefreshProfileMotion(){
 const still=nxCosmeticReduced();
 for(const card of document.querySelectorAll('.nx-cosmetic-profile')){
  const snapshot=card._nxCosmeticSnapshot;
  if(snapshot&&snapshot.still!==still)nxPaintCosmetics(card,snapshot.profile,snapshot.data);
 }
 for(const image of document.querySelectorAll('.nx-loop-decoration > img'))nxLoopDecorationMotion(image,still);
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',nxRefreshProfileMotion);


/* Nexus Store: free, server-supported cosmetics. No payment, currency or entitlement simulation. */

const NX_STORE_BUNDLES=Object.entries(NX_PREMIUM_THEMES).map(([id,t])=>({id:'bundle-'+id,name:t.name+' Bundle',desc:t.desc,tone:t.tone,theme:id,patch:{...Object.fromEntries(NX_PREMIUM_KEYS.map(k=>[k,id])),gradient:id}}));
const NX_STORE_TYPES={frame:'Avatar Decoration',nameplate:'Nameplate',effect:'Profile Effect',profile_frame:'Profile Frame',gradient:'Profile Background'};
function nxStoreCatalogue(uid){
 const items=NX_STORE_BUNDLES.map(x=>({...x,kind:'bundle'}));
 for(const [kind,label] of Object.entries(NX_STORE_TYPES))for(const [value,name] of nxCosmeticChoices(kind,uid)){
  if(kind==='frame'&&NX_LOOP_DECORATIONS[value]?.desc){
   const {desc,tone}=NX_LOOP_DECORATIONS[value];
   items.push({id:kind+':'+value,kind,name,desc,tone,patch:{frame:value}});
   continue;
  }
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
function nxStoreArt(item){
 const art=el('div','nx-store-art');art.dataset.tone=item.tone;art.dataset.kind=item.kind;art.setAttribute('aria-hidden','true');
 if(item.kind==='frame'&&nxLoopDecorationSpec(item.patch.frame)){
  art.append(nxLoopDecorationPreview(item.patch.frame));
  return art;
 }
 const theme=item.theme||nxArtTheme(Object.values(item.patch||{})[0],item.kind);
 const isBundle=item.kind==='bundle';
 const hero=isBundle&&nxIllustratedAsset(theme,'hero');
 const picture=item.kind==='gradient'?nxBundleSceneSource(theme):hero||nxIllustratedAsset(theme,isBundle?'effect':item.kind);
 if(picture){
  const image=nxIllustratedImage(picture,'nx-store-artwork');image.loading='lazy';
  art.classList.add('nx-store-illustrated');art.append(image);
  if(NX_PREMIUM_THEMES[theme])art.append(nxLivingOrnaments(theme,isBundle?'effect':item.kind==='gradient'?'banner':item.kind));
  if(isBundle&&!hero)art.append(nxPremiumNode(theme,'profile_frame'));
  return art;
 }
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
 function browse(returnTo){
  if(!valid())return;root.classList.remove('nx-store-detail');root.style.removeProperty('--collection-accent');root.replaceChildren();const hero=el('div','nx-store-hero');hero.append(el('h2','','Profile cosmetics'),el('p','','Explore animated styles you can equip for free.'),nxStoreArt(catalogue[0]));root.append(hero);
  const search=el('input','nx-store-search');search.type='search';search.placeholder='Search the store';search.setAttribute('aria-label','Search store');search.value=query;root.append(search);
  const tabs=el('div','nx-store-tabs'),list=el('div','nx-store-list');root.append(tabs,list);
  const choices=[['all','Discover'],['bundle','Bundles'],['frame','Decorations'],['effect','Effects'],['nameplate','Nameplates'],['profile_frame','Profile frames'],['gradient','Backgrounds'],['favorites','Favourites']];
  function render(){
   if(!valid())return;for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));list.replaceChildren();
   const selected=catalogue.filter(x=>nxStoreMatches(x,filter,query,favorites()));
   if(!selected.length){list.append(el('p','muted',filter==='favorites'?'Save a style using its heart button.':'No matching styles.'));return;}
   const groups=filter==='all'?[['Featured bundles',selected.filter(x=>x.kind==='bundle')],['Avatar decorations',selected.filter(x=>x.kind==='frame')],['Profile effects',selected.filter(x=>x.kind==='effect')],['Nameplates',selected.filter(x=>x.kind==='nameplate')],['Profile frames',selected.filter(x=>x.kind==='profile_frame')],['Profile backgrounds',selected.filter(x=>x.kind==='gradient')]]:[[choices.find(x=>x[0]===filter)?.[1]||'Styles',selected]];
   for(const [label,items] of groups){if(!items.length)continue;const section=el('section','nx-store-section'),grid=el('div','nx-store-grid');section.append(el('h3','',label),grid);for(const item of items){const card=el('article','nx-store-card'),open=btn('',()=>detail(item),'nx-store-product');open.dataset.itemId=item.id;open.append(nxStoreArt(item),el('strong','',item.name),el('small','muted',item.exclusive?'CEO exclusive':item.kind==='bundle'?'5 items · Free':'Free'));open.setAttribute('aria-label','Preview '+item.name);card.append(open,heart(item,filter==='favorites'?render:null));grid.append(card);}list.append(section);}
  }
  for(const [key,label] of choices){const b=btn(label,()=>{if(valid()){filter=key;render();}},'ghost');b.dataset.filter=key;tabs.append(b);}
  search.oninput=()=>{query=search.value;render();};render();
  if(returnTo)(Array.from(list.querySelectorAll('.nx-store-product')).find(b=>b.dataset.itemId===returnTo)||search).focus();
 }
 async function detail(item){
  if(!valid()||busy)return;
  root.classList.add('nx-store-detail');
  if(item.theme)root.style.setProperty('--collection-accent',NX_PREMIUM_THEMES[item.theme].accent);
  root.replaceChildren();
  const back=btn('‹ Back to store',()=>browse(item.id),'ghost nx-store-back');
  const title=el('h2','nx-store-detail-title',item.name);
  title.tabIndex=-1;
  const top=el('div','nx-store-detail-top');
  const panel=el('div','nx-store-preview');
  const preview=profileCard(me,null,false);
  preview.classList.add('nx-store-live-preview');
  panel.append(preview);
  top.append(panel,heart(item));

  const keys=Object.keys(item.patch);
  const isBundle=keys.length>1;
  let current=null,mode=isBundle?'all':keys[0];
  const active=()=>valid()&&panel.isConnected;
  const selectedItem=()=>mode==='all'||!isBundle?item:catalogue.find(x=>x.id===mode+':'+item.patch[mode]);
  const status=el('p','muted nx-store-status','Loading your profile…');
  status.setAttribute('role','status');
  const actions=el('div','nx-store-detail-actions');
  const picks=el('div','nx-store-picks');
  const all=btn('Full bundle',()=>select('all'),'ghost nx-store-all');
  const replay=btn('Replay effect · 8 seconds',()=>{
   if(!active()||!current||busy)return;
   status.textContent=nxPremiumReplay(preview)?'Playing the 8-second effect.':nxPremiumMotionMessage();
  },'ghost');
  const equip=btn('Equip for free',async()=>{
   if(!active()||busy||!current||isEquipped())return;
   const selection=selectedItem();
   busy=true;
   syncControls();
   status.textContent='Applying style…';
   try{
    const fresh=await nxCosmeticsGet(uid);
    if(!active())return;
    const next=nxStorePatch(fresh,selection,uid);
    await nxSaveCosmeticSelection(next);
    if(active()){
     current=next;
     paint();
     status.textContent=selection.patch.gradient?'Equipped, including the selected profile background. Uploaded banners are kept and can be restored by selecting Profile color.':'Equipped on your profile.';
    }
   }catch{
    if(active())status.textContent='Could not equip this style. Try again.';
   }finally{
    busy=false;
    if(active())syncControls();
   }
  },'primary');
  function isEquipped(){
   return !!current&&Object.entries(selectedItem().patch).every(([key,value])=>current[key]===value);
  }
  function syncControls(){
   const equipped=isEquipped();
   equip.textContent=equipped?'Equipped':mode==='all'?'Equip bundle':'Equip for free';
   equip.disabled=!current||busy||equipped;
   replay.hidden=!selectedItem().patch.effect;
   replay.disabled=!current||busy;
   back.disabled=busy;
   all.disabled=!current||busy;
   all.setAttribute('aria-pressed',String(mode==='all'));
   for(const b of picks.children){
    b.disabled=!current||busy;
    b.setAttribute('aria-pressed',String(b.dataset.key===mode));
   }
  }
  function paint(){
   const base={...current};
   if(isBundle&&mode!=='all'){for(const key of NX_PREMIUM_KEYS)base[key]='none';base.gradient='default';}
   nxPaintCosmetics(preview,me,{...base,...selectedItem().patch});
  }
  function select(key){
   if(!active()||!current||busy)return;
   mode=key;
   paint();
   syncControls();
   status.textContent='';
   if(!replay.hidden)nxPremiumReplay(preview);
  }
  actions.append(equip,replay);
  root.append(back,title,el('p','nx-store-description muted',item.desc),top,actions,status);
  if(isBundle){
   const options=el('div','nx-store-options');
   options.append(el('h3','','Bundle includes 5 items'),all,picks);
   for(const key of keys){
    const pick=btn('',()=>select(key),'nx-store-pick ghost');
    pick.dataset.key=key;
    pick.append(nxStoreArt({...item,kind:key}),el('span','',NX_STORE_TYPES[key]));
    picks.append(pick);
   }
   root.append(options);
  }
  syncControls();
  d.scrollTop=0;
  title.focus({preventScroll:true});
  try{
   const value=await nxCosmeticsGet(uid);
   if(!active())return;
   current=value;
   select(mode);
  }catch{
   if(active())status.textContent='Could not load your profile. Go back and try again.';
  }
 }
 browse();
}

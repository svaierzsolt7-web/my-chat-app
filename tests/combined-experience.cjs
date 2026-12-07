const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {version,build}=JSON.parse(read('version.json'));
const social=read('nexus-social.js'),games=read('nexus-tournaments.js'),app=read('app.js'),hub=read('nexus-community-hub.js');
for(const s of [social,games,app,hub])new Function(s);
const filter=new Function(social.slice(0,social.indexOf('function nxSocialOpen'))+';return nxSocialFilter;')();
const entries=[{id:'a',title:'Forest',rating:4,votes:2,created_at:'2026-01-01'},{id:'b',title:'Forest dusk',rating:5,votes:1,created_at:'2025-01-01'},{id:'c',title:'Ocean',rating:3,votes:1,created_at:'2026-02-01'}];
assert.deepEqual(filter(entries,'forest','rating').map(x=>x.id),['b','a']);
assert.equal(filter(entries,'','new')[0].id,'c');
assert.equal(filter(null,'','new').length,0);
const {nxBracketSeed,nxBracketChoose}=new Function(games.slice(0,games.indexOf('function nxTournamentPlanner'))+';return {nxBracketSeed,nxBracketChoose};')();
for(let n=2;n<=32;n++){const names=Array.from({length:n},(_,i)=>'Team '+(i+1));const b=nxBracketSeed(names);assert.equal(b[0].flatMap(x=>[x.a,x.b]).filter(Boolean).length,n);assert.equal(b[0].filter(x=>x.winner).length,2**Math.ceil(Math.log2(n))-n);}
assert.throws(()=>nxBracketSeed(['A','a']));
let b=nxBracketSeed(['A','B','C']);assert.equal(b[0][0].winner,'A');
b=nxBracketChoose(b,0,1,'B');b=nxBracketChoose(b,1,0,'A');assert.equal(b[1][0].winner,'A');
b=nxBracketChoose(b,0,1,'C');assert.equal(b[1][0].winner,null);assert.equal(b[1][0].b,'C');
assert.throws(()=>nxBracketChoose(b,1,0,'unknown'));
assert(read('index.html').includes(`nexus-social.js?v=${version}`));
assert(read('index.html').includes(`nexus-tournaments.js?v=${version}`));
console.log('Combined candidate pure helper checks passed. No browser or database test implied.');

const allowed=new Function(app.slice(app.indexOf('const NX_CEO_OFFICIAL_BADGES'),app.indexOf('function nxCeoOfficialVisible'))+';return nxBadgeAllowed;')();
for(const code of ['founder','staff','developer']){
 assert.equal(allowed(code,true,false),false);
 assert.equal(allowed(code,true,true),true);
 assert.equal(allowed(code,false,false),true);
}
for(const code of ['new','member','launch','early_supporter','bug_hunter','custom_avatar','server_owner','server_admin'])assert.equal(allowed(code,true,false),true);
assert.match(app,/nxCompactBadges\(profile.id,server\)/);
assert.match(app,/nxCompactBadges\(r.sender_id,null\)/);
assert.match(read('groups.js'),/nxCompactBadges\(r.sender_id,null\)/);
assert.match(read('nexus-ui.css'),/nx-official-marker\[hidden\]/);
console.log('Official badge visibility and compact badge wiring checks passed.');

const drafts=new Function(games.slice(0,games.indexOf('function nxTournamentPlanner'))+';return {nxBracketSeed,nxBracketChoose,nxBracketSnapshot,nxBracketRestore};')();
for(let n=2;n<=32;n++){
 const names=Array.from({length:n},(_,i)=>'Team '+(i+1));
 let bracket=drafts.nxBracketSeed(names);
 for(let i=0;i<bracket.length;i++)for(let j=0;j<bracket[i].length;j++){
  const m=bracket[i][j];if(m.a&&m.b)bracket=drafts.nxBracketChoose(bracket,i,j,m.a);
 }
 assert.deepEqual(drafts.nxBracketRestore(JSON.stringify(drafts.nxBracketSnapshot(names,bracket))),{names,rounds:bracket});
}
assert.throws(()=>drafts.nxBracketRestore({version:2}));
assert.throws(()=>drafts.nxBracketRestore({version:1,names:['A','B'],winners:[['C']]}));
assert.throws(()=>drafts.nxBracketRestore({version:1,names:['A','B','C'],winners:[[null,null],[null]]}));
console.log('Tournament draft round-trip and malformed data checks passed.');

const directory=read('nexus-community-hub.js');
new Function(directory);
assert.match(app,/btn\('Explore Nexus',nxExploreHub/);
assert.match(app,/btn\('Server tools',nxServerTools/);
assert.doesNotMatch(app,/const hub=el\('div','nx-home-shortcuts'\)/);
const side=app.slice(app.indexOf('function drawSidebar()'),app.indexOf('const groups = new Map()',app.indexOf('function drawSidebar()')));
for(const label of ['Find teammates','Community events','Support tickets','Community feed','Gaming & live rooms','Manage roles','Audit log','Active timeouts','Welcome','Leaderboard','Server ownership','Create voice channel','Invite members'])assert(!side.includes(label));
const nxNoteRows=new Function(directory+';return nxNoteRows;')();
assert.deepEqual(nxNoteRows([null,{id:'1',title:'Title',body:'Content',updated:1},{id:'2',title:'',body:'',updated:2}]).map(x=>x.id),['1']);
assert.equal(nxNoteRows([{id:'x',title:'A',body:'x'.repeat(12001),updated:1}]).length,0);
assert.equal(nxNoteRows(Array.from({length:55},(_,i)=>({id:String(i),title:'A',body:'B',updated:i}))).length,50);
const menu=new Function('let view="server",server="s", current="member", captured;const role=()=>current,manager=()=>["owner","admin"].includes(current),openInvite=()=>{},nxTournamentPlanner=()=>{};'+directory+';nxHubDirectory=(title,groups,scope)=>{captured={groups,scope};};return {run(r){current=r;nxServerTools();return captured.groups.flatMap(x=>x[1].map(e=>e[0]));},scope(){return captured.scope();},leave(){server="different";}};')();
for(const role of ['member','admin','owner']){const labels=menu.run(role);assert(labels.includes('Community feed'));assert.equal(labels.includes('Create text channel'),role!=='member');assert.equal(labels.includes('Manage roles'),role==='owner');}
assert(menu.scope());menu.leave();assert(!menu.scope());
assert.match(read('nexus-ui.css'),/\.nx-feature-link:focus-visible/);
console.log('Navigation separation, role visibility and personal note validation checks passed.');

assert(app.includes(`const NX_BUILD = ${build};`));
assert.match(app,/nxCeoMarker\(r.user_id,server\)/);
assert.match(directory,/function nxWorkspaceNotes\(/);
assert.doesNotMatch(directory,/function nxPersonalNotes\(/);
console.log('Main release reconciliation and existing notes compatibility checks passed.');

assert(app.includes(`const NX_VERSION = "${version}";`));
assert.match(social,/const NX_SOCIAL_ENABLED = false/);
console.log('Production version and social backend release gate checks passed.');

const ui=read('nexus-ui.js'),workspace=read('workspace.js'),cosmetics=read('cosmetics.js');
for(const source of [ui,workspace,cosmetics])new Function(source);
const matches=new Function(ui.slice(ui.indexOf('function nxSettingsMatches'),ui.indexOf('function nxUiSettingsHub'))+';return nxSettingsMatches;')();
assert(matches({name:'App settings',description:'Customize Nexus'},{name:'Voice & video',description:'Microphone access'},'voice microphone'));
assert(!matches({name:'App settings',description:'Customize Nexus'},{name:'Voice & video',description:'Microphone access'},'password'));
assert.match(ui,/\(searching\|\|stacked\)\?sections\.map/);
assert.match(ui,/nx-profile-v2-dialog/);
assert.match(app,/classList\.add\('nx-profile-v2-dialog'\)/);
assert.match(hub,/\['Nexus Store'[^\n]+nxStyleGallery\]/);
assert.match(app,/\['Store','image',nxStyleGallery\]/);
assert.match(cosmetics,/function nxStyleGallery\(/);
console.log('Mobile settings, profile and gallery wiring checks passed.');

const storePre=cosmetics.slice(0,cosmetics.indexOf('const nxCosmeticRequests'));
const storeClean=cosmetics.slice(cosmetics.indexOf('function nxCosmeticImage'),cosmetics.indexOf('function nxCosmeticsGet'));
const storeLogic=cosmetics.slice(cosmetics.indexOf('const NX_STORE_BUNDLES'),cosmetics.indexOf('function nxStoreArt'));
const store=new Function("const PLATFORM_OWNER='owner';"+storePre+storeClean+storeLogic+";return {nxStoreCatalogue,nxStorePatch,nxStoreMatches};")();
const pub=store.nxStoreCatalogue('member'),owner=store.nxStoreCatalogue('owner');
assert.equal(pub.length,44);assert.equal(owner.length,53);
assert.equal(new Set(pub.map(x=>x.id)).size,pub.length);
assert.equal(pub.filter(x=>x.kind==='bundle').length,7);
for(const item of pub){
 const next=store.nxStorePatch({banner:'data:image/jpeg;base64,YQ==',animated_avatar:'data:image/gif;base64,YQ=='},item,'member');
 assert.equal(next.banner,'data:image/jpeg;base64,YQ==');
 assert.equal(next.animated_avatar,'data:image/gif;base64,YQ==');
 for(const [k,v] of Object.entries(item.patch))assert.equal(next[k],v);
}
for(const item of owner.filter(x=>x.exclusive))assert.throws(()=>store.nxStorePatch({},item,'member'));
assert(store.nxStoreMatches(pub[0],'favorites','midnight',[pub[0].id]));
assert(!store.nxStoreMatches(pub[0],'favorites','midnight',[]));
assert(!store.nxStoreMatches(pub[0],'frame','',[]));
assert.match(cosmetics,/rpc\('nx_cosmetics_save_v2'/);
assert.match(social,/Coming soon/);
assert.doesNotMatch(social,/This feature is awaiting database and privacy verification/);
assert.match(read('nexus-ui.css'),/@keyframes nxStoreSpin/);
console.log('Store catalog, supported cosmetics, upload preservation, CEO gates and filters passed.');

const scene=new Function(cosmetics.slice(cosmetics.indexOf('function nxSceneFamily'),cosmetics.indexOf('function nxSceneLayer'))+';return nxSceneFamily;')();
assert.equal(scene({frame:'ceo_royal'}),'royal');assert.equal(scene({gradient:'ocean'}),'tide');assert.equal(scene({frame:'prism'}),'frost');assert.equal(scene({frame:'orbit'}),'celestial');assert.equal(scene({frame:'halo'}),'solar');assert.equal(scene({effect:'pulse'}),'neon');assert.equal(scene({}),'plain');
assert.match(app,/function nxDiscoveryPreview/);assert.match(app,/function nxInteractiveAvatar/);assert.match(cosmetics,/Replay effect · 8 seconds/);
console.log('Profile scene selection, preview and accessibility wiring passed.');

const premium=pub.filter(x=>x.kind==='bundle');assert.equal(premium.length,7);
for(const b of premium){assert.deepEqual(Object.keys(b.patch),['frame','nameplate','effect','profile_frame','gradient']);for(const k of Object.keys(b.patch))assert(pub.some(x=>x.id===k+':'+b.patch[k]));}
const artSource=cosmetics.slice(cosmetics.indexOf('function nxPremiumMotif'),cosmetics.indexOf('function nxPremiumNode'));
const drawArt=new Function(storePre+artSource+';return nxPremiumMarkup;')();
for(const b of premium)for(const k of ['frame','nameplate','effect','profile_frame']){const markup=drawArt(b.patch[k],k,'test');assert(markup.startsWith('<svg'));assert(markup.endsWith('</svg>'));assert(!markup.includes('<script'));}
assert.equal(drawArt('unknown','frame','test'),'');
assert.match(cosmetics,/p_profile_frame:c.profile_frame/);
assert.match(cosmetics,/nxPaintPremium\(card,c\)/);
console.log('All seven premium bundles, 28 separate art layers and save wiring passed.');

assert.match(cosmetics,/card\.append\(nxPremiumTrim\(c.profile_frame\)\)/);
assert.doesNotMatch(cosmetics,/card\.append\(nxPremiumNode\(c.profile_frame,'profile_frame'\)\)/);
assert.match(cosmetics,/nxPlayIntroEffect\(card,c.effect\)/);
assert.match(cosmetics,/function nxPremiumReplay/);
assert.match(read('nexus-ui.css'),/padding:var\(--nx-frame-top\) var\(--nx-frame-side\) var\(--nx-frame-bottom\)!important/);
assert.match(app,/Replay profile effects/);
console.log('Independent trim layout, banner animation and replay wiring passed.');

const introSource=cosmetics.slice(cosmetics.indexOf('const NX_INTRO_DURATION'),cosmetics.indexOf('function nxClearIntro'));
const intro=new Function(storePre+artSource+introSource+';return {nxIntroArt,NX_INTRO_DURATION,NX_INTRO_SCENES};')();
assert.equal(intro.NX_INTRO_DURATION,8000);
assert.equal(Object.keys(intro.NX_INTRO_SCENES).length,7);
const scenes=premium.map(b=>intro.nxIntroArt(b.patch.effect,'test'));
assert.equal(new Set(scenes).size,7);
for(const scene of scenes){assert(scene.startsWith('<svg'));assert(scene.endsWith('</svg>'));assert(scene.includes('nx-fx-actor'));assert(!scene.includes('<script'));}
assert.equal(intro.nxIntroArt('unknown'),'');
const fxCode=cosmetics.slice(cosmetics.indexOf('function nxClearIntro'),cosmetics.indexOf('function nxPremiumReplay'));
let timers=new Map(),seq=0,reduced=false;
const card={isConnected:true,nodes:[],querySelectorAll(){return this.nodes.filter(n=>!n.removed)},append(n){this.nodes.push(n)}};
card.querySelector=selector=>selector==='.profile-banner'?{isConnected:true,append:n=>card.append(n)}:null;
const make=()=>({dataset:{},setAttribute(){},append(){},addEventListener(name,fn){this.end=fn},remove(){this.removed=true}});
const fx=new Function('el','document','setTimeout','clearTimeout','nxCosmeticReduced','nxIntroArt','nxLivingOrnaments','NX_INTRO_SCENES','NX_INTRO_DURATION','let nxPremiumSerial=0;'+fxCode+';return {nxPlayIntroEffect,nxClearIntro};')(make,{createElement(){return {content:{firstElementChild:{}}}}},(fn,ms)=>{timers.set(++seq,{fn,ms});return seq},id=>timers.delete(id),()=>reduced,intro.nxIntroArt,make,intro.NX_INTRO_SCENES,8000);
for(const id of Object.keys(intro.NX_INTRO_SCENES)){assert(fx.nxPlayIntroEffect(card,id));assert.equal(card.querySelectorAll().length,1);assert.equal(timers.size,1);}
let timer=[...timers.values()][0];assert.equal(timer.ms,8150);timer.fn();assert.equal(card.querySelectorAll().length,0);assert.equal(timers.size,0);
assert(fx.nxPlayIntroEffect(card,'outlaw_heat'));reduced=true;assert(!fx.nxPlayIntroEffect(card,'outlaw_heat'));assert.equal(card.querySelectorAll().length,0);
assert.match(read('nexus-ui.css'),/animation:nxIntroLifetime 8s linear both/);
console.log('Seven distinct scenes, duration, replay replacement, cleanup and reduced-motion behavior passed.');

const authCopy=new Function(app.slice(app.indexOf('function nxAuthMessage'),app.indexOf('let verificationEmail'))+';return nxAuthMessage;')();
assert.match(authCopy({code:'email_address_not_authorized'}),/could not send/);
assert.match(authCopy({code:'over_email_send_rate_limit'}),/Too many email/);
assert.match(authCopy({message:'email rate limit exceeded'}),/Too many email/);
assert.match(app,/result.error.code==='email_not_confirmed'/);
assert.match(cosmetics,/if\(id==='midnight_hare'\)return nxHareIllustration/);
assert.match(drawArt('midnight_hare','frame','test'),/testfur/);
console.log('Auth recovery message mapping and illustrated Midnight Hare artwork passed.');

const linkApi=new Function('URLSearchParams',read('auth-links.js')+';return {nxReadEmailLink,nxEmailDestination,nxEmailFragment};')(URLSearchParams);
for(const [q,h,d] of [['?token_hash=test&type=email','','verify.html'],['','#token_hash=test&type=signup','verify.html'],['','#access_token=test&type=recovery','recover.html'],['?type=recovery','#token_hash=test','recover.html'],['?error_code=otp_expired','','verify.html'],['?inbox=1','','']]){
 const l=linkApi.nxReadEmailLink(q,h);assert.equal(linkApi.nxEmailDestination(l),d);assert.deepEqual(linkApi.nxReadEmailLink('',linkApi.nxEmailFragment(l)),l);
}
assert.equal(linkApi.nxReadEmailLink('?type=email','#type=recovery').error,'invalid_link');
assert.equal(linkApi.nxReadEmailLink('?access_token=bad&type=recovery','').accessToken,'');
assert.match(read('recover.js'),/type:'recovery'/);
assert.match(read('verify.js'),/type:'email'/);
assert.match(read('index.html'),/nxForwardEmailLink\(\)/);
console.log('Email link routing and code fallback checks passed.');

const assetHelper=cosmetics.slice(cosmetics.indexOf('function nxIllustratedAsset'),cosmetics.indexOf('function nxIllustratedImage'));
const getAsset=new Function('window',storePre+assetHelper+';return nxIllustratedAsset;')({NX_ILLUSTRATED_ASSETS:{midnight_hare:{frame:'data:image/webp;base64,YQ==',effect:'https://example.com/unsafe'}}});
assert.equal(getAsset('midnight_hare','frame'),'data:image/webp;base64,YQ==');
assert.equal(getAsset('midnight_hare','effect'),'');
assert.equal(getAsset('unknown','frame'),'');
assert.match(read('index.html'),/nexus-artwork\.js/);
assert.match(cosmetics,/nx-illustrated-trim/);
assert.match(cosmetics,/nx-store-detail-actions/);
console.log('Illustrated asset format validation and store wiring checks passed.');

const artworkWindow={};
new Function('window',read('nexus-artwork.js'))(artworkWindow);
new Function('window',read('nexus-artwork-expansion.js'))(artworkWindow);
const loadedArtwork=artworkWindow.NX_ILLUSTRATED_ASSETS;
assert.equal(Object.keys(loadedArtwork).length,7);
for(const b of premium)for(const k of ['frame','nameplate','effect','profile_frame']){
 const v=loadedArtwork[b.patch[k]][k];
 assert.match(v,/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/);
 assert(v.length>4000);
}
assert(read('index.html').includes(`nexus-artwork-expansion.js?v=${version}`));
assert(read('index.html').indexOf('nexus-artwork-expansion.js')<read('index.html').indexOf('cosmetics.js'));
const aliasSource=cosmetics.slice(cosmetics.indexOf('const NX_ART_ALIASES'),cosmetics.indexOf('function nxIllustratedAsset'));
const alias=new Function(storePre+aliasSource+';return nxArtTheme;')();
assert.equal(alias('orbit','frame'),'midnight_hare');assert.equal(alias('ceo_gold','nameplate'),'royal_cathedral');assert.equal(alias('unknown','frame'),'');
console.log('All 28 production asset payloads, script order and legacy artwork mapping passed.');

const motionSource=cosmetics.slice(cosmetics.indexOf('const NX_ART_MOTION'),cosmetics.indexOf('function nxArtMotionLayers'));
const motion=new Function(motionSource+';return NX_ART_MOTION;')();
assert.equal(Object.keys(motion).length,7);
assert.equal(new Set(Object.values(motion).map(x=>x.objects.join(','))).size,7);
for(const spec of Object.values(motion))for(const obj of spec.objects)assert(read('nexus-ui.css').includes('.nx-art-object-'+obj));
assert.match(cosmetics,/reveal-.*replaceAll/);assert.match(cosmetics,/URL\.createObjectURL\(blob\)/);
console.log('Seven distinct illustrated motion configurations verified.');

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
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
assert.match(read('index.html'),/nexus-social\.js\?v=combined-dev/);
assert.match(read('index.html'),/nexus-tournaments\.js\?v=combined-dev/);
console.log('Combined candidate pure helper checks passed. No browser or database test implied.');

const allowed=new Function(app.slice(app.indexOf('const NX_CEO_OFFICIAL_BADGES'),app.indexOf('function nxCeoOfficialVisible'))+';return nxBadgeAllowed;')();
for(const code of ['founder','staff','developer']){
 assert.equal(allowed(code,true,false),false);
 assert.equal(allowed(code,true,true),true);
 assert.equal(allowed(code,false,false),true);
}
for(const code of ['new','member','launch','early_supporter','bug_hunter','custom_avatar','server_owner','server_admin'])assert.equal(allowed(code,true,false),true);
assert.match(app,/nxCompactBadges\(profile.id,id\)/);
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

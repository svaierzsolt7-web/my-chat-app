// Dependency-free checks for the V15.5 candidate's pure helpers. Run node tests/combined-15.5.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=read('app.js'),msg=read('messaging.js'),cosmetics=read('cosmetics.js');
for(const s of [app,msg,cosmetics,read('nexus-lab.js')])new Function(s);
function helper(source,name,next){const a=source.indexOf('function '+name+'('),b=source.indexOf(next,a);assert(a>=0&&b>a);return new Function(source.slice(a,b)+';return '+name)();}
const step=helper(app,'nxAdaptiveStep','async function nxUpdateAdaptive');
let p;
for(let i=0;i<30;i++)p=step(p,{rtt:.6,available:100000,target:200000,loss:.1});
assert.equal(p.scale,.25);
for(let i=0;i<100;i++)p=step(p,{rtt:.05,available:10000000,target:200000,loss:0});
assert.equal(p.scale,1);
assert.equal(step(p,{target:200000}),p);
const count=helper(msg,'nxMCountText','function nxMUpdateComposerCounts');
assert.equal(count('abc',10000).remaining,9997);
assert.equal(count('😀',2000).used,2);
assert.equal(count('a'.repeat(1900),2000).near,true);
const image=helper(cosmetics,'nxCosmeticImage','function nxCosmeticClean');
assert.equal(image('data:image/gif;base64,R0lGODlh','banner'),true);
assert.equal(image('data:image/svg+xml;base64,AAAA','banner'),false);
assert.equal(image('data:image/gif;base64,'+'A'.repeat(120000),'banner'),false);
assert.equal(image('data:image/jpeg;base64,AAAA','animated_avatar'),false);
assert.equal(Math.ceil(8388608/3)*4,11184812);
console.log('Pure helper and JS parsing tests passed. No live browser, media, SQL or API verification.');

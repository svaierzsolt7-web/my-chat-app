const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../WEBSITE/app.js'),'utf8');
const take=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const ctx=vm.createContext({localStorage:{getItem:()=>'{"quality":1080,"fps":60}'}});
vm.runInContext(take('const NX_QUALITY','Object.assign(NX_UI_PATHS')+take('function nxVoicePrefs()','function nxSaveVP()')+take('function nxVideoConstraints(','function nxVideoSlots(')+take('function nxReadMediaStats(','async function nxVoiceStats('),ctx);
const run=x=>vm.runInContext(x,ctx);
assert.equal(run('nxVP.screenQuality'),1080);assert.equal(run('nxVP.quality'),1080);
run('nxVP.screenQuality=2160; nxVP.screenFps=60; nxVP.uploadBudget=24');
assert.equal(run('nxVideoConstraints("screen").width.ideal'),3840);assert.equal(run('nxVideoConstraints("screen").height.ideal'),2160);assert.equal(run('nxVideoConstraints("screen").frameRate.ideal'),60);
assert.equal(run('nxVideoConstraints("camera").width.ideal'),1920);
assert.equal(run('nxMediaCap("screen",1,["screen"])'),24000000);assert.equal(run('nxMediaCap("screen",3,["screen"])'),8000000);
assert.ok(run('(nxMediaCap("screen",5,["screen","camera"])+nxMediaCap("camera",5,["screen","camera"]))*5<=24000000'));
assert.equal(run('nxVP.screenFps=30; nxMediaCap("screen",1,["screen"])'),15600000);
run(`var p={};var reports=new Map([['v',{id:'v',type:'outbound-rtp',kind:'video',bytesSent:1000,timestamp:1000,frameWidth:3840,frameHeight:2160,framesPerSecond:60,codecId:'c'}],['c',{mimeType:'video/VP9'}]]);nxReadMediaStats(p,reports);reports.get('v').bytesSent+=1000000;reports.get('v').timestamp+=1000;nxReadMediaStats(p,reports);`);
assert.match(run('p.mediaStats[0]'),/3840×2160 · 60 FPS · 8\.00 Mbps · VP9/);
console.log('PASS: defaults, independent capture targets, 4K60, shared bitrate ceiling, FPS scaling, measured stats');

run('nxVP.screenFps=120; nxVP.uploadBudget=48');assert.equal(run('nxVideoConstraints("screen").frameRate.ideal'),120);assert.equal(run('nxMediaCap("screen",1,["screen"])'),48000000);assert.equal(run('nxVideoConstraints("camera").frameRate.ideal'),60);
console.log('PASS: 120 FPS target and shared bitrate budget');

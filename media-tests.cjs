const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
const take=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const ctx=vm.createContext({localStorage:{getItem:()=>'{"quality":1080,"fps":60}'}});
vm.runInContext(take('function nxAudioLimit(', 'async function nxTuneAudio('),ctx);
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

const inbound = {id: 'in', type: 'inbound-rtp', kind: 'video', mid: '1',
    frameWidth: 640, frameHeight: 360, bytesReceived: 100, timestamp: 1000,
    packetsReceived: 200, packetsLost: 5, jitter: 0.018};
ctx.inbound = inbound;
run('var rx = {}; var inboundReports = new Map([["in", inbound]]); nxReadMediaStats(rx, inboundReports)');
assert.match(run('rx.mediaStats[0]'), /18 ms jitter/);
assert.doesNotMatch(run('rx.mediaStats[0]'), /packet loss|Mbps/);
Object.assign(inbound, {bytesReceived: 125100, timestamp: 2000, packetsReceived: 298, packetsLost: 7});
run('nxReadMediaStats(rx, inboundReports)');
assert.match(run('rx.mediaStats[0]'), /1\.00 Mbps · 2\.0% packet loss/);
Object.assign(inbound, {bytesReceived: 50, timestamp: 3000, packetsReceived: 1, packetsLost: 0});
run('nxReadMediaStats(rx, inboundReports)');
assert.doesNotMatch(run('rx.mediaStats[0]'), /packet loss|Mbps/);

vm.runInContext(take('async function nxTuneSender(', 'function nxApplyVideo('), ctx);
async function verifyEncoderFallback() {
    const screen = {readyState: 'live'};
    const peer = {}, call = {screen, peers: new Map([['remote', peer]])}, settings = [];
    const sender = {
        track: screen,
        getParameters: () => ({encodings: [{}]}),
        async setParameters(params) {
            settings.push(params);
            if (params.degradationPreference) throw Error('Unsupported preference');
        }
    };
    await ctx.nxTuneSender(call, peer, {sender}, 'screen');
    assert.equal(settings[0].degradationPreference, 'maintain-framerate');
    assert.equal(settings[1].degradationPreference, undefined);
    assert.equal(settings[1].encodings[0].maxBitrate, 48000000);
    assert.equal(settings[1].encodings[0].maxFramerate, 120);
    assert.ok(!peer.mediaTuneErrors?.size);
    console.log('PASS: measured jitter, interval loss, counter resets and encoder fallback');
}
verifyEncoderFallback().catch(error => { console.error(error); process.exitCode = 1; });

// The new helper functions are loaded with nxTuneSender by the existing source slice.
assert.equal(ctx.nxAudioLimit('128'),128);
assert.equal(ctx.nxAudioLimit(999),0);
const audioParams={encodings:[{},{}]};
assert.equal(ctx.nxAudioEncodingLimit(audioParams,128),true);
assert.equal(audioParams.encodings[0].maxBitrate,128000);
assert.equal(ctx.nxAudioEncodingLimit(audioParams,128),false);
assert.equal(ctx.nxAudioEncodingLimit(audioParams,0),true);
assert.ok(!('maxBitrate' in audioParams.encodings[0]));
assert.equal(ctx.nxAudioEncodingLimit({encodings:[]},64),false);
run(`var ar={id:'a',type:'inbound-rtp',kind:'audio',timestamp:1000,bytesReceived:100,packetsReceived:100,packetsLost:1,jitter:0.012,codecId:'opus'};var ars=new Map([['a',ar],['opus',{mimeType:'audio/opus'}]]);var ap={};nxReadMediaStats(ap,ars);ar.timestamp=2000;ar.bytesReceived=16100;ar.packetsReceived=198;ar.packetsLost=3;nxReadMediaStats(ap,ars);`);
assert.match(run('ap.mediaStats[0]'),/Receiving audio · 128 kbps · opus · 12 ms jitter · 2\.0% packet loss/);
console.log('PASS: audio limit validation, reset and receive diagnostics');

const cs=[{mimeType:'video/VP8'},{mimeType:'video/rtx'},{mimeType:'video/AV1'},{mimeType:'video/H264'}];
assert.equal(ctx.nxCodecChoice('unknown'),'auto');
assert.equal(ctx.nxOrderedVideoCodecs(cs,'auto'),null);
assert.equal(ctx.nxOrderedVideoCodecs(cs,'VP9'),null);
assert.equal(ctx.nxOrderedVideoCodecs(cs,'AV1')[0],cs[2]);
assert.equal(ctx.nxOrderedVideoCodecs(cs,'AV1').length,cs.length);
assert.equal(cs[0].mimeType,'video/VP8');
const ws=fs.readFileSync(path.join(__dirname,'workspace.js'),'utf8');
vm.runInContext(ws.slice(ws.indexOf('function nxThemeLuminance('),ws.indexOf('function installWorkspace()')),ctx);
const palette={bg:'#151520',panel:'#202030',card:'#303040',text:'#FFFFFF',muted:'#C0C0D0',line:'#505060'};
assert.equal(ctx.nxThemePalette(palette).text,'#ffffff');
assert.equal(ctx.nxThemePalette({...palette,text:'#303040'}),null);
assert.equal(ctx.nxThemePalette({...palette,bg:'url(https://example.org)'}),null);
assert.equal(ctx.nxThemePalette([]),null);
assert.equal(ctx.nxThemePalette({...palette,muted:'#333333'}),null);
assert.ok(Math.abs(ctx.nxThemeContrast('#ffffff','#000000')-21)<.0001);
console.log('PASS: codec ordering and accessible custom palette');

assert.equal(ctx.nxAudioLimit('510'),510);assert.equal(ctx.nxAudioLimit(448),448);assert.equal(ctx.nxAudioLimit(511),0);const maxAudio={encodings:[{}]};assert.ok(ctx.nxAudioEncodingLimit(maxAudio,510));assert.equal(maxAudio.encodings[0].maxBitrate,510000);
const hub=fs.readFileSync(path.join(__dirname,'media-hub.js'),'utf8');vm.runInContext(hub.slice(hub.indexOf('function nxKlipyMediaUrl'),hub.indexOf('function nxMediaHub')),ctx);assert.equal(ctx.nxKlipyMediaUrl('https://static.klipy.com/a.gif'),'https://static.klipy.com/a.gif');assert.equal(ctx.nxKlipyMediaUrl('https://static.klipy.com.evil.test/a.gif'),null);assert.equal(ctx.nxKlipyMediaUrl('https://static.klipy.com/a.svg'),null);assert.equal(JSON.stringify(ctx.nxMediaHistory(['a','b'],'b',2)),'["b","a"]');console.log('PASS: high bitrate and media helpers');

const draftSrc=fs.readFileSync(path.join(__dirname,'nexus-plus.js'),'utf8');vm.runInContext(draftSrc.slice(draftSrc.indexOf('function nxDraftKey('),draftSrc.indexOf('function nxConversationDraft(')),ctx);const dk='dm:12345678-1234-1234-1234-123456789abc';assert.equal(ctx.nxDraftChange([],dk,'hello',1)[0].text,'hello');assert.equal(ctx.nxDraftChange([{key:dk,text:'old',at:1}],dk,'',2).length,0);vm.runInContext(take('function nxOutgoingAudioAllowed(', 'function nxMicState('),ctx);assert.equal(ctx.nxOutgoingAudioAllowed({muted:true},{ptt:false}),false);assert.equal(ctx.nxOutgoingAudioAllowed({pttHeld:true},{ptt:true}),true);console.log('PASS: draft helpers and shared audio gating');

async function nxTestMixerFixtures(create){
 const assert=(x,m)=>{if(!x)throw Error(m);};let count=0;const check=(x,m)=>{assert(x,m);count++;};
 function fixture(fail=false){
  const mic={kind:'audio',readyState:'live'},mixed={kind:'audio',readyState:'live',enabled:true,stop(){this.readyState='ended';}};
  let builds=0,disconnects=0;
  const sender={track:mic,async replaceTrack(t){await Promise.resolve();this.track=t;}};
  const sender2={track:mic,async replaceTrack(t){if(fail&&t===mixed)throw Error('Fixture rejection');await Promise.resolve();this.track=t;}};
  const v={stream:{getAudioTracks:()=>[mic]},peers:new Map([['one',{pc:{getSenders:()=>[sender]}}],['two',{pc:{getSenders:()=>[sender2]}}]]),muted:true,audioCtx:{async resume(){},createMediaStreamDestination(){builds++;return {stream:{getAudioTracks:()=>[mixed]}};},createMediaStreamSource(){return {connect(){},disconnect(){disconnects++;}};}}};
  return {v,mic,mixed,sender,sender2,builds:()=>builds,disconnects:()=>disconnects};
 }
 const x=fixture(),fx=create(x.v);const values=await Promise.all([fx(x.v),fx(x.v)]);
 check(values.every(Boolean),'concurrent success');check(x.builds()===1,'single mixer');check(x.sender.track===x.mixed&&x.sender2.track===x.mixed,'both senders');check(x.mixed.enabled===false,'mute applied before replace');
 const y=fixture(true),fy=create(y.v);let failed=false;try{await fy(y.v);}catch{failed=true;}
 check(failed,'failure surfaced');check(y.sender.track===y.mic&&y.sender2.track===y.mic,'rollback restores mic');check(y.mixed.readyState==='ended'&&y.disconnects()===1,'rollback releases resources');check(y.v.mixTrack===null&&y.v.mixPromise===null,'reset state');
 return count;
}
const makeMixer=new Function('voice','const nxVP={ptt:false};function nxMicState(){};'+take('function nxOutgoingAudioAllowed(','function nxMicState(')+take('async function nxEnsureVoiceMix(','// Soundboard: short original synthesized effects')+'return nxEnsureVoiceMix;');
nxTestMixerFixtures(makeMixer).then(n=>console.log('PASS: '+n+' mixer fixture checks')).catch(e=>{console.error(e);process.exitCode=1;});

const combinedPlus=fs.readFileSync(path.join(__dirname,'nexus-plus.js'),'utf8');vm.runInContext(combinedPlus.slice(combinedPlus.indexOf('function nxRestorePlan('),combinedPlus.indexOf('function nxOpenConfigRestore(')),ctx);vm.runInContext(take('function nxAudioGain(','async function nxVoiceSettings('),ctx);assert.equal(ctx.nxAudioGain(2),1);assert.equal(ctx.nxAudioGain(-1),0);assert.equal(ctx.nxQualityPreset('studio').audioBitrate,510);assert.equal(ctx.nxQualityPreset('gaming').audioBitrate,0);const restoreFixture={"format":"nexus-config-inventory","version":1,"server":{"name":"Test","description":"Demo","isPublic":true},"roles":[{"name":"Admin","color":"#123456"},{"name":"Players","color":"#ABCDEF"},{"name":"players","color":"#abcdef"}],"channels":[{"name":"general","category":"Text","kind":"text"},{"name":"games","category":"Play","kind":"voice","private":false},{"name":"rules","category":"Info","kind":"rules"},{"name":"old","category":"Text","kind":"text","archived":true}]};assert.equal(ctx.nxRestorePlan(restoreFixture).plan.roles.length,1);assert.equal(ctx.nxRestorePlan(restoreFixture).plan.channels.length,1);assert.equal(ctx.nxRestorePlan(restoreFixture).skipped.length,5);assert.throws(()=>ctx.nxRestorePlan({...restoreFixture,channels:Array(101).fill({})}));console.log('PASS: configuration restore and call presets');

vm.runInContext(take('function nxVoicePollEnded(', 'async function voiceSignal('), ctx);
assert.equal(run("nxVoicePollEnded(Error('Service temporarily unavailable'),0,5000)"),false);
assert.equal(run("nxVoicePollEnded(Error('Voice session expired or access removed'),0,5000)"),true);
assert.equal(run("nxVoicePollEnded(Error('Failed to fetch'),0,38000)"),true);
console.log('PASS: voice outage grace period and immediate authorization loss');

vm.runInContext(take('function nxApplyVideo(', 'async function nxRetuneVideo('),ctx);
ctx.verifyVideoOrder = async (apply, setVoice, setup) => {
    let releaseFirstTrack;
    const firstTrackQueued = new Promise(resolve => { setup(resolve); });
    const gate = new Promise(resolve => { releaseFirstTrack = resolve; });
    const camera = {readyState:'live'};
    const call = {camera};
    const slots = [{
        sender: {
            track:null,
            async replaceTrack(track) {
                if (track === camera) {
                    ctx.firstTrackQueued();
                    await gate;
                }
                this.track = track;
            }
        }
    }];
    const peer = {pc:{connectionState:'connected'}, slots};
    setVoice(call);
    const first = apply(call,peer);
    await firstTrackQueued;
    call.camera = null;
    const second = apply(call,peer);
    releaseFirstTrack();
    await Promise.all([first,second]);
    assert.equal(slots[0].sender.track,null);
    assert.equal(peer.videoApply,null);
};
run(`let voice;
function nxTuneAudio(){}
function nxTuneSender(){}
function nxVideoSlots(peer){return peer.slots;}
verifyVideoOrder(nxApplyVideo, call=>{voice=call;}, resolve=>{globalThis.firstTrackQueued=resolve;})`)
 .then(()=>console.log('PASS: overlapping video updates cannot restore a stopped track'))
 .catch(error=>{console.error(error);process.exitCode=1;});

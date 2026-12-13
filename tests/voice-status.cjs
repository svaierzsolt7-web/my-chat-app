// Exercise the shipped call presentation and request-scoping helpers.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
function take(start,end){
 const a=app.indexOf(start),b=app.indexOf(end,a);
 assert.ok(a>=0&&b>a);
 return app.slice(a,b);
}
const status=take('function nxPeerMediaState(','function nxCallTiles(');
const count=take('function nxCallEntryView(','let nxCallCountState=');
const {nxPeerMediaState,nxCallStatus,nxCallEntryView,nxCallCountScope,nxCallCountApply}=new Function(status+count+';return {nxPeerMediaState,nxCallStatus,nxCallEntryView,nxCallCountScope,nxCallCountApply};')();
const call=(states,offline=null)=>({peers:new Map(states.map((pc,i)=>[i,{pc}])),pollOfflineSince:offline});
assert.equal(nxPeerMediaState({iceConnectionState:'completed'}),'connected');
assert.equal(nxPeerMediaState({connectionState:'failed',iceConnectionState:'connected'}),'failed');
assert.equal(nxPeerMediaState({iceConnectionState:'disconnected'}),'disconnected');
assert.equal(nxCallStatus(call([])),'Waiting for participants');
assert.equal(nxCallStatus(call([{iceConnectionState:'connected'}])),'Connected · 1 peer');
assert.equal(nxCallStatus(call([{connectionState:'connected'},{connectionState:'failed'}])),'Connected 1/2 · reconnecting peers');
assert.equal(nxCallStatus(call([{connectionState:'connected'}],0)),'Media connected · signalling reconnecting…');
assert.equal(nxCallStatus(call([{iceConnectionState:'failed'}])),'Reconnecting…');
const a={key:'1:dm:a',count:3,at:1},b=nxCallCountScope(a,'1:dm:b'),s={kind:'dm'};
assert.deepEqual(nxCallEntryView(s,false,a),{ringing:true,title:'Join active call (3 joined)'});
assert.deepEqual(nxCallEntryView(s,false,b),{ringing:false,title:'Join voice call'});
assert.equal(nxCallCountApply(a,b,4),false);
assert.equal(b.count,0);
assert.equal(nxCallCountApply(b,b,2),true);
assert.equal(nxCallEntryView(s,false,b).ringing,true);
assert.deepEqual(nxCallEntryView(s,true,b),{ringing:false,title:'Open current call'});
assert.equal(nxCallCountApply(b,b,-1),false);
assert.equal(b.count,0);
assert.equal(nxCallCountScope(b,b.key),b);
assert.equal(nxCallCountApply(b,nxCallCountScope(b,'2:dm:b'),3),false);
assert.equal(nxCallEntryView({kind:'server'},false,a).ringing,false);
console.log('PASS: call status, conversation/account scoping and late-response handling');

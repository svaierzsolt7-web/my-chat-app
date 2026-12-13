// Exercise shipped attachment guards and group send completion with synthetic data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function take(s,a,b){const start=s.indexOf(a),end=s.indexOf(b,start);assert.ok(start>=0&&end>start);return s.slice(start,end);}
const {nxMGroupAttachmentCurrent,nxMSubmitGroupAttachment}=new Function(take(read('messaging.js'),'function nxMGroupAttachmentCurrent(','function nxMGroupFile(')+';return {nxMGroupAttachmentCurrent,nxMSubmitGroupAttachment};')();
async function run(){
 const before={uid:'owner',token:1,group:'g',open:true,connected:true,sameSelection:true},now={currentUid:'owner',currentToken:1,currentGroup:'g'};
 assert.equal(nxMGroupAttachmentCurrent(before,now),true);
 for(const [k,v] of [['open',false],['connected',false],['sameSelection',false],['uid','other'],['token',2],['group','other']])assert.equal(nxMGroupAttachmentCurrent({...before,[k]:v},now),false);
 let active=true,calls=[],reads=0;
 const fixture={scope:'g',file:{name:'demo.txt'},mime:'text/plain',name:'demo.txt',caption:'original',reply:{id:'r'},voice:false,valid:()=>active,read:async()=>{reads++;return 'ZGVtbw==';},send:async(...args)=>{calls.push(args);return 'sent';}};
 assert.equal(await nxMSubmitGroupAttachment(fixture),'sent');
 assert.equal(calls[0][1].p_reply,'r');assert.equal(calls[0][1].p_body,'original');assert.equal(calls[0][1].p_scope,'g');
 active=false;await assert.rejects(nxMSubmitGroupAttachment(fixture),/Nothing was sent/);
 assert.equal(reads,1);assert.equal(calls.length,1);
 active=true;await assert.rejects(nxMSubmitGroupAttachment({...fixture,read:async()=>{active=false;return 'ZGVtbw==';}}),/before sending/);
 assert.equal(calls.length,1);
 const source=take(read('groups.js'),'async function nxSendGroup()','function nxGroupMenu(');
 let finish;
 const request=new Promise(resolve=>{finish=resolve;});
 const input={value:'First message'},button={disabled:false},reply={id:'r'},nextReply={id:'new'},sent=[],typing=[],cleared=[];
 const fixtureSource=new Function('input','button','reply','request','sent','typing','cleared',`
 let user={id:'owner'},epoch=1,view='group',nxGroupId='g',nxGroupBusy=false,nxGroupReply=reply,nxGroupBefore=null;
 const $=id=>id==='nxGroupInput'?input:button;
 const nxMessageLimit=()=>2000, rpc=(name,params)=>{sent.push(params);return request;};
 const nxForgetAutoDraft=()=>{},nxMGTyping=(...args)=>typing.push(args),nxGroupSetReply=r=>{nxGroupReply=r;cleared.push(r);},nxLoadGroup=async()=>{};
 ${source}
 return {send:nxSendGroup,reply:r=>{nxGroupReply=r;},getReply:()=>nxGroupReply};
 `);
 const api=fixtureSource(input,button,reply,request,sent,typing,cleared);
 const pending=api.send();input.value='Second message';api.reply(nextReply);finish();await pending;
 assert.equal(sent[0].p_reply,'r');assert.equal(sent[0].p_body,'First message');
 assert.equal(input.value,'Second message');assert.equal(api.getReply(),nextReply);
 assert.equal(cleared.length,0);assert.equal(typing.length,0);assert.equal(button.disabled,false);
 console.log('PASS: group attachment validation, async selection changes, and newer reply/draft preservation');
}
run().catch(error=>{console.error(error);process.exitCode=1;});

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const scope='https://nexus.test/chat/';
async function worker(urls,failedFocus=false){
 const events={},effects=[];
 const windows=urls.map(url=>({url,focus:async()=>{effects.push('focus:'+url);if(failedFocus)throw Error('focus failed');},postMessage:msg=>effects.push('message:'+url+':'+msg.type)}));
 const self={location:{origin:'https://nexus.test'},registration:{scope},addEventListener:(name,fn)=>events[name]=fn,clients:{matchAll:async()=>windows,openWindow:async url=>effects.push('open:'+url)}};
 new Function('self',src)(self);
 let task;events.notificationclick({notification:{close:()=>effects.push('close')},waitUntil:p=>task=p});await task;return effects;
}
async function main(){
 assert.deepEqual(await worker([scope+'recover.html']),['close','open:'+scope+'index.html?inbox=1']);
 assert.deepEqual(await worker([scope+'verify.html',scope+'index.html']),['close','focus:'+scope+'index.html','message:'+scope+'index.html:nx-open-inbox']);
 assert.deepEqual(await worker([scope]),['close','focus:'+scope,'message:'+scope+':nx-open-inbox']);
 assert.deepEqual(await worker([]),['close','open:'+scope+'index.html?inbox=1']);
 assert.deepEqual(await worker([scope+'index.html'],true),['close','focus:'+scope+'index.html','open:'+scope+'index.html?inbox=1']);
 const start=app.indexOf('let nxInboxPending='),end=app.indexOf("if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message'",start);
 assert.ok(start>=0&&end>start);
 const location={href:scope+'index.html?inbox=1&keep=1',search:'?inbox=1&keep=1'};
 const history={state:null,replaceState:(s,t,u)=>{location.href=u;}};
 const state={app:{hidden:true},dialog:{open:false}},calls=[];
 const run=new Function('location','history','$','guarded','openMentionInbox', 'let user=null;'+app.slice(start,end)+';return {flush:nxFlushInbox,setUser:u=>user=u,setPending:()=>nxInboxPending=true};')(location,history,id=>state[id],f=>f(),()=>calls.push('inbox'));
 run.flush();assert.equal(calls.length,0);run.setUser({id:'test'});state.app.hidden=false;state.dialog.open=true;run.flush();assert.equal(calls.length,0);state.dialog.open=false;run.flush();assert.equal(calls.length,1);assert.equal(new URL(location.href).searchParams.has('inbox'),false);assert.equal(new URL(location.href).searchParams.get('keep'),'1');run.flush();assert.equal(calls.length,1);run.setPending();run.flush();assert.equal(calls.length,2);
 console.log('PASS: notification routing, focus fallback, pending intent and query cleanup');
}
main().catch(e=>{console.error(e);process.exitCode=1;});

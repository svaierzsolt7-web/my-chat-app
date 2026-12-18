const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Focused checks for the normal Join dialog accepting a public server ID (19.1.15).
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'..','community-tools.js'),'utf8');
 let calls=[];let behaviour={};
 function rpc(name,params){calls.push([name,params]);const r=behaviour[name+':'+Object.keys(params)[0]];return r instanceof Error?Promise.reject(r):r!==undefined?Promise.resolve(r):Promise.reject(new Error('Server or invite not available'));}
 const mod=new Function('rpc','location',src+';return {nxParseInvite,nxJoinByCodeOrId};')(rpc,{href:'https://example.test/my-chat-app/'});
 const {nxParseInvite,nxJoinByCodeOrId}=mod;
 const uuid='11111111-2222-4333-8444-555555555555';
 // Invite code path still works and is tried first.
 behaviour={'nx_join_server:p_code':uuid};
 assert.equal(await nxJoinByCodeOrId(nxParseInvite(uuid)),uuid);
 assert.deepEqual(calls,[['nx_join_server',{p_code:uuid}]]);
 // Server ID fallback when no invite matches.
 calls=[];behaviour={'nx_join_server:p_server':uuid};
 assert.equal(await nxJoinByCodeOrId(nxParseInvite(uuid)),uuid);
 assert.deepEqual(calls,[['nx_join_server',{p_code:uuid}],['nx_join_server',{p_server:uuid}]]);
 // Limited invite path is unchanged.
 calls=[];behaviour={'nx_limited_invite_join:p_code':uuid};
 assert.equal(await nxJoinByCodeOrId(nxParseInvite('nx:'+uuid)),uuid);
 assert.deepEqual(calls,[['nx_limited_invite_join',{p_code:uuid}]]);
 // Nothing matches: clear message.
 calls=[];behaviour={};
 await assert.rejects(nxJoinByCodeOrId(nxParseInvite(uuid)),/No invite or public server matches that code/);
 // Other errors are shown as they are.
 behaviour={'nx_join_server:p_code':new Error('Something else broke')};
 await assert.rejects(nxJoinByCodeOrId(nxParseInvite(uuid)),/Something else broke/);
 // Input parsing.
 assert.deepEqual(nxParseInvite('https://example.test/my-chat-app/?invite='+uuid),{limited:false,code:uuid});
 assert.deepEqual(nxParseInvite('nx:'+uuid),{limited:true,code:uuid});
 assert.throws(()=>nxParseInvite('nope'),/invitation link/);
 assert.throws(()=>nxParseInvite('https://evil.test/my-chat-app/?invite='+uuid),/invitation link/);
 console.log('PASS: Join dialog accepts invite link, invite code, limited invite and public server ID with clear errors.');
})().catch(e=>{console.error(e);process.exit(1);});

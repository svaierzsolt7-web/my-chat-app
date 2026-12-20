const assert=require('node:assert/strict');
(async()=>{
 const lab=await import('../nexus-lab.mjs');
 const {historyTopic,historyTopicRecall}=await import('../nexus-memory.mjs');
 const {trainingRequest}=await import('../nexus-learning.mjs');
 for(const s of ['Go learn coding from online','Please learn about coding from the internet.','Explore coding']){
  assert.equal(trainingRequest(s),null);
  assert.deepEqual(lab.studyIntent(s),{topic:'coding',save:true});
 }
 assert.equal(lab.studyIntent('Search online for polar bears').save,false);
 for(const s of ['I want to learn Python','What is learning?','Learn: apples => pears','Learn from our earlier chat'])assert.equal(lab.studyIntent(s),null);
 for(const s of ['my home address','https://example.org','secret password','a@b.com'])assert.equal(lab.publicTopic(s),false);
 assert.deepEqual(lab.planStudy('coding').manuals,['Python','JavaScript','Luau']);
 const refs=lab.references({sources:[{title:'not allowed',source_url:'javascript:test',preview:'bad'}, {title:'wiki',source_url:'https://en.wikipedia.org/w/index.php?oldid=123',license:'CC BY-SA 4.0',number:1}],passages:[{number:1,text:'Sample excerpt'}]});
 assert.equal(refs.length,1);assert.ok(refs[0].credit);
 const row={id:'older',messages:[{role:'user',context:true,content:'I designed an inventory screen in Studio'}]};
 const q=historyTopic('Search all chats: inventory');
 assert.equal(q,'inventory');
 assert.equal(historyTopicRecall([],q,'current',null,[row]).matches.length,1);
 assert.equal(historyTopicRecall([],q,'older',null,[row]).matches.length,0);
 let runs=0;
 const run=async code=>lab.checkReply(code,{execute:async(lang,src)=>{
  runs++;if(src.includes('pritn'))return {exit:1,output:"NameError: name 'pritn' is not defined"};
  return {exit:0,output:'42'};
 }});
 for(const s of ['Plain reply','~~~python\nimport bpy\nbpy.ops.object()\n~~~','~~~luau\ngame:GetService("Players")\n~~~','~~~javascript\n1\n~~~\n~~~js\n2\n~~~'])assert.ok((await run(s)).skip!==undefined);
 assert.equal(runs,0);
 const fixed=await run('Text\n~~~python\npritn(42)\n~~~\nAfter');
 assert.equal(fixed.answer,'Text\n~~~python\nprint(42)\n~~~\nAfter');
 assert.equal(fixed.check.passed,true);assert.equal(fixed.check.attempts,2);
 const failed=await lab.checkReply('~~~python\nassert False\n~~~',{execute:async()=>({exit:1,output:'AssertionError'}),localFix:async()=>'~~~python\npass\n~~~'});
 assert.equal(failed.check.passed,false);assert.equal(failed.check.attempts,1);
 assert.match(lab.evidenceLabel({check:fixed.check}),/correctness unverified/);
 assert.match(lab.evidenceLabel({conflict:true}),/conflicting/);
 const missing=await lab.checkReply('~~~js\nconsole.log(123)\n~~~',{execute:async()=>{throw Error('offline')}});
 assert.match(missing.skip,/offline/);
 assert.equal(missing.check,undefined);
 console.log('PASS study, personal history, execution retries, honest results and exclusions');
})().catch(e=>{console.error(e);process.exitCode=1;});

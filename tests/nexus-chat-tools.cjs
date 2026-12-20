const assert=require('node:assert/strict');
(async()=>{
 const {sceneRequest,simplePlan}=await import('../nexus-studio.mjs');
 const {fileReply,summariseCsv,formatJson}=await import('../nexus-file-tools.mjs');
 const {workspaceIntent}=await import('../nexus-learning.mjs');
 const {sourceCode,runOwnerTask}=await import('../nexus-owner-tools.mjs');
 for(const s of ['Run faster','Test a game in Luau','Never run JS: demo()','What is GitHub PR: example?', 'Explain how to run Python: print(42)'])assert.equal(workspaceIntent(s),null,s);
 assert.deepEqual(workspaceIntent('Run JS: console.log(6*7)'),{kind:'run',lang:'javascript',code:'console.log(6*7)'});
 assert.equal(workspaceIntent('Run Python:\nprint(42)').lang,'python');
 const code=sourceCode(workspaceIntent('Run it'),null,[{role:'assistant',content:'~~~luau\nprint(42)\n~~~'}]);
 assert.equal(code.lang,'luau');
 assert.throws(()=>sourceCode({kind:'run'},null,[]),/one code block/);
 await assert.rejects(runOwnerTask(workspaceIntent('GitHub issues'),{local:true}),/local chat/);
 const proposal=await runOwnerTask(workspaceIntent('GitHub PR: docs/game.md'),{credential:()=>false,file:{name:'game.md',text:'Sample'},
  repository:async p=>({connected:false,base:'a'.repeat(40),path:p.path})});
 assert.equal(proposal.draft,null);
 assert.equal(proposal.content,'Sample');
 for(const text of ['Build me a desk on blender','Make me a desk on blender','Build me a 3D modern desk','Could you please make me a desk in Blender?','In Blender, create an oak desk','I need a desk in Blender','Can u build me a 3D model of a desk in Blender','Can you use Blender to build me a desk?']){
  const route=sceneRequest(text);
  assert.equal(simplePlan(route.task).length,8,text);
 }
 assert.equal(simplePlan(sceneRequest('No on blender','Build me a desk').task).length,8);
 assert.equal(simplePlan(sceneRequest('Build a workstation in Blender').task).length,14);
 assert.equal(simplePlan(sceneRequest('Make a chair in Blender').task).length,6);
 assert.equal(sceneRequest('Preview a red cube in Blender').previewOnly,true);
 assert.deepEqual(simplePlan(sceneRequest('Move selected up 2','',true).task,[{target:3,location:[1,2,3]}]),[{target:3,location:[1,2,5]}]);
 for(const q of ['No on blender','Build me a desk','What can you improve?','Is Blender connected?','Can you use Blender?','How do I make a desk in Blender?','Make a Blender script for a desk','Write a poem about Blender','Make a list of Blender shortcuts','Never build a desk in Blender','Build a kitchen blender','Make it shorter','Explain 3D models','Make me a smoothie in my blender','Create a 3D desk in Roblox Studio']){
  assert.equal(sceneRequest(q,'',true),null,q);
 }
 const set=s=>simplePlan(sceneRequest(s).task);
 const duo=set('Build me a desk and chair in Blender');
 assert.equal(duo.length,14);
 assert.ok(duo[9].location[1]<duo[8].location[1]);
 assert.equal(set('Create a gaming desk with a chair in Blender').length,20);
 const room=set('Build me a red desk with two blue chairs on Blender');
 assert.equal(room.length,20);
 assert.ok(room[8].location[0]<0&&room[14].location[0]>0);
 assert.notDeepEqual(room[0].color,room[8].color);
 assert.equal(set('Make a desk and three chairs in Blender'),null);
 const sample={target:4,location:[1,2,3],dimensions:[1,2,3],rotation:[0,0,0]};
 const combined=simplePlan(sceneRequest('Move selected up 2 and rotate it 45 degrees around Z then scale it by 150% and paint it red in Blender').task,[sample]);
 assert.deepEqual(combined,[{target:4,location:[1,2,5],rotation:[0,0,45],dimensions:[1.5,3,4.5],color:[.8,.04,.05,1]}]);
 assert.deepEqual(simplePlan('resize selected to 2 x 4 x 3',[sample]),[{target:4,dimensions:[2,4,3]}]);
 assert.deepEqual(simplePlan('move selected up 1 then move it left 2',[sample]),[{target:4,location:[-1,2,4]}]);
 assert.deepEqual(sample.location,[1,2,3]);
 assert.equal(simplePlan('move selected up 2 and write a poem',[sample]),null);
 assert.throws(()=>simplePlan('scale selected by 0',[sample]),/positive/);
 const report=summariseCsv('name,count,revenue\r\n"Doe, Jo",1,1.25\r\n"Lee\n""S""",,-3.5\r\nLee,3,0');
 assert.equal(report.stats[0].mean,2);
 assert.equal(report.stats[0].missing,1);
 assert.equal(report.stats[1].sum,-2.25);
 assert.throws(()=>summariseCsv('x,y\n1,"2'));
 assert.throws(()=>summariseCsv('a,b\n1'));
 assert.match(formatJson('{"id":9007199254740993,"text":"a b","text":"c"}'),/9007199254740993,\n  "text": "a b",\n  "text": "c"/);
 assert.throws(()=>formatJson('{.}'));
 const messages=[{role:'user',content:'Example'},{role:'assistant',content:'\n```lua\nprint("Hi")\n```'}];
 assert.equal(fileReply('export this chat',null,messages).downloads[0][0],'Nexus-chat.md');
 assert.deepEqual(fileReply('download the code',null,messages).downloads,[['Nexus-code-1.lua','print("Hi")\n']]);
 assert.equal(fileReply('Can you explain this?',null,messages),null);
 console.log('PASS main chat routing, built-in plans, tabular analysis and file exports.');
})().catch(err=>{console.error(err);process.exitCode=1;});

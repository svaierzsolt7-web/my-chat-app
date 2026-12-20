const assert=require('node:assert/strict');
(async()=>{
 const {sceneRequest,simplePlan}=await import('../nexus-studio.mjs');
 const {fileReply,summariseCsv,formatJson}=await import('../nexus-file-tools.mjs');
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

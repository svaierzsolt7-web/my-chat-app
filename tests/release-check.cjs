const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=read('app.js'),ui=read('nexus-ui.js'),html=read('index.html'),version=JSON.parse(read('version.json'));
const scripts=[...html.matchAll(/<script\s+src="\.\/([^"?]+)(?:\?[^"]*)?"/g)].map(x=>x[1]);
for(const file of new Set(scripts))new Function(read(file));
assert.ok(app.includes('const NX_BUILD = '+version.build+';'));
assert.ok(app.includes('const NX_VERSION = "'+version.version+'";'));
assert.ok(html.includes('app.js?v='+version.version));
for(const asset of ['cosmetics.js','nexus-ui.css','changelog.js','groups.js','messaging.js','release-media.js']){
 const url='./'+asset+'?v='+version.version;
 assert.ok(html.includes(url+'"'),asset+' must use the current release tag');
}
const changelog=read('changelog.js');
{const rest=changelog.slice(changelog.indexOf('const NX_RELEASE_DAYS')).split(JSON.stringify(version.version)+':')[1]||'';const day=rest.trim().slice(1,11);assert.ok(day.length===10&&day.slice(4,5)==='-'&&day.slice(7,8)==='-'&&!isNaN(Date.parse(day)));}
{const rest=changelog.slice(changelog.indexOf('const NX_RELEASE_DAYS')).split(JSON.stringify(version.version)+':')[1]||'';const day=rest.trim().slice(1,11);assert.ok(day.length===10&&day.slice(4,5)==='-'&&day.slice(7,8)==='-'&&!isNaN(Date.parse(day)));}
assert.ok(fs.existsSync(path.join(root,'assets/profile-motion/aurora_fox-banner.jpg')));
assert.match(html, /<span class="version-mark" data-nx-release-version><\/span>/);
assert.equal((html.match(/data-nx-release-version/g)||[]).length,2);
assert.match(app,/node\.textContent="V"\+NX_VERSION/);
function take(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a);assert.ok(a>=0&&b>a);return s.slice(a,b);}
const group=new Function(take(app,'function nxConsecutiveMessage(','function appendMessageDay(')+';return nxConsecutiveMessage;')();
const old={user_id:'a',created_at:'2026-12-01T12:00:00Z'};
const fresh={user_id:'a',created_at:'2026-12-01T12:04:00Z'};
assert.equal(group(old,fresh,'user_id'),true);
for(const patch of [{user_id:'b'},{created_at:'2026-12-01T12:06:00Z'},{reply_to:'x'},{attachment:{}},{forwarded:true}])assert.equal(group(old,{...fresh,...patch},'user_id'),false);
assert.equal(group({...old,reply_to:'x'},fresh,'user_id'),false);
assert.equal(group(old,null,'user_id'),false);
const preview=new Function(take(app,'function nxCanPostFor(','function canPost(')+take(ui,'function nxPreviewChannel(','function nxPermissionPreview(')+';return nxPreviewChannel;')();
const c={kind:'text',nx_private:true,nx_allowed_roles:['r'],nx_read_only:true,nx_post_roles:['p']};
assert.deepEqual(preview(c,'member',[]),{visible:false,post:false});
assert.deepEqual(preview(c,'member',['r']),{visible:true,post:false});
assert.deepEqual(preview(c,'member',['r','p']),{visible:true,post:true});
assert.deepEqual(preview(c,'admin',[]),{visible:true,post:true});
assert.deepEqual(preview({...c,archived:true},'owner',[]),{visible:false,post:false});
console.log('PASS: linked script parsing, release metadata, message grouping and channel preview. No live integration tests.');

const media=read('release-media.js');
const rows=new Function(take(changelog,'const NX_CHANGELOG = [','const NX_RELEASE_ART =')+';return NX_CHANGELOG;')();
const matchDay=new Function('const NX_DAILY_HIGHLIGHTS={};'+take(changelog,'function nxReleaseWordMatches(','function nxReleaseGroupMedia(')+';return nxReleaseGroupMatches;')();
const currentDay={day:'2026-12-20',rows:rows.filter(r=>r[0]==='19.1.20')};
assert.equal(matchDay(currentDay,'V19.1.2'),false);
assert.equal(matchDay(currentDay,'19.1.20 Roblox'),true);
assert.equal(matchDay(currentDay,'v19.1'),true);
assert.equal(matchDay(currentDay,'2026-12-20'),true);
const generate=new Function(media+';return {spec:nxReleaseMediaSpec,poster:nxReleasePoster,webm:nxReleaseWebm};')();
const unique=new Set();for(const row of rows){const spec=generate.spec(row),poster=generate.poster(spec);assert.ok(poster.startsWith('data:image/svg+xml;charset=utf-8,'));assert.ok(decodeURIComponent(poster).includes('V'+row[0]+'</text>'));assert.ok(!unique.has(poster));unique.add(poster);assert.ok(spec.notes.length);}
assert.ok(unique.size>=127);assert.equal(rows.length,unique.size);
assert.ok(rows.filter(r=>r[2].some(n=>n.includes('Detailed feature notes were not retained'))).every(r=>generate.spec(r).archive));
console.log('PASS: unique version-owned thumbnails and preview definitions across all '+rows.length+' releases.');

const batch=new Function(take(changelog,'const NX_LATEST_RELEASE_BATCHES','function nxOpenReleaseNotes')+';return nxLatestReleaseRows;')();
assert.deepEqual(batch(rows,version.version).map(r=>r[0]),[version.version]);
assert.deepEqual(batch(rows,'19.1.13').map(r=>r[0]),['19.1.13']);
assert.deepEqual(batch(rows,'19.1.12').map(r=>r[0]),['19.1.12','19.1.11','19.1.10']);
assert.deepEqual(batch(rows,'19.1.6').map(r=>r[0]),['19.1.6']);
const overview=new Function(media+';return nxReleaseOverviewSpec;')();
assert.equal(overview(batch(rows,version.version)).notes.length,3);

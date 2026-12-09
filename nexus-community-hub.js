/* Nexus 17 community and design tools. Shared content uses ordinary server messages. */
'use strict';
function nxValidateDesignPreset(p){
 if(!p||typeof p!=='object'||!['dark','light','ash','onyx'].includes(p.theme)||!['compact','default','spacious'].includes(p.density)||!Number.isInteger(p.font)||p.font<13||p.font>26||typeof p.reduce!=='boolean'||typeof p.accent!=='string'||!/^#[0-9a-f]{6}$/i.test(p.accent))return null;
 const palette=p.palette==null?null:nxThemePalette(p.palette);if(p.palette!=null&&!palette)return null;
 return {theme:p.theme,density:p.density,font:p.font,reduce:p.reduce,accent:p.accent,palette,profileMotion:p.profileMotion!==false,...nxDesignPrefs(p)};
}
function nxHubPanel(title){
 if(!user?.id)return null;const uid=user.id,token=epoch,d=modal(title),root=el('section','nx-hub');d.append(root);
 return {uid,root,valid:()=>root.isConnected&&$('dialog').open&&uid===user?.id&&token===epoch};
}
function nxHubRows(kind,uid,valid,max){const v=nxReadLocal(kind,uid,[]);return (Array.isArray(v)?v:[]).filter(valid).slice(0,max);}
function nxDesignLibrary(){
 const ctx=nxHubPanel('Design collection');if(!ctx)return;const {uid,root,valid}=ctx;
 const read=()=>nxHubRows('design-library',uid,r=>r&&typeof r.name==='string'&&typeof r.id==='string'&&nxValidateDesignPreset(r.preset),30);
 root.append(el('p','muted','Save your own designs, import safe presets, and share designs through server channels. No third-party scripts or remote stylesheets.'));
 action(root,'Browse Nexus Design Store',()=>nxSocialOpen('design'));
 const name=field(root,'Name your current design','',40),list=el('div','nx-hub-grid');
 action(root,'Save current design',()=>{if(!valid())return;const n=name.value.trim(),rows=read();if(!n||rows.length>=30)throw Error('Enter a name; maximum 30 saved designs.');rows.unshift({id:crypto.randomUUID(),name:n,preset:nxGetDesignPreset()});nxWriteLocal('design-library',uid,rows);name.value='';render();});
 const input=el('textarea');input.rows=3;input.maxLength=1600;input.placeholder='Paste appearance preset JSON';input.setAttribute('aria-label','Import design');root.append(input);
 action(root,'Import and apply',()=>{if(!valid())return;let p;try{p=JSON.parse(input.value);}catch{throw Error('Invalid JSON preset.');}nxApplyDesignPreset(p);dialogError('Design applied. Save it above to keep it.');});
 root.append(list);
 function render(){if(!valid())return;list.replaceChildren();for(const item of read()){
  const card=el('article','nx-hub-card');card.append(el('h3','',item.name));const sw=el('div','nx-hub-swatches');const p=nxValidateDesignPreset(item.preset);for(const color of [p.palette?.bg||'#20212d',p.palette?.card||'#2a2c3a',p.accent,p.bubbleTint]){const s=el('span');s.style.background=color;sw.append(s);}card.append(sw);
  action(card,'Apply design',()=>{if(valid())nxApplyDesignPreset(p);});action(card,'Copy preset',async()=>{if(valid()){await navigator.clipboard.writeText(JSON.stringify(p));dialogError('Copied.');}});
  if(view==='server'&&canPost(selectedChannel()))action(card,'Share in this channel',async()=>{if(!valid()||view!=='server'||!canPost(selectedChannel()))return;if(!confirm('Post this design in #'+selectedChannel().name+'?'))return;await nxHubPublish(channel,'design',item.name,JSON.stringify(p));dialogError('Shared with the channel.');});
  action(card,'Remove design',()=>{if(valid()&&confirm('Remove this saved design?')){nxWriteLocal('design-library',uid,read().filter(r=>r.id!==item.id));render();}});list.append(card);
 }if(!list.children.length)list.append(el('p','muted','Your saved designs will appear here.'));}render();
}
function nxConversationPrefs(uid){const v=nxReadLocal('conversation-designs',uid,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function nxSafeConversationDesign(v){
 const image=typeof v?.image==='string'&&v.image.length<=120000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v.image)?v.image:'';
 return {image,background:['default','plain','dots','grid','glow'].includes(v?.background)?v.background:'default',tint:typeof v?.tint==='string'&&/^#[0-9a-f]{6}$/i.test(v.tint)?v.tint:''};
}
function nxRefreshConversationDesign(){
 const root=document.documentElement,c=user?nxMContext():null,key=c&&nxDraftKey(c),p=nxSafeConversationDesign(key?nxConversationPrefs(user.id)[key]:null);
 root.style.removeProperty('--nx-conversation-image');root.style.removeProperty('--nx-conversation-tint');
 if(p.image)root.style.setProperty('--nx-conversation-image','url("'+p.image+'")');if(p.tint)root.style.setProperty('--nx-conversation-tint',p.tint);
 root.dataset.nxConversationBackground=p.image?'photo':p.background;
}
async function nxWallpaper(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8000000)throw Error('Choose a JPEG, PNG or WebP under 8 MB.');
 const image=await createImageBitmap(file);try{if(!image.width||!image.height)throw Error('Invalid image.');const scale=Math.min(1,900/Math.max(image.width,image.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));const x=c.getContext('2d');x.fillStyle='#20212d';x.fillRect(0,0,c.width,c.height);x.drawImage(image,0,0,c.width,c.height);for(const q of [.72,.5,.3,.16]){const data=c.toDataURL('image/jpeg',q);if(data.length<=120000)return data;}throw Error('Image too detailed.');}finally{image.close();}
}
function nxConversationDesign(){
 const c=nxMContext(),key=nxDraftKey(c);if(!key)return;const ctx=nxHubPanel('Conversation appearance');if(!ctx)return;const {uid,root,valid}=ctx,alive=()=>valid()&&nxMMatches(c);
 let p=nxSafeConversationDesign(nxConversationPrefs(uid)[key]),busy=false;
 root.append(el('p','muted','Choose a private wallpaper and bubble tint for this conversation. Images are compressed locally and never uploaded.'));
 const select=el('select');select.setAttribute('aria-label','Conversation background');for(const v of ['default','plain','dots','grid','glow']){const o=el('option','',v);o.value=v;select.append(o);}select.value=p.background;
 const tint=el('input');tint.type='color';tint.value=p.tint||nxGetDesignPreset().bubbleTint;tint.setAttribute('aria-label','Conversation bubble tint');
 const file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label','Wallpaper image');const status=el('p','muted',p.image?'Custom wallpaper selected':'No custom wallpaper');
 root.append(select,tint,file,status);file.onchange=async()=>{if(!alive()||busy||!file.files[0])return;busy=true;try{const img=await nxWallpaper(file.files[0]);if(alive()){p.image=img;status.textContent='Wallpaper ready. Save to apply.';}}catch(e){if(alive())dialogError(e);}finally{busy=false;file.value='';}};
 action(root,'Remove wallpaper',()=>{if(alive()&&!busy){p.image='';status.textContent='No custom wallpaper';}});
 action(root,'Save conversation look',()=>{if(!alive()||busy)return;const rows=nxConversationPrefs(uid);if(!Object.hasOwn(rows,key)&&Object.keys(rows).length>=20)throw Error('Maximum 20 conversation designs. Reset another conversation first.');rows[key]={...p,background:select.value,tint:tint.value};nxWriteLocal('conversation-designs',uid,rows);nxRefreshConversationDesign();dialogError('Saved on this device.');});
 action(root,'Reset conversation look',()=>{if(!alive()||busy)return;const rows=nxConversationPrefs(uid);delete rows[key];nxWriteLocal('conversation-designs',uid,rows);nxRefreshConversationDesign();nxConversationDesign();});
}
const NX_HUB_PREFIX='[Nexus post] ';
function nxHubParse(body){
 if(typeof body!=='string'||!body.startsWith(NX_HUB_PREFIX)||body.length>2000)return null;
 let x;try{x=JSON.parse(body.slice(NX_HUB_PREFIX.length));}catch{return null;}
 if(!x||!['discussion','design','task'].includes(x.kind)||typeof x.title!=='string'||!x.title.trim()||x.title.length>100||typeof x.detail!=='string'||x.detail.length>1500)return null;
 if(x.kind==='design'){try{if(!nxValidateDesignPreset(JSON.parse(x.detail)))return null;}catch{return null;}}
 return {kind:x.kind,title:x.title,detail:x.detail};
}
async function nxHubPublish(id,kind,title,detail){
 if(view!=='server'||id!==channel||!canPost(selectedChannel()))throw Error('Open a writable server text channel.');
 const body=NX_HUB_PREFIX+JSON.stringify({kind,title:title.trim(),detail});
 if(!nxHubParse(body)||body.length>Math.min(2000,nxMessageLimit()))throw Error('Post is invalid or too long.');
 await unwrap(db.from('nx_messages').insert({channel_id:id,body}));
}
function nxHubMessageCard(post){
 const box=el('article','nx-hub-card nx-shared-post');box.append(el('small','muted',({discussion:'Discussion',task:'Task card',design:'Shared design'})[post.kind]),el('strong','',post.title));
 if(post.kind==='design')action(box,'Apply shared design',()=>{if(user&&confirm('Apply this appearance preset on this device?'))nxApplyDesignPreset(JSON.parse(post.detail));});else box.append(el('p','nx-hub-text',post.detail));
 return box;
}
function nxHubHasDraft(){return !!($('message')?.value.trim()||replyDraft||pendingImageData||nxFileDraft||nxRecording||nxFileSending||uploadProcessing||dmSending);}
function nxCommunityFeed(){
 if(view!=='server')return;const ctx=nxHubPanel('Community feed');if(!ctx)return;const {root,valid}=ctx,sid=server,alive=()=>valid()&&view==='server'&&server===sid;
 root.append(el('p','muted','Browse discussion posts, design presets and shared task cards from a text channel. These are ordinary Nexus messages with existing access and moderation. The feed checks the latest 100 messages.'));
 const choices=el('select');choices.setAttribute('aria-label','Feed channel');for(const c of channels.filter(c=>!c.archived&&c.kind!=='voice')){const o=el('option','',c.name);o.value=c.id;choices.append(o);}if([...choices.options].some(o=>o.value===channel))choices.value=channel;
 const filter=el('select');filter.setAttribute('aria-label','Post type');for(const [v,label] of [['all','All posts'],['discussion','Discussions'],['design','Design exchange'],['task','Shared task cards']]){const o=el('option','',label);o.value=v;filter.append(o);}
 const search=el('input');search.type='search';search.placeholder='Search loaded posts';search.setAttribute('aria-label','Search community posts');
 const sort=el('select');sort.setAttribute('aria-label','Sort community posts');for(const [v,label] of [['new','Newest first'],['old','Oldest first'],['votes','Most voted']]){const o=el('option','',label);o.value=v;sort.append(o);}
 const status=el('p','muted');status.setAttribute('role','status');const controls=el('div','nx-ceo-directory-controls');controls.append(search,filter,sort);
 const list=el('div','nx-hub-grid');root.append(choices,controls,status);let sequence=0,cached=null;
 async function load(){
  const id=choices.value,seq=++sequence;if(!alive())return;cached=null;status.textContent='';list.replaceChildren(el('p','muted','Loading posts…'));if(!id){list.replaceChildren(el('p','muted','No text channels available.'));return;}
  const rows=await unwrap(db.from('nx_messages').select('id,user_id,body,created_at').eq('channel_id',id).order('created_at',{ascending:false}).limit(100));
  const parsed=rows.map(r=>({r,post:nxHubParse(r.body)})).filter(x=>x.post);
  const reactions=parsed.length?await rpc('nx_chat_state',{p_dm:false,p_scope:id,p_ids:parsed.map(x=>x.r.id)}).catch(()=>null):null;
  if(!alive()||seq!==sequence)return;cached={id,parsed,reactions};render();
 }
 function render(){
  if(!alive()||!cached||cached.id!==choices.value)return;
  const {id,parsed,reactions}=cached;const q=search.value.trim().toLowerCase();
  const voteCount=x=>Number(reactions?.reactions?.find(r=>r.message_id===x.r.id&&r.emoji==='👍')?.count||0);
  const matches=parsed.filter(x=>(filter.value==='all'||x.post.kind===filter.value)&&(!q||[x.post.title,x.post.kind,x.post.kind==='design'?'':x.post.detail].some(v=>String(v).toLowerCase().includes(q))));
  sort.querySelector('option[value=votes]').disabled=!reactions;if(sort.value==='votes'&&!reactions)sort.value='new';
  matches.sort((a,b)=>sort.value==='old'?String(a.r.created_at).localeCompare(String(b.r.created_at)):sort.value==='votes'?voteCount(b)-voteCount(a)||String(b.r.created_at).localeCompare(String(a.r.created_at)):String(b.r.created_at).localeCompare(String(a.r.created_at)));
  list.replaceChildren();status.textContent=matches.length+' of '+parsed.length+' loaded posts';
  for(const {r,post} of matches){const card=nxHubMessageCard(post),profile=people.find(x=>x.user_id===r.user_id)?.profiles;card.append(el('small','muted',(profile?.username||'Member')+' · '+new Date(r.created_at).toLocaleString()));
   const likes=reactions?.reactions?.find(x=>x.message_id===r.id&&x.emoji==='👍');
   if(reactions)action(card,(likes?.mine?'Remove vote':'Vote')+' · '+(likes?.count||0),async()=>{if(!alive()||id!==choices.value)return;await rpc('nx_react',{p_dm:false,p_scope:id,p_message:r.id,p_emoji:'👍',p_add:!likes?.mine});await load();});
   action(card,'Open channel & discuss',async()=>{if(!alive())return;if(nxHubHasDraft())throw Error('Finish or save your draft before switching.');$('dialog').close();if(channel!==id)await activateChannel(id);if(view==='server'&&server===sid&&channel===id){await loadMessages(true);const node=$('nx-message-'+r.id);if(node)node.scrollIntoView({block:'center'});else notice('Use message search or history to locate the post.');}});
   list.append(card);
  }
  if(!matches.length)list.append(el('p','muted','No matching posts in the latest 100 messages.'));
 }
 const compose=el('section','nx-hub-card');compose.append(el('h3','','Create a post in the current channel'));
 const kind=el('select');for(const [v,label] of [['discussion','Discussion'],['task','Task card'],['design','Share current design']]){const o=el('option','',label);o.value=v;kind.append(o);}
 const title=field(compose,'Title','',100),detail=el('textarea');detail.rows=4;detail.maxLength=1200;detail.placeholder='Write your post or checklist';detail.setAttribute('aria-label','Post content');compose.append(kind,detail);kind.onchange=()=>detail.hidden=kind.value==='design';
 action(compose,'Publish post',async()=>{if(!alive())return;const id=choices.value;if(id!==channel)throw Error('Open the selected channel before posting.');await nxHubPublish(id,kind.value,title.value,kind.value==='design'?JSON.stringify(nxGetDesignPreset()):detail.value);title.value='';detail.value='';await load();});
 if(canPost(selectedChannel()))root.append(compose);
 action(root,'Refresh feed',load);root.append(list);choices.onchange=()=>guarded(load,dialogError);filter.onchange=sort.onchange=search.oninput=render;guarded(load,dialogError);
}
function nxPersonalBoard(){
 const ctx=nxHubPanel('Personal workspace');if(!ctx)return;const {uid,root,valid}=ctx,read=()=>nxHubRows('personal-board',uid,x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&['todo','doing','done'].includes(x.state),100);
 root.append(el('p','muted','A private task board on this device. Tasks are not shared or synchronised. For shared task cards, use a community feed.'));
 const title=field(root,'New task','',120),due=el('input');due.type='date';due.setAttribute('aria-label','Optional due date');root.append(due);const board=el('div','nx-task-board');
 action(root,'Add task',()=>{if(!valid())return;const rows=read(),name=title.value.trim();if(!name||rows.length>=100)throw Error('Enter a task; maximum 100 tasks.');rows.push({id:crypto.randomUUID(),title:name,due:due.value,state:'todo'});nxWriteLocal('personal-board',uid,rows);title.value='';due.value='';render();});root.append(board);
 function render(){if(!valid())return;board.replaceChildren();const rows=read();for(const [state,label] of [['todo','To do'],['doing','In progress'],['done','Done']]){
  const col=el('section','nx-task-column');col.append(el('h3','',label));for(const task of rows.filter(x=>x.state===state)){const card=el('article','nx-hub-card');card.append(el('strong','',task.title));if(task.due)card.append(el('small','muted','Due '+task.due));const s=el('select');s.setAttribute('aria-label','Task status');for(const [v,n] of [['todo','To do'],['doing','In progress'],['done','Done']]){const o=el('option','',n);o.value=v;s.append(o);}s.value=task.state;s.onchange=()=>guarded(()=>{if(valid()){nxWriteLocal('personal-board',uid,read().map(x=>x.id===task.id?{...x,state:s.value}:x));render();}},dialogError);card.append(s);action(card,'Remove task',()=>{if(valid()&&confirm('Remove this task?')){nxWriteLocal('personal-board',uid,read().filter(x=>x.id!==task.id));render();}});col.append(card);}board.append(col);
 }}render();
}
function nxGamingLive(){
 if(view!=='server')return;const ctx=nxHubPanel('Gaming & live rooms');if(!ctx)return;const {root,valid}=ctx,sid=server,alive=()=>valid()&&view==='server'&&server===sid;
 root.append(el('p','muted','Find teammates, plan events and see active voice rooms in this community. Participants in voice are not necessarily streaming.'));
 if(typeof nxOpenLfg==='function')action(root,'Find teammates',()=>nxOpenLfg(sid));
 action(root,'Tournament planner',nxTournamentPlanner);
 if(typeof nxOpenEvents==='function')action(root,'Community events',()=>nxOpenEvents(sid));
 const list=el('div','nx-hub-grid');let seq=0;
 async function load(){const n=++seq;const rows=await rpc('nx_voice_roster',{p_server:sid});if(!alive()||seq!==n)return;list.replaceChildren();for(const c of channels.filter(x=>x.kind==='voice'&&!x.archived)){const participants=(Array.isArray(rows)?rows:[]).filter(r=>r.channel_id===c.id);if(!participants.length)continue;const card=el('article','nx-hub-card');card.append(el('h3','',c.name),el('p','muted',participants.length+' in voice'),el('p','',participants.map(r=>r.username).join(', ')));action(card,'Open voice room',async()=>{if(!alive())return;if(nxHubHasDraft())throw Error('Finish your draft first.');$('dialog').close();await activateChannel(c.id);});list.append(card);}if(!list.children.length)list.append(el('p','muted','No active accessible voice rooms right now.'));}
 action(root,'Refresh active rooms',load);root.append(list);guarded(load,dialogError);
}

/* Dedicated navigation: keep chat and channel lists free of feature shortcuts. */
function nxHubDirectory(title,groups,scope=()=>true){
 const ctx=nxHubPanel(title);if(!ctx)return;const {root,valid}=ctx;
 root.classList.add('nx-feature-directory');
 for(const [heading,entries] of groups){
  if(!entries.length)continue;
  const section=el('section','nx-feature-section');section.append(el('h3','',heading));
  for(const [label,detail,icon,open] of entries){
   const b=btn('',()=>guarded(()=>{if(valid()&&scope())return open();},dialogError),'nx-feature-link');
   const copy=el('span','nx-feature-copy');copy.append(el('strong','',label),el('small','muted',detail));
   b.append(nxUiIcon(icon),copy,nxUiIcon('arrow'));section.append(b);
  }
  root.append(section);
 }
}
function nxExploreHub(){
 nxHubDirectory('Explore Nexus',[
  ['Apps & development',[['Developer Studio','Build bot designs and track submissions','folder',()=>nxDeveloperStudio()],['Creator Marketplace','Browse approved free bot templates and estimate future fees','folder',nxCreatorMarket],['Install Nexus','Install the web app on your devices','download',nxInstallCentre],['Private Finance','Open your private budget planner','gear',nxFinance]]],
  ['Community feedback',[['Suggestions','Submit ideas and vote yes or no','chat',()=>nxFeedbackOpen('all')],['Development roadmap','Follow accepted ideas and progress','clock',()=>nxFeedbackOpen('roadmap')]]],
  ['Social',[['Moments','Updates shared with friends','image',()=>nxSocialOpen('moment')]]],
  ['Appearance',[['Nexus Store','Free animated profile styles','image',nxStyleGallery],['Design Store','Browse community appearance presets','gear',()=>nxSocialOpen('design')],['Design collection','Saved themes and presets','gear',nxDesignLibrary]]],
  ['Help & safety',[['Official messages','Read support replies and account notices','report',nxOpenNoticeHistory],['Help & support','Submit tickets and read responses','chat',()=>nxOpenSupport(false)],['Safety Center','Account standing and community safety','report',nxOpenSafetyCenter],['Update history','See new releases','clock',()=>nxOpenReleaseNotes()]]],
  ['Workspace',[['Reminders','Device-local reminders','clock',nxOpenReminders],['Task board','Personal tasks on this device','check',nxPersonalBoard],['Note collection','Organize multiple notes on this device','edit',nxWorkspaceNotes],['Quick notes','Open your original saved notes','edit',()=>nxPersonalNotes()]]],
  ['Gaming',[['Tournament planner','Create and resume local brackets','people',nxTournamentPlanner]]]
 ]);
}
function nxServerTools(){
 if(view!=='server'||!role())return;const sid=server,scope=()=>view==='server'&&server===sid&&!!role();
 const owner=role()==='owner',manage=manager();
 nxHubDirectory('Server tools',[
  ['Community',[['Invite members','Share an invitation','plus',openInvite],['Welcome','Community welcome information','people',()=>nxOpenWelcome(sid)],['Community feed','Discussion posts, designs and task cards','chat',nxCommunityFeed],['Community events','Organise upcoming events','clock',()=>nxOpenEvents(sid)],['Support tickets','Request community support','chat',()=>nxOpenTickets(sid)]]],
  ['Gaming',[['Find teammates','Community looking-for-group listings','people',()=>nxOpenLfg(sid)],['Gaming & live rooms','Active voice rooms and tournament planning','headphones',nxGamingLive],['Leaderboard','Community activity rankings','people',()=>nxOpenLeaderboard(sid)]]],
  ['Management',[
   ...(manage?[['Migration checklist','Review imported structure and prepare your community for launch','folder',nxOpenMigrationChecklist],['Security actions','Pause joins and limit mention spam','report',()=>nxOpenServerSafety(sid)],['Create text channel','Add a channel','plus',()=>{if(manager())return openChannel();}],['Create voice channel','Add a voice room','headphones',()=>{if(manager())return openChannel(null,'voice');}],['Audit log','Review moderation activity','report',()=>{if(manager())return nxOpenServerAudit(sid);}],['Active timeouts','Manage restricted members','clock',()=>{if(manager())return nxOpenTimeoutList(sid);}]]:[]),
   ...(owner?[['Manage roles','Edit server roles and permissions','gear',()=>{if(role()==='owner')return openCustomRoles(sid);}],['Server branding','Customise this server icon and banner','image',()=>{if(ownsCurrentServer(sid))return nxOpenServerArt(sid);}]]:[]),
   ['Server ownership','View ownership information','gear',()=>nxOpenOwnership(sid)]
  ]]
 ],scope);
}
function nxNoteRows(value){
 return (Array.isArray(value)?value:[]).filter(n=>n&&typeof n.id==='string'&&typeof n.title==='string'&&n.title.trim()&&n.title.length<=100&&typeof n.body==='string'&&n.body.length<=12000&&Number.isFinite(n.updated)).slice(0,50);
}
function nxWorkspaceNotes(){
 const ctx=nxHubPanel('Personal notes');if(!ctx)return;const {uid,root,valid}=ctx;
 const read=()=>nxNoteRows(nxReadLocal('personal-notes',uid,[]));let selected=null;
 root.append(el('p','muted','Notes are saved only on this browser for your Nexus account. They are not encrypted or shared, and do not sync between devices.'));
 const search=el('input');search.type='search';search.placeholder='Find a saved note';search.setAttribute('aria-label','Search notes');
 const list=el('div','nx-notes-list'),editor=el('section','nx-hub-card'),title=field(editor,'Title','',100),body=el('textarea');
 body.rows=9;body.maxLength=12000;body.placeholder='Write a note';body.setAttribute('aria-label','Note content');editor.append(body);
 const status=el('p','muted');status.setAttribute('role','status');
 let initial={title:'',body:''};const dirty=()=>title.value!==initial.title||body.value!==initial.body;
 function choose(n){if(!valid())return;if(dirty()&&!confirm('Discard unsaved note changes?'))return;selected=n?.id||null;title.value=n?.title||'';body.value=n?.body||'';initial={title:title.value,body:body.value};status.textContent=n?'Editing saved note.':'New note.';render();}
 function render(){if(!valid())return;const q=search.value.trim().toLowerCase();list.replaceChildren();for(const n of read().sort((a,b)=>b.updated-a.updated).filter(n=>(n.title+' '+n.body).toLowerCase().includes(q))){const b=btn(n.title,()=>choose(n),'ghost nx-note-link');b.setAttribute('aria-pressed',String(n.id===selected));list.append(b);}if(!list.children.length)list.append(el('p','muted','No matching saved notes.'));}
 action(root,'New note',()=>choose(null));root.append(search,list,editor,status);
 action(editor,'Save note',()=>{if(!valid())return;const t=title.value.trim(),b=body.value;if(!t||t.length>100||b.length>12000)throw Error('Enter a title and keep the note within 12,000 characters.');const rows=read();if(!selected&&rows.length>=50)throw Error('Maximum 50 notes.');const id=selected||crypto.randomUUID();const next={id,title:t,body:b,updated:Date.now()};nxWriteLocal('personal-notes',uid,[next,...rows.filter(x=>x.id!==id)]);if(!read().some(x=>x.id===id&&x.title===t&&x.body===b))throw Error('Could not save note on this browser.');selected=id;title.value=t;initial={title:t,body:b};status.textContent='Note saved on this device.';render();});
 action(editor,'Copy note',async()=>{if(!valid())return;await navigator.clipboard.writeText(title.value+'\n\n'+body.value);if(valid())status.textContent='Note copied.';});
 action(editor,'Delete saved note',()=>{if(!valid()||!selected||!confirm('Delete this saved note and any unsaved edits?'))return;nxWriteLocal('personal-notes',uid,read().filter(n=>n.id!==selected));if(read().some(n=>n.id===selected))throw Error('Could not delete the note.');selected=null;title.value='';body.value='';initial={title:'',body:''};status.textContent='Note deleted.';render();});
 search.oninput=render;render();
}

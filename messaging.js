// Shared messaging features. All persistent writes use the database's authorization checks.
const nxMContext=()=>view==='group'&&nxGroupId?{kind:'group',scope:nxGroupId}:currentChat()?{kind:view==='dm'?'dm':'server',scope:currentChat().id}:null;
const nxMMatches=c=>!!user&&c&&nxMContext()?.kind===c.kind&&nxMContext()?.scope===c.scope;
const nxMArgs=c=>({p_kind:c.kind,p_scope:c.scope});
const nxMWritable=c=>nxMMatches(c)&&(c.kind!=='server'||canPost(selectedChannel()));
const nxMRefresh=c=>nxMMatches(c)?(c.kind==='group'?nxLoadGroup(true):c.kind==='dm'?loadDM(true):loadMessages(true)):Promise.resolve();
let nxMCache={key:'',data:{},rows:[]};let nxMAssetCache={key:'',at:0,rows:[]};
const nxMKey=c=>epoch+':'+c.kind+':'+c.scope;
const nxMState=(c,r)=>nxMCache.key===nxMKey(c)?nxMCache.data[r.id]||{}:{};
function nxMButton(label,icon,fn,only=false){return nxIconButton(btn(label,fn,'ghost nx-m-control'),icon,label,only);}
function nxMNotice(e){notice(e?.message||String(e));}
function nxMAct(c,r,a,v=null){return rpc('nx_mact',{...nxMArgs(c),p_message:r.id,p_action:a,p_value:v});}
function nxMRun(c,r,a,v=null){return guarded(async()=>{await nxMAct(c,r,a,v);await nxMRefresh(c);});}
function nxMPollCard(c,r,p){
    const box=el('div','nx-m-poll');box.append(el('strong','',p.question),el('small','muted',p.closed?'Poll closed':'Choose one answer'));
    const total=(p.counts||[]).reduce((n,x)=>n+Number(x),0);
    for(let i=0;i<p.options.length;i++){
        const n=Number(p.counts?.[i])||0,percent=total?Math.round(n/total*100):0;
        const b=btn('',()=>nxMRun(c,r,p.mine===i+1?'unvote':'vote',String(i+1)),'nx-m-vote'+(p.mine===i+1?' selected':''));
        b.disabled=p.closed;b.setAttribute('aria-pressed',String(p.mine===i+1));const bar=el('span','nx-m-vote-fill');bar.style.width=percent+'%';
        b.append(bar,el('span','',p.options[i]),el('small','',n+' · '+percent+'%'));box.append(b);
    }
    const foot=el('div','nx-m-row');foot.append(el('small','muted',total+' vote'+(total===1?'':'s')));if(p.owner&&!p.closed)foot.append(nxMButton('Close poll','check',()=>{if(confirm('Close voting permanently?'))nxMRun(c,r,'close_poll');}));box.append(foot);return box;
}
async function nxMEnhanceRows(rows,kind,scope,valid=()=>true){
    const c={kind,scope},key=nxMKey(c),token=epoch;if(!nxMMatches(c)||!rows?.length)return;
    let data;try{data=await rpc('nx_mextras',{...nxMArgs(c),p_ids:rows.map(r=>r.id)});}catch(e){if(nxMMatches(c))console.warn('Messaging extras:',e.message);return;}
    if(token!==epoch||!nxMMatches(c)||!valid())return;nxMCache={key,data:data||{},rows:rows.map(r=>({id:r.id,body:r.body,created_at:r.created_at}))};
    for(const r of rows){const row=$('nx-message-'+r.id),body=row?.querySelector('.body')||row;if(!body)continue;const x=data?.[r.id],stamp=JSON.stringify(x||null);if(body.dataset.nxExtrasStamp===stamp)continue;body.dataset.nxExtrasStamp=stamp;body.querySelector(':scope > .nx-m-extras')?.remove();if(!x)continue;
        const box=el('div','nx-m-extras');if(x.poll)box.append(nxMPollCard(c,r,x.poll));if(x.thread)box.append(nxMButton(x.thread.title+' · '+x.thread.count+' replies','chat',()=>guarded(()=>nxMThread(c,r))));
        if(x.saved)box.append(el('small','nx-m-saved','◆ Saved'));
        if(kind==='group'){
            const reactions=el('div','nx-m-reactions');for(const a of x.reactions||[]){const b=btn(a.emoji+' '+a.count,()=>nxMRun(c,r,a.mine?'unreact':'react',a.emoji),'nx-m-reaction'+(a.mine?' selected':''));b.setAttribute('aria-pressed',String(a.mine));reactions.append(b);}if(reactions.children.length)box.append(reactions);if(x.pinned)box.append(el('small','muted','Pinned'));
        }
        if(box.children.length)body.append(box);
    }
    // Emoji artwork is fetched only for the active server and only when needed.
    if(kind==='server'&&rows.some(r=>/:[a-zA-Z0-9_]{2,24}:/.test(r.body||''))){try{await nxMLoadAssets(server);if(token===epoch&&nxMMatches(c)&&valid())nxMRenderAssets($('history'));}catch(e){console.warn('Server assets:',e.message);}}
}
function nxMNewPoll(c){const d=modal('Create poll'),q=field(d,'Question','',200),opts=el('textarea');opts.rows=4;opts.maxLength=1010;opts.placeholder='One option per line';d.append(el('label','','Options (2–10)'),opts,el('p','muted','Each member has one vote. You can close voting whenever you want.'));
    action(d,'Create poll',async()=>{if(!nxMWritable(c))throw Error('Conversation changed');await rpc('nx_mpoll_create',{...nxMArgs(c),p_question:q.value,p_options:opts.value.split('\n').map(x=>x.trim()).filter(Boolean)});$('dialog').close();await nxMRefresh(c);});}
function nxMMenu(d,c,r){
    const x=nxMState(c,r);const add=(label,fn)=>{const b=action(d,label,fn);const dest=[...d.querySelectorAll('.nx-destructive')].find(n=>n!==b);if(dest)d.insertBefore(b,dest);return b;};
    add(x.saved?'Remove bookmark':'Save bookmark',async()=>{await nxMAct(c,r,x.saved?'unsave':'save');$('dialog').close();await nxMRefresh(c);});
    if(x.thread)add('Open thread',()=>nxMThread(c,r));else if(nxMWritable(c))add('Create thread',()=>{const d=modal('Create thread'),title=field(d,'Thread name','',80);action(d,'Create thread',async()=>{await nxMAct(c,r,'thread',title.value);await nxMThread(c,r);});});
    if(c.kind==='group'){
        if(r.body&&!['[image]','[attachment]'].includes(r.body))add('Forward text',()=>nxMForward(c,r));
        const strip=el('div','nx-quick-reactions');for(const emoji of ['💯','🔥','👍','😂','❤️','🎉']){const mine=x.reactions?.some(a=>a.emoji===emoji&&a.mine);const b=btn(emoji,()=>guarded(async()=>{await nxMAct(c,r,mine?'unreact':'react',emoji);$('dialog').close();await nxMRefresh(c);},dialogError),'nx-quick-reaction'+(mine?' mine':''));b.setAttribute('aria-label',(mine?'Remove reaction ':'React ')+emoji);strip.append(b);}d.insertBefore(strip,d.children[1]||null);
        add('Add reaction',()=>nxMGroupReact(c,r));if(nxCurrentGroup()?.owner_id===user.id)add(x.pinned?'Unpin message':'Pin message',async()=>{await nxMAct(c,r,x.pinned?'unpin':'pin');$('dialog').close();await nxMRefresh(c);});
    }
}
function nxMGroupReact(c,r){const d=modal('Add reaction'),grid=el('div','nx-quick-reactions nx-m-wrap');for(const emoji of ['💯','🔥','👍','😂','❤️','🎉','😮','😢','👀','✅','👎','😍','🙏','😎','🤔','💜']){const mine=nxMState(c,r).reactions?.some(a=>a.emoji===emoji&&a.mine);grid.append(btn(emoji,()=>guarded(async()=>{await nxMAct(c,r,mine?'unreact':'react',emoji);$('dialog').close();await nxMRefresh(c);},dialogError),'nx-quick-reaction'));}d.append(grid);}
async function nxMThread(c,r,before=null){
    const d=modal('Message thread'),account=epoch,marker=el('span');marker.hidden=true;d.append(marker);const alive=()=>$('dialog').open&&marker.isConnected&&$('dialogTitle').textContent==='Message thread'&&account===epoch&&nxMMatches(c);
    const data=await rpc('nx_mthread_get',{...nxMArgs(c),p_message:r.id,p_before:before?.created_at||null,p_id:before?.id||null});if(!alive())return;
    d.append(el('h3','',data.title),el('p','nx-m-parent',String(r.body||'Attachment').slice(0,250)));const list=el('div','nx-m-thread-list');d.append(list);
    const input=el('textarea');input.rows=2;input.maxLength=nxMessageLimit();input.placeholder='Reply in thread';const controls=el('div','nx-m-row');
    const post=(a,body=null,id=null)=>rpc('nx_mthread_post',{...nxMArgs(c),p_message:r.id,p_action:a,p_body:body,p_post:id});
    let prev='';const render=rows=>{if(!alive())return;const stamp=JSON.stringify(rows);if(stamp===prev)return;prev=stamp;list.replaceChildren();if(!rows.length)list.append(el('p','muted','No replies yet.'));
        for(const p of rows){const card=el('div','nx-m-thread-post'),head=el('div','nx-m-row');head.append(el('strong','',p.username),el('small','muted',new Date(p.created_at).toLocaleString()+(p.edited_at?' · edited':'')));card.append(head,nxMFormat(p.body,c.kind==='dm'));
            if(p.author===user.id){head.append(nxMButton('Edit reply','edit',()=>{const text=prompt('Edit reply',p.body);if(text!==null)guarded(async()=>{if(text.length>nxMessageLimit())throw Error('Reply is too long.');await post('edit',text,p.id);await nxMThread(c,r,before);},dialogError);},true));}
            if(p.author===user.id||(c.kind==='server'&&manager()))head.append(nxMButton('Delete reply','trash',()=>{if(confirm('Delete reply?'))guarded(async()=>{await post('delete',null,p.id);await nxMThread(c,r,before);},dialogError);},true));
            if(p.author!==user.id)head.append(nxMButton('Report reply','report',()=>{const reason=prompt('Reason for report');if(reason)guarded(async()=>{await post('report',reason,p.id);dialogError('Report submitted');},dialogError);},true));list.append(card);}
    };render(data.rows||[]);if(data.rows?.length===100)controls.append(nxMButton('Older replies','clock',()=>guarded(()=>nxMThread(c,r,data.rows[0]),dialogError)));if(before)controls.append(nxMButton('Latest replies','clock',()=>guarded(()=>nxMThread(c,r),dialogError)));d.append(controls);
    if(nxMWritable(c)&&!before){d.append(input);action(d,'Send reply',async()=>{await post('send',input.value);input.value='';await nxMThread(c,r);await nxMRefresh(c);});}
    // Poll while the thread dialog is open, retaining the unsent draft.
    const timer=setInterval(async()=>{if(!alive()||!list.isConnected){clearInterval(timer);return;}try{const next=await rpc('nx_mthread_get',{...nxMArgs(c),p_message:r.id,p_before:before?.created_at||null,p_id:before?.id||null});render(next.rows||[]);}catch(e){clearInterval(timer);if(alive()){list.replaceChildren(el('p','error','Thread access ended or connection failed.'));input.disabled=true;}}},5000);
}
function nxMTopicDirectory(){
    const c=nxMContext(),uid=user?.id,token=epoch;
    if(!c||!uid){notice('Open a text conversation first.');return;}
    const key=nxMKey(c),d=modal('Conversation topics'),root=el('section','nx-topic-directory');
    d.append(root);const valid=()=>root.isConnected&&$('dialog').open&&uid===user?.id&&epoch===token&&nxMMatches(c);
    const search=el('input');search.placeholder='Search topics on the current history page';search.setAttribute('aria-label','Search topics');
    const list=el('div','nx-topic-list');
    root.append(el('p','muted','Browse threads attached to messages on the currently loaded page. Older messages have their own topics; use the history controls to find them. This is a view of existing threads, not a new channel type.'),search,list);
    function render(){
        if(!valid())return;
        const data=nxMCache.key===key?nxMCache:{data:{},rows:[]};
        const q=search.value.trim().toLocaleLowerCase();
        const rows=(data.rows||[]).filter(r=>$('nx-message-'+r.id)?.isConnected&&data.data[r.id]?.thread).filter(r=>!q||(String(data.data[r.id].thread.title)+' '+String(r.body||'')).toLocaleLowerCase().includes(q));
        list.replaceChildren();
        if(!rows.length){list.append(el('p','muted',q?'No topics match.':'No threads on this page yet. Create one from a message menu.'));return;}
        for(const r of rows.slice().reverse()){
            const t=data.data[r.id].thread,item=el('article','nx-m-entry');
            item.append(el('strong','',t.title),el('p','muted',String(r.body||'Attachment').slice(0,200)),el('small','muted',String(t.count||0)+' replies'));
            item.append(nxMButton('Open topic','chat',()=>{if(valid())guarded(()=>nxMThread(c,r),dialogError);}));
            list.append(item);
        }
    }
    search.addEventListener('input',render);render();
}
async function nxMBookmarks(){const uid=user?.id,token=epoch,d=modal('Saved messages'),rows=await rpc('nx_mbookmarks',{});if(uid!==user?.id||token!==epoch||!$('dialog').open||$('dialogTitle').textContent!=='Saved messages')return;if(!rows.length)d.append(el('p','muted','Save a message from its action menu.'));
    const account=user?.id,meta=nxBookmarkMeta(account), filter=el('select'), search=el('input'), list=el('section');filter.setAttribute('aria-label','Bookmark folder');search.placeholder='Search saved messages';search.setAttribute('aria-label','Search saved messages');d.append(el('p','muted','Folders are saved on this device only. Message access is still checked by Nexus.'),filter,search,list);
    function renderFolders(){const selected=filter.value;filter.replaceChildren();for(const name of ['',...new Set(rows.map(r=>meta[nxBookmarkKey(r)]).filter(Boolean))].sort()){const o=el('option','',name||'All folders');o.value=name;filter.append(o);}filter.value=[...filter.options].some(o=>o.value===selected)?selected:'';}
    function render(){list.replaceChildren();const query=search.value.toLowerCase();for(const r of rows.filter(r=>(!filter.value||meta[nxBookmarkKey(r)]===filter.value)&&String(r.body||'').toLowerCase().includes(query))){const item=el('div','nx-m-entry');item.append(el('small','muted',r.k==='server'?'Server channel':r.k==='dm'?'Direct message':'Group message'),el('p','',r.body),el('small','muted',new Date(r.created_at).toLocaleString()));const controls=el('div','nx-m-row');
        controls.append(nxMButton('Open conversation','arrow',()=>guarded(async()=>{const c={kind:r.k,scope:r.s};$('dialog').close();if(c.kind==='dm')await openDM(c.scope);else if(c.kind==='group')await nxOpenGroup(c.scope);else{const ch=await unwrap(db.from('nx_channels').select('id,server_id').eq('id',c.scope).single());await openServer(ch.server_id);await activateChannel(c.scope);}if(!nxMMatches(c))throw Error('Conversation no longer accessible');if(!$('nx-message-'+r.m)&&r.message_at){const id='ffffffff-ffff-ffff-ffff-ffffffffffff';if(c.kind==='group'){nxGroupBefore={at:r.message_at,id};await nxLoadGroup(true);}else{nxHistoryPages=[null,{created_at:r.message_at,id}];await (c.kind==='dm'?loadDM(true):loadMessages(true));}}const target=$('nx-message-'+r.m);if(target)target.scrollIntoView({block:'center'});else notice('Saved message is no longer available on this page.');})),nxMButton('Remove bookmark','trash',()=>guarded(async()=>{await nxMAct({kind:r.k,scope:r.s},{id:r.m},'unsave');await nxMBookmarks();},dialogError)));const folder=field(item,'Folder',meta[nxBookmarkKey(r)]||'',40);action(item,'Save folder',()=>{if(user?.id!==account)return;const k=nxBookmarkKey(r),value=folder.value.trim();if(value)meta[k]=value;else delete meta[k];nxWriteLocal('bookmarks',account,meta);renderFolders();render();});controls.append(nxMButton('Remind me','clock',()=>nxOpenReminders('Review a saved message')));item.append(controls);list.append(item);}}
    renderFolders();render();filter.onchange=render;search.oninput=render;
}
async function nxMScheduled(c=null){const d=modal('Scheduled messages');const [status,rows]=await Promise.all([rpc('nx_mscheduler_status',{}),rpc('nx_mschedule',{p_action:'list'})]);if(!$('dialog').open||$('dialogTitle').textContent!=='Scheduled messages')return;
    d.append(el('p',status?'muted':'error',status?'Delivery runs on the server about once per minute.':'Server scheduler is not enabled. Ask the platform owner to configure Supabase Cron.'));
    if(status&&c&&nxMWritable(c)){const input=el('textarea');input.maxLength=nxMessageLimit();input.placeholder='Message to send later';const date=el('input');date.type='datetime-local';date.required=true;d.append(input,el('label','','Send at (your local time)'),date);action(d,'Schedule message',async()=>{if(!nxMWritable(c))throw Error('Conversation changed');if(!date.value||!Number.isFinite(new Date(date.value).getTime()))throw Error('Select a date and time');await rpc('nx_mschedule',{p_action:'add',...nxMArgs(c),p_body:input.value,p_due:new Date(date.value).toISOString()});await nxMScheduled(c);});}
    for(const r of rows){const e=el('div','nx-m-entry');e.append(el('strong','',r.state.toUpperCase()),el('p','',r.body),el('small','muted',new Date(r.due).toLocaleString()));if(r.state==='pending')e.append(nxMButton('Cancel scheduled message','close',()=>guarded(async()=>{await rpc('nx_mschedule',{p_action:'cancel',p_id:r.id});await nxMScheduled(c);},dialogError)));d.append(e);}if(!rows.length)d.append(el('p','muted','No scheduled messages.'));
}
async function nxMGroupPins(c){const d=modal('Group pinned messages');const rows=await rpc('nx_mpins',{p_group:c.scope});if(!nxMMatches(c)||$('dialogTitle').textContent!=='Group pinned messages')return;for(const r of rows){const e=el('div','nx-m-entry');e.append(el('strong','',r.username),el('p','',r.body));if(nxCurrentGroup()?.owner_id===user.id)e.append(nxMButton('Unpin message','pin',()=>guarded(async()=>{await nxMAct(c,r,'unpin');await nxMGroupPins(c);await nxMRefresh(c);},dialogError)));d.append(e);}if(!rows.length)d.append(el('p','muted','No pinned messages.'));}
// Small local formatter: no HTML, no script execution, no remote embed fetches.
function nxMFormat(text,dm,cls=''){
    const node=el('div',cls+' nx-rich-text nx-m-formatted');text=String(text||'');
    const pattern=/(```[\s\S]*?```|`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\|\|[^|\n]+\|\||\*[^*\n]+\*|https?:\/\/[^\s<>"']+|<@(everyone|&?[0-9a-fA-F-]{36})>|:[A-Za-z0-9_]{2,24}:)/g;let pos=0;
    const plain=s=>{if(!s)return;const a=nxMPlain(s,dm);node.append(...a.childNodes);};
    for(const m of text.matchAll(pattern)){plain(text.slice(pos,m.index));const t=m[0];let x;
        if(t.startsWith('```')){x=el('pre','nx-m-code');x.append(el('code','',t.slice(3,-3).replace(/^\n|\n$/g,'')));}
        else if(t.startsWith('`'))x=el('code','nx-m-inline-code',t.slice(1,-1));
        else if(t.startsWith('||')){x=btn('Reveal spoiler',()=>{x.textContent=x.dataset.revealed==='yes'?'Reveal spoiler':t.slice(2,-2);x.dataset.revealed=x.dataset.revealed==='yes'?'no':'yes';x.setAttribute('aria-expanded',String(x.dataset.revealed==='yes'));},'nx-m-spoiler');x.setAttribute('aria-expanded','false');}
        else if(/^https?:\/\//i.test(t)||t.startsWith('<@')){plain(t);pos=m.index+t.length;continue;}
        else if(t[0]===':'){x=el('span','nx-m-emoji-token',t);x.dataset.emoji=t.slice(1,-1).toLowerCase();}
        else x=el(t.startsWith('**')?'strong':t.startsWith('__')?'u':t.startsWith('~~')?'s':'em','',t.slice(t.startsWith('**')||t.startsWith('__')||t.startsWith('~~')?2:1,t.startsWith('**')||t.startsWith('__')||t.startsWith('~~')?-2:-1));node.append(x);pos=m.index+t.length;
    }plain(text.slice(pos));
    // A URL card shows the actual host and path, without retrieving remote content or revealing the reader's IP.
    const link=node.querySelector('a.nx-message-link');if(link&&cls!=='muted'){try{const u=new URL(link.href);if(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password){const card=el('a','nx-m-link-card');card.href=u.href;card.target='_blank';card.rel='noopener noreferrer';card.append(nxUiIcon('forward'),el('strong','',u.hostname),el('small','muted',u.pathname.slice(0,100)||'/'));node.append(card);const media=nxKlipyMediaUrl(u.href);if(media&&NX_KLIPY_UI_ENABLED)node.append(btn('Load KLIPY media preview',()=>nxShowKlipyPreview(media),'ghost'));}}catch(_){} }
    if(view==='server')nxMRenderAssets(node);return node;
}
function nxMRenderAssets(root){if(!root||nxMAssetCache.key!==epoch+':'+server)return;for(const t of root.querySelectorAll('.nx-m-emoji-token')){const a=nxMAssetCache.rows.find(x=>x.kind==='emoji'&&x.name===t.dataset.emoji);if(a&&nxMAssetSafe(a.data)){if(t.firstElementChild?.getAttribute('src')===a.data)continue;const img=el('img','nx-m-inline-emoji');img.src=a.data;img.alt=':'+a.name+':';img.title=img.alt;t.replaceChildren(img);}else if(t.firstElementChild){t.textContent=':'+t.dataset.emoji+':';}}}
const nxMAssetSafe=data=>typeof data==='string'&&data.length<=98304&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(data);
async function nxMLoadAssets(s,force=false){const key=epoch+':'+s;if(!force&&nxMAssetCache.key===key&&Date.now()-nxMAssetCache.at<60000)return nxMAssetCache.rows;const rows=await rpc('nx_massets',{p_server:s});if(key!==epoch+':'+server)return [];nxMAssetCache={key,at:Date.now(),rows:Array.isArray(rows)?rows:[]};return nxMAssetCache.rows;}
async function nxMAssets(c){if(!nxMMatches(c)||c.kind!=='server')return;const sid=server,d=modal('Server emojis & stickers');const rows=await nxMLoadAssets(sid,true);if(!nxMMatches(c)||$('dialogTitle').textContent!=='Server emojis & stickers')return;
    const grid=el('div','nx-media-grid');for(const a of rows){if(!nxMAssetSafe(a.data))continue;const e=el('div','nx-m-entry'),b=btn('',()=>{if(!nxMWritable(c))return;if(a.kind==='emoji'){const input=$('message');const next=input.value+' :'+a.name+': ';if(next.length>nxMessageLimit()){dialogError('Message is too long.');return;}input.value=next;nxSaveAutoDraft(input);}else{clearPendingUpload();pendingImageData=a.data;pendingImageName=a.name;renderUploadPreview();}$('dialog').close();$('message').focus();},'nx-media-item');const img=el('img');img.src=a.data;img.alt='';b.setAttribute('aria-label',a.name);b.append(img,el('span','',a.name));b.disabled=!nxMWritable(c);e.append(b);
        if(role()==='owner')e.append(nxMButton('Delete '+a.name,'trash',()=>guarded(async()=>{if(!confirm('Remove this server asset?'))return;await rpc('nx_masset_set',{p_server:sid,p_action:'delete',p_id:a.id});await nxMAssets(c);},dialogError),true));grid.append(e);}d.append(grid);
    if(role()==='owner'){const name=field(d,'Asset name (letters, numbers, underscores)','',24),kind=el('select'),file=el('input');for(const k of ['emoji','sticker']){const o=el('option','',k);o.value=k;kind.append(o);}file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';d.append(kind,file,el('p','muted','40 assets per server · up to 96 KiB encoded per asset.'));action(d,'Upload asset',async()=>{const f=file.files[0];if(!f||!['image/png','image/jpeg','image/webp','image/gif'].includes(f.type)||f.size>73700)throw Error('Choose a supported raster image below 73 KB');const data='data:'+f.type+';base64,'+await nxReadBase64(f);if(!nxMAssetSafe(data))throw Error('Invalid image');await rpc('nx_masset_set',{p_server:sid,p_action:'add',p_name:name.value,p_kind:kind.value,p_data:data});await nxMAssets(c);});}
    if(!rows.length)d.append(el('p','muted','No custom assets yet. The server owner can upload them.'));
}
function nxMGroupAttachmentCurrent({uid,token,group,open,connected,sameSelection},{currentUid,currentToken,currentGroup}){
 return !!uid&&uid===currentUid&&token===currentToken&&group===currentGroup&&open&&connected&&sameSelection;
}
async function nxMSubmitGroupAttachment({scope,file,mime,name,caption,reply,voice,valid,read,send}){
 if(!valid())throw Error('The group or attachment selection changed. Nothing was sent.');
 const base64=await read(file);
 if(!valid())throw Error('The group or attachment selection changed before sending. Nothing was sent.');
 return await send('nx_group_file_send',{p_scope:scope,p_body:caption,p_reply:reply?.id||null,p_name:name,p_mime:mime,p_base64:base64,p_voice:voice});
}
function nxMGroupFile(c,initial=null,voiceNote=false){const d=modal('Group attachment'),file=el('input'),caption=field(d,'Caption','',nxMessageLimit()),hint=el('p','muted','Choose one file up to '+nxFileLimitLabel()+'.');file.type='file';file.accept='image/*,audio/*,video/*,.pdf,.txt,.csv,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx';d.prepend(file,hint);let staged=initial,voice=voiceNote;const show=()=>{const f=staged||file.files[0];hint.textContent=f?f.name+' · '+nxFileLabel(f.size):'Choose one file up to '+nxFileLimitLabel()+'.';};file.onchange=()=>{staged=null;voice=false;show();};show();
    action(d,'Preview file',()=>{const f=staged||file.files[0];if(!f)throw Error('Choose a file first');const mime=nxFileMime(f);if(!mime)throw Error('Unsupported file type');d.querySelector('.nx-m-preview')?.remove();nxReleasePreview();const box=el('div','nx-m-preview');d.append(box);nxDisplayFile(box,{name:f.name,mime,voice},new Blob([f],{type:mime}));});
    action(d,'Send attachment',async()=>{
        const f=staged||file.files[0];
        if(!nxMMatches(c)||!f||!f.size||f.size>NX_FILE_MAX)throw Error('Choose a non-empty file up to '+nxFileLimitLabel());
        const mime=nxFileMime(f);
        if(!mime)throw Error('Unsupported file type');
        const uid=user?.id,token=epoch,reply=nxGroupReply,body=caption.value,recorded=voice;
        const activeGroup=()=>uid===user?.id&&token===epoch&&nxMMatches(c);
        const valid=()=>nxMGroupAttachmentCurrent({
            uid,token,group:c.scope,open:$('dialog').open&&$('dialogTitle').textContent==='Group attachment',
            connected:file.isConnected&&caption.isConnected,
            sameSelection:(staged||file.files[0])===f&&caption.value===body&&voice===recorded&&nxGroupReply===reply
        },{currentUid:user?.id,currentToken:epoch,currentGroup:nxMMatches(c)?c.scope:null});
        await nxMSubmitGroupAttachment({scope:c.scope,file:f,mime,name:nxFileName(f.name,mime),caption:body,reply,voice:recorded,valid,read:nxReadBase64,send:rpc});
        if(!activeGroup())return;
        if(valid())$('dialog').close();
        if(nxGroupReply===reply)nxGroupSetReply(null);
        nxGroupBefore=null;
        await nxMRefresh(c);
    });
}
async function nxMGroupOpenFile(c,r){const d=modal(r.attachment.voice?'Voice message':'Attachment'),token=++nxPreviewSeq;d.append(el('p','muted','Loading file…'));const data=await rpc('nx_group_file_get',{p_group:c.scope,p_message:r.id});if(token!==nxPreviewSeq||!nxMMatches(c)||!$('dialog').open)return;nxDisplayFile(d,data,nxFileBlob(data));}
function nxMGroupAttachment(row,r,c){if(!r.attachment)return;const b=nxMButton(r.attachment.name+' · '+nxFileLabel(r.attachment.size),'download',()=>guarded(()=>nxMGroupOpenFile(c,r),dialogError));row.append(b);}
async function nxMGroupRecord(c){const d=modal('Record group voice message'),status=el('p','muted','Requesting microphone…');d.append(status);if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Recording is not supported');const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw Error('Recording format unavailable');const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(!nxMMatches(c)||$('dialogTitle').textContent!=='Record group voice message'||!$('dialog').open){stream.getTracks().forEach(t=>t.stop());return;}
    const rec=new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:32000}),chunks=[];let cancelled=false,bytes=0;const start=Date.now();const stop=()=>{if(rec.state==='recording')rec.stop();};const timer=setInterval(()=>{if(!$('dialog').open||$('dialogTitle').textContent!=='Record group voice message'||!nxMMatches(c)){cancelled=true;stop();}else{status.textContent='Recording · '+Math.floor((Date.now()-start)/1000)+'s / 60s';if(Date.now()-start>=60000)stop();}},250);
    rec.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);bytes+=e.data.size;if(bytes>NX_FILE_MAX)stop();}};rec.onstop=()=>{clearInterval(timer);stream.getTracks().forEach(t=>t.stop());if(cancelled||!nxMMatches(c)||!$('dialog').open||$('dialogTitle').textContent!=='Record group voice message')return;const type=rec.mimeType.split(';')[0],f=new File(chunks,'voice-message.'+(NX_FILE_TYPES[type]?.[0]||'webm'),{type});nxMGroupFile(c,f,true);};rec.onerror=()=>{cancelled=true;clearInterval(timer);stream.getTracks().forEach(t=>t.stop());dialogError('Recording failed');};action(d,'Stop and preview',stop);action(d,'Cancel recording',()=>{cancelled=true;stop();$('dialog').close();});try{rec.start(250);}catch(e){clearInterval(timer);stream.getTracks().forEach(t=>t.stop());throw e;}
}
function nxMGroupMedia(c,kind='gif'){
 const uid=user?.id,token=epoch,active=()=>uid===user?.id&&token===epoch&&nxMWritable(c);
 nxMediaHub(kind,active,item=>{if(!active())return false;const raw=atob(item.data.split(',')[1]);nxMGroupFile(c,new File([Uint8Array.from(raw,x=>x.charCodeAt(0))],item.name+'.'+item.kind,{type:item.kind==='gif'?'image/gif':'image/png'}));return true;},()=>{if(active())nxMGroupFile(c);});
}
function nxConversationMedia(c){
    if(!nxMMatches(c)||!['server','dm'].includes(c.kind))return;
    const uid=user.id,token=epoch,history=$('history');
    const items=[...history.querySelectorAll('article.message img.message-image')].filter(img=>/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(img.getAttribute('src')||'')).map(img=>({src:img.getAttribute('src'),id:img.closest('article.message')?.id,alt:img.alt||'Uploaded image'}));
    const d=modal('Conversation media');
    d.append(el('p','muted','Images from the currently loaded message page. Load older messages to browse more. This does not fetch external previews or hidden channels.'));
    if(!items.length){d.append(el('p','muted','No uploaded images on this page.'));return;}
    const grid=el('div','nx-conversation-media-grid');d.append(grid);
    function valid(){return uid===user?.id&&token===epoch&&nxMMatches(c)&&$('dialog').open;}
    function show(index){
        if(!valid())return;const item=items[index],panel=modal('Image '+(index+1)+' of '+items.length),img=el('img','full-photo');img.src=item.src;img.alt=item.alt;panel.append(img);
        const controls=el('div','actions');controls.append(btn('Previous',()=>show(Math.max(0,index-1)),'ghost'),btn('Next',()=>show(Math.min(items.length-1,index+1)),'ghost'),btn('Back to gallery',()=>nxConversationMedia(c),'ghost'));controls.children[0].disabled=index===0;controls.children[1].disabled=index===items.length-1;
        if(item.id)controls.append(btn('Go to message',()=>{if(!valid())return;$('dialog').close();document.getElementById(item.id)?.scrollIntoView({block:'center'});},'ghost'));panel.append(controls);
    }
    items.forEach((item,i)=>{const b=btn('',()=>show(i),'nx-conversation-media-tile');b.setAttribute('aria-label','Open image '+(i+1));const img=el('img');img.src=item.src;img.alt=item.alt;img.loading='lazy';b.append(img);grid.append(b);});
}
function nxMTools(){const c=nxMContext(),d=modal('Messaging tools');action(d,'Saved messages',nxMBookmarks);action(d,'Scheduled messages',()=>nxMScheduled(c));if(c)action(d,'Conversation topics',nxMTopicDirectory);if(c)action(d,'Conversation appearance',nxConversationDesign);if(c&&['server','dm'].includes(c.kind))action(d,'Conversation media',()=>nxConversationMedia(c));if(c?.kind==='server')action(d,'Community feed & designs',nxCommunityFeed);if(c&&nxMWritable(c)){action(d,'On-device dictation',nxOpenDictation);action(d,'Create poll',()=>nxMNewPoll(c));action(d,'Save or restore text draft',()=>nxConversationDraft(c));}if(c?.kind==='group'){action(d,'Search group',()=>nxMGSearch(c));action(d,'Group pinned messages',()=>nxMGroupPins(c));action(d,'Add attachment',()=>nxMGroupFile(c));action(d,'Record voice message',()=>nxMGroupRecord(c));action(d,'GIFs and stickers',()=>nxMGroupMedia(c));}if(c?.kind==='server')action(d,'Server emojis & stickers',()=>nxMAssets(c));if(c){action(d,'Formatting help',()=>{const b=modal('Message formatting');b.append(el('p','', '**bold** · *italic* · __underline__ · ~~strike~~ · `code` · ```code block``` · ||spoiler||'));b.append(el('p','muted','Formatting is applied when the message is displayed.'));});}}
function nxMInstall(){
    const b=nxMButton('Messaging tools','more',nxMTools,true);b.id='nxMessagingTools';b.classList.add('nx-tool');$('nxInbox').before(b);const input=$('message');input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();$('composer').requestSubmit();}});
}
// Group search and activity, plus a single forwarding picker for every conversation type.
let nxMGLastTyping=0;
async function nxMGTyping(id,active=null){try{const rows=await rpc('nx_mgtyping',{p_group:id,p_active:active});if(view==='group'&&nxGroupId===id&&$('nxGroupTyping'))$('nxGroupTyping').textContent=Array.isArray(rows)&&rows.length?rows.slice(0,3).join(', ')+(rows.length===1?' is':' are')+' typing…':'';}catch(e){console.warn('Group typing:',e.message);}}
async function nxMGSearch(c){const d=modal('Search group'),q=field(d,'Search messages','',100),list=el('div');action(d,'Search',async()=>{const rows=await rpc('nx_mgsearch',{p_group:c.scope,p_query:q.value.trim()});if(!nxMMatches(c)||!list.isConnected)return;list.replaceChildren();if(!rows.length)list.append(el('p','muted','No matching messages.'));for(const r of rows){const e=el('div','nx-m-entry');e.append(el('strong','',r.username),el('small','muted',new Date(r.created_at).toLocaleString()),el('p','',r.body));e.append(nxMButton('Jump to message','arrow',()=>guarded(async()=>{if(!nxMMatches(c))return;$('dialog').close();if(!$('nx-message-'+r.id)){nxGroupBefore={at:r.created_at,id:'ffffffff-ffff-ffff-ffff-ffffffffffff'};await nxLoadGroup(true);}const target=$('nx-message-'+r.id);if(target)target.scrollIntoView({block:'center'});else notice('Message no longer available.');})));list.append(e);}});d.append(list);}
async function nxMForward(c,row){
    const token=epoch,d=modal('Forward message'),dest=el('select'),choices=el('select'),details=el('p','muted');d.append(el('p','muted','Share text only. Attachments, source links and notification mentions are not copied. Ask permission before sharing private messages.'),el('p','nx-m-parent',String(row.body||'').slice(0,250)),el('label','','Destination'),dest,el('label','','Conversation'),choices,details);
    const option=(p,v,t)=>{const o=el('option','',t);o.value=v;p.append(o);};option(dest,'dm','Direct messages');option(dest,'group','Group messages');for(const s of servers.filter(x=>!x.suspended&&memberships.some(m=>m.server_id===x.id)))option(dest,s.id,s.name);
    let seq=0;const send=action(d,'Forward text',async()=>{if(token!==epoch||!nxMMatches(c)||!choices.value)throw Error('Conversation changed');if(!confirm('Forward this text to '+choices.selectedOptions[0].textContent+'?'))return;await rpc('nx_mforward',{...nxMArgs(c),p_message:row.id,p_dest_kind:dest.value==='dm'?'dm':dest.value==='group'?'group':'server',p_dest_scope:choices.value});$('dialog').close();notice('Message forwarded.');await refresh(true);});
    const load=async()=>{const n=++seq;choices.replaceChildren();send.disabled=true;details.textContent='Loading…';try{if(dest.value==='dm'){for(const f of friends.filter(x=>x.state==='accepted'))option(choices,f.id,friendProfile(f).username);}else if(dest.value==='group'){for(const g of nxGroups.filter(x=>x.state==='joined'))option(choices,g.id,g.name);}else{const sid=dest.value,baseRole=memberships.find(m=>m.server_id===sid)?.role,[rows,roles]=await Promise.all([unwrap(db.from('nx_channels').select('id,name,kind,archived,nx_read_only,nx_post_roles').eq('server_id',sid).order('position')),getCustomRoles(sid)]);if(n!==seq||token!==epoch||!choices.isConnected)return;const assigned=roles.assignments.filter(a=>a.user_id===user.id).map(a=>a.role_id);for(const ch of rows.filter(x=>nxCanPostFor(x,baseRole,assigned)))option(choices,ch.id,'# '+ch.name);}if(n===seq){send.disabled=!choices.value;details.textContent=choices.options.length?'':'No accessible destinations.';}}catch(e){if(n===seq)details.textContent=e.message;}};
    dest.onchange=load;await load();
}

/* Character counts follow the database capability, including old clients and groups. */
function nxMCountText(value,limit){
    const n=String(value||'').length;
    const max=Number.isInteger(limit)&&limit>0?limit:2000;
    return {used:n,max,remaining:max-n,near:n>=max*.85};
}
function nxMUpdateComposerCounts(){
    for(const id of ['message','nxGroupInput']){
        const input=$(id);
        if(!input||!input.isConnected)continue;
        const container=id==='message'?input.closest('.composerbox'):input.closest('.nx-group-composer');
        if(!container)continue;
        let meter=container.querySelector('.nx-composer-count');
        if(!meter){meter=el('small','nx-composer-count muted');meter.style.cssText='display:block;text-align:right;font-size:11px;grid-column:1/-1;flex-basis:100%;';container.append(meter);}
        const n=nxMCountText(input.value,input.maxLength),label=n.used.toLocaleString()+' / '+n.max.toLocaleString();
        if(meter.textContent!==label)meter.textContent=label;
        meter.classList.toggle('error',n.remaining<0);meter.hidden=!n.used;
    }
}
document.addEventListener('input',e=>{if(['message','nxGroupInput'].includes(e.target?.id))nxMUpdateComposerCounts();});
setInterval(()=>{if(!document.hidden&&user)nxMUpdateComposerCounts();},1000);

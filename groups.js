// Private group conversations and account contact preferences.
let nxGroups = [], nxGroupId = null, nxGroupRows = [], nxGroupReply = null;
let nxGroupReadKey='', nxGroupLoading=null;
let nxGroupBefore = null, nxGroupBusy = false, nxGroupRequest = 0, nxGroupStamp = '';
const nxCurrentGroup = () => nxGroups.find(g => g.id === nxGroupId && g.state === 'joined');
function nxResetGroups() {
    nxGroupReadKey='';nxGroups = []; nxGroupId = null; nxGroupRows = []; nxGroupReply = null;
    nxGroupBefore = null; nxGroupStamp = ''; nxGroupRequest++;
}
async function nxRefreshGroups(token = epoch) {
    const rows = await rpc('nx_group_list', {});
    if(token!==epoch)return false;const next=Array.isArray(rows)?rows:[],changed=JSON.stringify(next)!==JSON.stringify(nxGroups);nxGroups=next;return changed;
}
function nxGroupSidebar(b) {
    const heading = el('div', 'category', 'GROUP MESSAGES');
    const add = btn('New group', nxCreateGroup, 'ghost'); heading.append(add); b.append(heading);
    for (const g of nxGroups) {
        const item = btn('', () => guarded(() => g.state === 'invited' ? nxGroupInvitation(g) : nxOpenGroup(g.id)), 'nav dm-nav ' + (view === 'group' && nxGroupId === g.id ? 'active' : ''));
        const title = el('span', '', g.name + (g.state === 'invited' ? ' · Invite' : ''));
        const mark = el('span','nx-group-icon'); mark.innerHTML = NX_ICONS.people;
        item.append(mark,title);
        if (g.unread) item.append(el('span','nx-group-count',g.unread >= 100 ? '99+' : String(g.unread)));
        b.append(item);
    }
    if (!nxGroups.length) b.append(el('p','muted','Start a private group with friends.'));
}
function nxCreateGroup() {
    const d = modal('Create group conversation'), name = field(d,'Group name','',60);
    d.append(el('p','muted','Invite accepted friends after creating a group. Up to 10 people, including pending invitations. Members can read earlier group messages once they join.'));
    action(d,'Create group',async()=>{
        const id = await rpc('nx_group_create',{p_name:name.value.trim()});
        $('dialog').close(); await nxRefreshGroups(); await nxOpenGroup(id);
    });
}
function nxGroupAction(id, kind, target = null, name = null) {
    return rpc('nx_group_action',{p_group:id,p_action:kind,p_target:target,p_name:name});
}
function nxGroupInvitation(g) {
    const d=modal('Group invitation'); d.append(el('h3','',g.name),el('p','muted','Join this private conversation? Members can read the existing group history. You can leave at any time.'));
    action(d,'Accept invitation',async()=>{await nxGroupAction(g.id,'accept');$('dialog').close();await nxRefreshGroups();await nxOpenGroup(g.id);});
    action(d,'Decline invitation',async()=>{await nxGroupAction(g.id,'decline');$('dialog').close();await nxRefreshGroups();drawSidebar();});
}
async function nxOpenGroup(id) {
    if (!nxGroups.some(g=>g.id===id&&g.state==='joined')) throw Error('Group unavailable');
    nxGroupId=id;nxGroupRows=[];nxGroupReply=null;nxGroupBefore=null;nxGroupStamp='';nxGroupRequest++;
    await setView('group');
}
function nxDrawGroup(m) {
    const g=nxCurrentGroup();
    if(!g){m.append(el('p','muted','This group is unavailable.'));return;}
    $('title').textContent=g.name;
    const shell=el('section','nx-group-shell');
    const top=el('div','nx-group-top');top.append(el('h2','',g.name),btn('Members & settings',()=>guarded(()=>nxManageGroup(g.id),dialogError),'ghost'));
    const nav=el('div','nx-group-top nx-group-pagination');
    const older=btn('Older messages',()=>guarded(async()=>{
        if(!nxGroupRows.length||older.disabled)return;
        const previous=nxGroupBefore,r=nxGroupRows[0],token=epoch;
        older.disabled=true;latest.disabled=true;
        const cursor={at:r.created_at,id:r.id};nxGroupBefore=cursor;
        try{await nxLoadGroup(true);}
        catch(e){if(token===epoch&&nxGroupId===g.id&&history.isConnected&&nxGroupBefore===cursor)nxGroupBefore=previous;throw e;}
        finally{if(token===epoch&&nxGroupId===g.id&&history.isConnected){older.disabled=nxGroupRows.length<100;nxGroupUpdateLatest(history,latest);}}
    }), 'ghost');older.id='nxGroupOlder';
    const latest=btn('Jump to latest',()=>guarded(async()=>{
        if(!history.isConnected||nxGroupId!==g.id||latest.disabled)return;
        if(nxGroupBefore){
            const previous=nxGroupBefore;
            latest.disabled=true;
            try{nxGroupBefore=null;await nxLoadGroup(true);}
            catch(e){if(history.isConnected&&nxGroupId===g.id)nxGroupBefore=previous;throw e;}
            finally{if(history.isConnected)nxGroupUpdateLatest(history,latest);}
        }else{
            history.scrollTop=history.scrollHeight;
            nxGroupUpdateLatest(history,latest);
        }
    }), 'ghost');latest.id='nxGroupLatest';latest.disabled=true;nav.append(older,latest);
    const history=el('div','nx-group-history');history.append(el('p','muted nx-loading-chat','Loading messages…'));history.id='nxGroupHistory';history.setAttribute('aria-live','polite');
    history.addEventListener('scroll',()=>nxGroupUpdateLatest(history,latest),{passive:true});
    const reply=el('div','nx-group-reply');reply.id='nxGroupReply';reply.hidden=true;
    const composer=el('form','nx-group-composer');const input=el('textarea');input.id='nxGroupInput';input.maxLength=nxMessageLimit();input.placeholder='Message '+g.name;input.setAttribute('aria-label','Group message');input.rows=2;
    const send=el('button','primary','Send');send.type='submit';send.id='nxGroupSend';nxIconButton(send,'send','Send group message',true);composer.append(nxMButton('Group messaging tools','plus',nxMTools,true),input,send);
    composer.onsubmit=e=>{e.preventDefault();guarded(nxSendGroup);};
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();guarded(nxSendGroup);}};
    const typing=el('div','nx-typing');typing.id='nxGroupTyping';typing.setAttribute('role','status');
    input.addEventListener('input',()=>{if(Date.now()-nxMGLastTyping>=2000||!input.value.trim()){nxMGLastTyping=Date.now();nxMGTyping(g.id,!!input.value.trim());}});input.addEventListener('blur',()=>nxMGTyping(g.id,false));
    shell.addEventListener('dragover',e=>{if(Array.from(e.dataTransfer?.types||[]).includes('Files'))e.preventDefault();});shell.addEventListener('drop',e=>{if(!e.dataTransfer?.files.length)return;e.preventDefault();if(e.dataTransfer.files.length!==1){notice('Choose one file per message.');return;}nxMGroupFile({kind:'group',scope:g.id},e.dataTransfer.files[0]);});input.addEventListener('paste',e=>{const f=e.clipboardData?.files;if(!f?.length)return;e.preventDefault();if(f.length!==1){notice('Choose one file per message.');return;}nxMGroupFile({kind:'group',scope:g.id},f[0]);});
    shell.append(top,nav,history,typing,reply,composer,el('small','muted','Private group · Shared history'));
    m.append(shell);nxRestoreAutoDraft({kind:'group',scope:g.id},input);return nxLoadGroup(true);
}
function nxGroupUpdateLatest(history,latest) {
    latest.disabled=!nxGroupBefore&&history.scrollHeight-history.scrollTop-history.clientHeight<=160;
}
async function nxLoadGroup(force=false) {
    const id=nxGroupId, token=epoch, history=$('nxGroupHistory');
    if(view!=='group'||!id||!history)return;
    const before=nxGroupBefore,key=epoch+':'+id+':'+JSON.stringify(before);
    if(!force&&nxGroupLoading?.key===key)return nxGroupLoading.promise;
    const seq=++nxGroupRequest,job={key,promise:null};const run=async()=>{
    const rows=await rpc('nx_group_history',{p_group:id,p_before:before?.at||null,p_id:before?.id||null});
    if(token!==epoch||view!=='group'||id!==nxGroupId||seq!==nxGroupRequest||history!==$('nxGroupHistory'))return;
    if(before&&!rows.length){nxGroupBefore=null;notice('No older messages. Returning to latest.');return nxLoadGroup(true);}
    nxGroupRows=rows||[];
    const stamp=JSON.stringify(nxGroupRows);
    if(force||stamp!==nxGroupStamp){
        const nearBottom=history.scrollHeight-history.scrollTop-history.clientHeight<100;
        const oldTop=history.scrollTop;history.replaceChildren();
        if(!nxGroupRows.length)history.append(el('p','muted','No messages yet. Say hello!'));
        let previousMessage=null;
        for(const r of nxGroupRows){
            const row=el('article','nx-group-message');row.classList.toggle('nx-message-continuation',nxConsecutiveMessage(previousMessage,r,'sender_id'));previousMessage=r;row.id='nx-message-'+r.id;row.classList.toggle('nx-message-own',r.sender_id===user.id);
            const head=el('div','nx-group-message-head');head.append(el('strong','',r.username));if(r.sender_id===PLATFORM_OWNER)head.append(nxCeoMarker(r.sender_id,null));head.append(nxCompactBadges(r.sender_id,null),el('small','muted',new Date(r.created_at).toLocaleString()+(r.edited_at?' · edited':'')),nxIconButton(btn('⋯',()=>nxGroupMenu(r),'ghost'),'more','Group message actions',true));
            if(r.forwarded)row.append(el('small','nx-forward-label','↪ Forwarded message'));
            if(r.reply_body)row.append(el('small','nx-group-quote',(r.reply_author||'Member')+': '+r.reply_body.slice(0,180)));
            const text=nxMFormat(r.body==='[attachment]'?'':r.body,false,'nx-group-text');
            row.append(head,text);nxMGroupAttachment(row,r,{kind:'group',scope:id});history.append(row);
        }
        nxGroupStamp=stamp;history.scrollTop=before?0:force||nearBottom?history.scrollHeight:oldTop;
    }
    $('nxGroupOlder').disabled=nxGroupRows.length<100;nxGroupUpdateLatest(history,$('nxGroupLatest'));
    const current=()=>view==='group'&&id===nxGroupId&&token===epoch&&seq===nxGroupRequest;
    const extras=nxMEnhanceRows(nxGroupRows,'group',id,current);nxMGTyping(id);
    const readKey=epoch+':'+id+':'+nxGroupRows.at(-1)?.id;
    if(current()&&!before&&nxGroupRows.length&&!document.hidden&&nxGroupReadKey!==readKey){await rpc('nx_group_read',{p_group:id,p_message:nxGroupRows.at(-1).id});if(current())nxGroupReadKey=readKey;}
    await extras;};nxGroupLoading=job;job.promise=run();try{await job.promise;}finally{if(nxGroupLoading===job)nxGroupLoading=null;}
}
function nxGroupSetReply(r){
    nxGroupReply=r;const bar=$('nxGroupReply');if(!bar)return;bar.replaceChildren();bar.hidden=!r;
    if(r){bar.append(el('span','', 'Replying to '+r.username+': '+r.body.slice(0,100)),btn('Cancel',()=>nxGroupSetReply(null),'ghost'));$('nxGroupInput')?.focus();}
}
async function nxSendGroup(){
    if(nxGroupBusy||view!=='group')return;const id=nxGroupId,input=$('nxGroupInput'),body=input.value.trim();if(!body)return;if(body.length>nxMessageLimit())throw Error('Message is too long.');
    const uid=user?.id,submitted=input.value,token=epoch,reply=nxGroupReply;nxGroupBusy=true;const send=$('nxGroupSend');send.disabled=true;
    try{await rpc('nx_group_message',{p_group:id,p_action:'send',p_body:body,p_reply:reply?.id||null});
        nxForgetAutoDraft(uid,{kind:'group',scope:id},submitted);
        if(token!==epoch||view!=='group'||id!==nxGroupId||input!==$('nxGroupInput'))return;
        if(input.value===submitted){input.value='';nxMGTyping(id,false);}if(nxGroupReply===reply)nxGroupSetReply(null);nxGroupBefore=null;await nxLoadGroup(true);
    }finally{nxGroupBusy=false;send.disabled=false;}
}
function nxGroupMenu(r){
    const id=nxGroupId,d=modal('Group message');d.append(el('p','nx-action-summary',r.body));
    action(d,'Reply',()=>{$('dialog').close();if(view==='group'&&nxGroupId===id)nxGroupSetReply(r);});
    action(d,'Copy text',()=>navigator.clipboard.writeText(r.body));
    nxAddReadingActions(d,readableMessage(r.body,false));
    if(r.sender_id===user.id){
        action(d,'Edit message',()=>{const edit=modal('Edit group message'),value=el('textarea');value.maxLength=nxMessageLimit();value.value=r.body;edit.append(value);action(edit,'Save edit',async()=>{await rpc('nx_group_message',{p_group:id,p_action:'edit',p_message:r.id,p_body:value.value});$('dialog').close();await nxLoadGroup(true);});});
        action(d,'Delete message',async()=>{if(!confirm('Delete this message?'))return;await rpc('nx_group_message',{p_group:id,p_action:'delete',p_message:r.id});$('dialog').close();await nxLoadGroup(true);});
    }else{
        action(d,'Report message',()=>nxGuardianReportForm('Report group message','Only the selected group message text and your reason are submitted to platform moderation.',reason=>rpc('nx_group_report',{p_group:id,p_message:r.id,p_reason:reason}),480));
        action(d,'Block sender',()=>nxConfirmBlock(r.sender_id,r.username));
    }
    nxMMenu(d,{kind:'group',scope:id},r);
}
async function nxManageGroup(id){
    const g=nxGroups.find(x=>x.id===id&&x.state==='joined');if(!g)throw Error('Group unavailable');
    const d=modal('Group settings');const rows=await rpc('nx_group_members',{p_group:id});
    if(d!==$('dialogBody')||!$('dialog').open||$('dialogTitle').textContent!=='Group settings'||view!=='group'||nxGroupId!==id)return;
    const owner=g.owner_id===user.id;d.append(el('p','muted',g.name+' · '+g.count+' members'));
    if(owner){const name=field(d,'Group name',g.name,60);action(d,'Rename group',async()=>{await nxGroupAction(id,'rename',null,name.value);await nxRefreshGroups();$('dialog').close();drawSidebar();const updated=nxCurrentGroup()?.name||g.name;$('title').textContent=updated;const title=document.querySelector('.nx-group-top h2');if(title)title.textContent=updated;const input=$('nxGroupInput');if(input)input.placeholder='Message '+updated;});
        const list=el('select');for(const f of friends.filter(x=>x.state==='accepted'&&!rows.some(r=>r.id===otherId(x)))){const o=el('option','',friendProfile(f).username);o.value=otherId(f);list.append(o);}d.append(el('label','','Invite a friend'),list);const invite=action(d,'Send invitation',async()=>{await nxGroupAction(id,'invite',list.value);await nxRefreshGroups();await nxManageGroup(id);});invite.disabled=!list.options.length;
    }
    d.append(el('h3','','Members'));
    for(const r of rows){const row=el('div','nx-group-member');row.append(el('strong','',r.username+(r.id===g.owner_id?' · Owner':r.state==='invited'?' · Invited':'')));if(r.state==='joined')nxWearIdentity(row,r.id);
        if(r.id!==user.id){if(owner){row.append(btn(r.state==='invited'?'Cancel invite':'Remove',()=>guarded(async()=>{if(!confirm('Remove '+r.username+' from this group?'))return;await nxGroupAction(id,'remove',r.id);await nxRefreshGroups();await nxManageGroup(id);},dialogError),'danger'));if(r.state==='joined')row.append(btn('Transfer ownership',()=>guarded(async()=>{if(!confirm('Transfer group ownership to '+r.username+'?'))return;await nxGroupAction(id,'transfer',r.id);await nxRefreshGroups();await nxManageGroup(id);},dialogError),'ghost'));}if(r.state==='joined')row.append(btn('Block',()=>nxConfirmBlock(r.id,r.username),'ghost'));}d.append(row);
    }
    action(d,'Leave group',async()=>{if(!confirm(owner?'Leave? Ownership passes to another active member, or the group and its messages are deleted if nobody remains.':'Leave this group? You will lose access to its messages.'))return;await nxGroupAction(id,'leave');$('dialog').close();await nxRefreshGroups();await setView('home');});
}
function nxConfirmBlock(id,name){
    const d=modal('Block '+name+'?');d.append(el('p','','This stops direct messages, friend requests, group invitations and mention alerts between you. Existing direct-message history is preserved but inaccessible while blocked. Messages in shared servers and joined groups remain visible.'));
    action(d,'Block account',async()=>{await rpc('nx_block_set',{p_target:id,p_block:true});$('dialog').close();await refresh(true);notice('Account blocked. Manage blocks in Privacy & safety.');});
}
async function nxContactSettings(){
    const d=modal('Contact privacy');
    const status=el('p','muted','Loading contact preferences…');status.setAttribute('role','status');status.setAttribute('aria-live','polite');d.append(status);
    const account=user?.id;
    const current=()=>status.isConnected&&$('dialog').open&&$('dialogTitle').textContent==='Contact privacy'&&user?.id===account;
    let cfg;
    try{cfg=await rpc('nx_privacy_get',{});}
    catch(e){if(current()){status.textContent='Could not load your contact preferences.';action(d,'Try again',nxContactSettings);}return;}
    if(!current())return;
    if(!cfg||typeof cfg.friend_requests!=='boolean'||typeof cfg.group_invites!=='boolean'){
        status.textContent='Contact preferences are unavailable. No changes have been made.';
        action(d,'Try again',nxContactSettings);return;
    }
    status.textContent='Choose who can contact you.';
    const req=check(d,'Accept new friend requests',cfg.friend_requests),groups=check(d,'Allow friends to invite me to groups',cfg.group_invites);
    action(d,'Save privacy preferences',async()=>{
        if(!current())return;
        const requests=req.checked,invites=groups.checked;
        req.disabled=groups.disabled=true;status.textContent='Saving preferences…';
        try{
            await rpc('nx_privacy_set',{p_requests:requests,p_groups:invites});
            if(current())status.textContent='Privacy preferences saved.';
        }catch(e){if(current())status.textContent='Could not save preferences. Try again.';}
        finally{req.disabled=groups.disabled=false;}
    });
    d.append(el('h3','','Blocked accounts'),el('p','muted','Shared servers and existing joined groups are unaffected. Unblocking may restore access to an existing friendship.'));
    for(const p of cfg.blocked||[]){
        const row=el('div','nx-group-member');
        const unblock=btn('Unblock',()=>guarded(async()=>{
            if(!current()||unblock.disabled)return;
            unblock.disabled=true;
            try{await rpc('nx_block_set',{p_target:p.id,p_block:false});await refresh(true);if(current())await nxContactSettings();}
            finally{unblock.disabled=false;}
        },e=>{if(current())dialogError(e); }),'ghost');
        unblock.setAttribute('aria-label','Unblock '+p.username);row.append(el('strong','',p.username),unblock);d.append(row);
    }
    if(!cfg.blocked?.length)d.append(el('p','muted','No blocked accounts.'));
}

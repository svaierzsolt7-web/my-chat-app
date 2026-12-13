// Shared interface components. Uses the existing app functions and permission checks.
'use strict';
let nxUiReturn = null;
let nxUiSettingsState = null;
let nxUiSettingsAbort = new AbortController();
function nxUiCanLeaveEditor(){const panel=$('dialogBody').querySelector('.nx-profile-studio');return panel?panel._nxCanLeave?.()!==false:true;}
function nxUiOpenSetting(title, sections, index, item) {
    if(!nxUiCanLeaveEditor())return;
    if(item.overlay)return guarded(item.run, dialogError);
    nxUiSettingsState = {title, sections, index, item};
    nxUiReturn = () => nxUiSettingsHub(title, sections, index);
    return guarded(item.run, dialogError);
}
function nxUiDetailNavigation() {
    const nav = $('nxSettingsDetailNav');
    nav.replaceChildren();
    const state = nxUiSettingsState;
    if (!state) return;
    nav.append(el('div','nx-settings-nav-caption',state.title));
    const search=el('input','nx-settings-search');search.type='search';search.placeholder='Find a setting';search.setAttribute('aria-label','Find a setting');nav.append(search);
    const entries=[];search.addEventListener('input',()=>{for(const e of entries)e.button.hidden=!nxSettingsMatches(e.section,e.item,search.value);});
    state.sections.forEach((section,i) => {
        const h=el('h3','nx-settings-nav-caption',section.name); nav.append(h);
        section.items.forEach(item => {
            const b=nxIconButton(btn(item.name,()=>nxUiOpenSetting(state.title,state.sections,i,item),'nx-settings-tab'+(item===state.item?' active':'')),item.icon,item.name);
            if(item===state.item)b.setAttribute('aria-current','page');
            if(item.danger)b.classList.add('nx-settings-danger');
            nav.append(b);entries.push({button:b,section,item});
        });
    });
}
// Reorder existing action nodes, preserving their event handlers and authorization.
function nxUiArrangeMessageMenu(d) {
    if (!$('dialog').classList.contains('nx-action-dialog')) return;
    const actions=[...d.children].filter(b=>b.matches('button.nx-dialog-action'));
    if(!actions.length)return;
    const groups=[{title:'Message',match:/^(reply|add reaction|forward|copy|edit)/i},{title:'Organize',match:/^(pin|unpin|save bookmark|remove bookmark|create thread|open thread)/i},{title:'Other actions',match:/./}];
    const used=new Set();
    for(const group of groups){
        const list=actions.filter(b=>!used.has(b)&&!b.classList.contains('nx-destructive')&&group.match.test(b.getAttribute('aria-label')||b.textContent.trim()));
        if(!list.length)continue;
        const section=el('div','nx-menu-section');section.setAttribute('role','group');section.setAttribute('aria-label',group.title);
        for(const b of list){used.add(b);section.append(b);}d.append(section);
    }
    const danger=actions.filter(b=>!used.has(b));
    if(danger.length){const section=el('div','nx-menu-section nx-menu-danger');section.setAttribute('role','group');section.setAttribute('aria-label','Moderation and removal');danger.forEach(b=>section.append(b));d.append(section);}
}

function nxSettingsMatches(section,item,query){const words=String(query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);const hay=[section.name,section.description,item.name,item.description,item.keywords||''].join(' ').toLowerCase();return words.every(word=>hay.includes(word));}
function nxUiSettingsHub(title, sections, active = null) {
    nxUiReturn=null;nxUiSettingsState=null;nxUiSettingsAbort.abort();nxUiSettingsAbort=new AbortController();
    const d=modal(title),dialog=$('dialog');dialog.classList.add('nx-settings-dialog','nx-full-settings','nx-settings-home');
    const shell=el('div','nx-settings-shell'),nav=el('nav','nx-settings-nav'),content=el('section','nx-settings-content');
    nav.setAttribute('aria-label',title+' categories');
    const lead=el('div','nx-settings-sidebar-head');lead.append(el('strong','',title),el('small','muted',title==='Server settings'?'Community management':'Your Nexus experience'));
    const search=el('input','nx-settings-search');search.type='search';search.placeholder='Search settings';search.setAttribute('aria-label','Search settings');lead.append(search);nav.append(lead);
    const buttons=[],links=el('div','nx-settings-category-list');nav.append(links);const resultStatus=el('p','nx-settings-result-status muted');resultStatus.setAttribute('role','status');resultStatus.hidden=true;lead.append(resultStatus);
    const mobile=matchMedia('(max-width:720px)');
    const all=nxIconButton(btn('All settings',()=>{search.value='';render(null);},'nx-settings-tab'),'gear','All settings');links.append(all);
    function render(index){
        active=index;
        const query=search.value.trim(),searching=!!query,stacked=mobile.matches;
        const selected=index===null?(stacked?null:0):Math.max(0,Math.min(index,sections.length-1));
        all.hidden=!stacked;all.classList.toggle('active',!searching&&stacked&&selected===null);
        if(!searching&&stacked&&selected===null)all.setAttribute('aria-current','page');else all.removeAttribute('aria-current');
        buttons.forEach((b,i)=>{b.classList.toggle('active',!searching&&i===selected);if(!searching&&i===selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
        content.replaceChildren();if(!stacked)content.append(el('h3','nx-settings-heading',searching?'Search results':sections[selected].name),el('p','muted nx-settings-description',searching?'Find a setting across all categories.':sections[selected].description));
        const visible=(searching||selected===null)?sections.map((s,i)=>({s,i,items:s.items.filter(item=>nxSettingsMatches(s,item,query))})).filter(x=>x.items.length):[{s:sections[selected],i:selected,items:sections[selected].items}];
        resultStatus.hidden=!searching;resultStatus.textContent=searching?visible.reduce((n,g)=>n+g.items.length,0)+' matching settings':'';
        if(!visible.length)content.append(el('p','nx-settings-empty','No matching settings. Try another search.'));
        for(const {s,i,items} of visible){
            const group=el('section','nx-settings-page-group');if(stacked)content.append(el('h3','nx-mobile-settings-caption',s.name));else if(searching)group.append(el('h4','nx-setting-section-title',s.name));
            for(const item of items){
                const b=btn('',()=>nxUiOpenSetting(title,sections,i,item),'nx-settings-link'+(item.danger?' nx-settings-danger':''));
                const copy=el('span','nx-settings-link-text');copy.append(el('strong','',item.name),el('small','muted',item.description));b.append(nxUiIcon(item.icon),copy,nxUiIcon('arrow'));b.setAttribute('aria-label',item.name);group.append(b);
            }content.append(group);
        }
    }
    sections.forEach((s,i)=>{const b=nxIconButton(btn(s.name,()=>{search.value='';render(i);},'nx-settings-tab'),s.icon,s.name);buttons.push(b);links.append(b);});
    search.addEventListener('input',()=>render(active));search.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';render(active);}});
    mobile.addEventListener('change',()=>{if(shell.isConnected)render(active);},{signal:nxUiSettingsAbort.signal});
    if(title==='Nexus settings')shell.classList.add('nx-clean-settings');shell.append(nav,content);d.append(shell);render(active);
}
function nxUiServerHub() {
    if (view !== 'server' || role() !== 'owner') return;
    const id = server;
    const safe = fn => () => { if (!ownsCurrentServer(id)) throw Error('Server access changed.'); return fn(); };
    nxUiSettingsHub('Server settings', [
        {name:'Server profile',icon:'gear',description:'Manage your server identity and visibility.',items:[
            {name:'Overview',icon:'gear',description:'Name, description and public or private access.',run:safe(nxUiServerOverview)},
            {name:'Export server configuration',icon:'download',description:'Download a configuration inventory without messages or member data.',run:safe(()=>nxServerConfigExport(id))},
            {name:'Appearance',icon:'image',description:'Upload or change the server icon and banner.',run:safe(()=>nxOpenServerArt(id))},
             ]},
        {name:'Invites & access',icon:'plus',description:'Manage invitation links and join settings.',items:[
            {name:'Invitations',icon:'plus',description:'Share or rotate your existing invitation code.',keywords:'invite links add friends',run:safe(openInvite)},
            {name:'Expiring invitations',icon:'invite',description:'Create and revoke links with expiration and use limits.',run:safe(()=>nxOpenLimitedInvites(id))}]},
        {name:'Access & roles',icon:'people',description:'Manage the people and permissions in this community.',items:[
            {name:'Members',icon:'people',description:'Assign roles, manage members and moderation.',run:safe(openMembers)},
            {name:'Ownership transfer',icon:'people',description:'Offer ownership to another current member.',run:safe(()=>nxOpenOwnership(id))},
            
            {name:'Roles',icon:'gear',description:'Create roles and edit their colors.',run:safe(()=>openCustomRoles(id))},
            {name:'Channels & permissions',icon:'gear',description:'Create channels or change role-based access.',run:safe(()=>nxUiChannels(id))},
            {name:'Channel permission preview',icon:'eye',description:'Estimate channel visibility and posting access for selected roles.',run:safe(()=>nxPermissionPreview(id))}]},
        {name:'Community & engagement',icon:'people',description:'Set up onboarding and conversation controls.',items:[
            {name:'Slow mode',icon:'clock',description:'Limit how frequently members send server messages.',run:safe(()=>nxOpenSlowMode(id))},
            {name:'Community automation',icon:'gear',description:'Configure welcome messages and opt-in XP.',run:safe(()=>nxOpenCommunitySettings(id))}]},
        {name:'Moderation & safety',icon:'report',description:'Review and manage moderation activity.',items:[
            {name:'Audit log',icon:'report',description:'Review recorded actions by server staff.',run:safe(()=>nxOpenServerAudit(id))},
            {name:'Automatic moderation',icon:'report',description:'Configure a server message phrase filter.',run:safe(()=>nxOpenPhraseRules(id))},
            {name:'Security actions',icon:'report',description:'Pause joins, require older accounts and limit mention spam.',run:safe(()=>nxOpenServerSafety(id))},
            {name:'Active timeouts',icon:'clock',description:'Review or remove temporary restrictions.',run:safe(()=>nxOpenTimeoutList(id))},
            {name:'Server bans',icon:'block',description:'Review and remove server bans.',run:safe(()=>openServerBans(id))}]},
        ...(id===OFFICIAL_COMMUNITY?[]:[{name:'Danger zone',icon:'trash',description:'Permanent server deletion.',items:[{name:'Delete server',icon:'trash',danger:true,description:'Permanently remove this server and its content. Only the current owner can do this.',run:safe(nxOwnDeleteDialog)}]}])
    ]);
}
function nxPreviewChannel(c,baseRole,assignedIds){
    const staff=['owner','admin'].includes(baseRole);
    const visible=!!c&&!c.archived&&(!c.nx_private||staff||(c.nx_allowed_roles||[]).some(id=>assignedIds.includes(id)));
    return {visible,post:visible&&nxCanPostFor(c,baseRole,assignedIds)};
}
function nxPermissionPreview(id){
    if(!ownsCurrentServer(id))return;
    const d=modal('Channel permission preview'),roles=el('select'),root=el('div','nx-permission-preview'),choices=el('div');
    d.append(el('p','muted','Preview configured channel role rules only. This does not change permissions, reveal another account’s messages, simulate timeouts or verify database policies.'));
    for(const [v,label] of [['member','Member'],['admin','Administrator'],['owner','Owner']]){const o=el('option','',label);o.value=v;roles.append(o);}roles.setAttribute('aria-label','Base role');d.append(roles,choices,root);
    const checks=(customRoleState.roles||[]).map(r=>[r.id,check(choices,r.name,false)]);
    const render=()=>{if(!ownsCurrentServer(id)||!root.isConnected)return;root.replaceChildren();const ids=checks.filter(x=>x[1].checked).map(x=>x[0]);for(const c of channels){const p=nxPreviewChannel(c,roles.value,ids),row=el('div','nx-unread-row');row.append(el('strong','',c.name),el('small','muted',!p.visible?'Hidden / archived':c.kind==='voice'?'Visible voice channel':p.post?'Read and post':'Read only'));root.append(row);}};
    roles.onchange=render;checks.forEach(x=>x[1].onchange=render);render();
}
function nxUiChannels(id) {
    if (!ownsCurrentServer(id)) return;
    const d = modal('Channels & permissions');
    d.append(el('p', 'muted', 'Choose a channel to edit its settings and role-based access.'));
    const tools = el('div','nx-ui-inline-tools');
    tools.append(nxIconButton(btn('Text channel',()=>openChannel(null,'text'),'primary'),'plus','Text channel'),nxIconButton(btn('Voice channel',()=>openChannel(null,'voice')),'headphones','Voice channel'));
    d.append(tools);
    for (const c of channels) {
        const row = btn('', () => { if(ownsCurrentServer(id)) openChannel(c); }, 'nx-settings-link');
        const text = el('span','nx-settings-link-text');
        text.append(el('strong','',c.name),el('small','muted',c.category+' · '+(c.nx_private?'Role restricted':c.archived?'Archived':'Server members')+(c.nx_read_only?' · Restricted posting':'')));
        row.append(nxUiIcon(c.kind==='voice'?'headphones':c.kind==='rules'?'report':'chat'),text,nxUiIcon('gear'));
        row.setAttribute('aria-label','Edit '+c.name); d.append(row);
    }
}
// Keep collapsed categories local to the browser; no database permissions are changed.
const nxUiCollapsed = new Set();
function nxUiOrganizeSidebar() {
    if (view !== 'server') return;
    const host = $('sideBody');
    const direct = [...host.children];
    const tools = direct.filter(n => n.matches('button.nav:not(.danger)'));
    if (tools.length && !tools.some(b=>b.getAttribute('aria-label')==='Server tools')) {
        const box = el('details','nx-server-tools');
        const summary = el('summary'); summary.append(nxUiIcon('gear'),el('span','','Server tools'),nxUiIcon('arrow'));
        const list = el('div','nx-server-tool-list');
        const key = 'tools:'+server;
        box.open = nxUiCollapsed.has(key);
        box.addEventListener('toggle',()=>{ if (box.open) nxUiCollapsed.add(key); else nxUiCollapsed.delete(key); });
        box.append(summary,list);tools[0].before(box);
        for(const b of tools){
            if(!b.querySelector('svg') && b.textContent.trim()==='Manage roles') nxIconButton(b,'gear','Manage roles');
            list.append(b);
        }
    }
    let group = null;
    for (const n of direct) {
        if (n.classList.contains('category')) {
            const name = n.textContent, key = 'category:'+server+':'+name;
            group = el('details','nx-channel-category');
            group.dataset.nxCategory=name;
            const summary = el('summary','nx-category-toggle');
            summary.append(nxUiIcon('arrow'),el('span','',name));
            const categoryCount=el('small','nx-category-count',String(channels.filter(c=>(c.archived?'Archived':c.category)===name).length));summary.append(categoryCount);
            if(manager()&&name!=='Archived'){
                const add=nxIconButton(btn('Add channel',()=>{},'ghost nx-category-add'),'plus','Create channel in '+name,true);
                add.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(view==='server'&&manager())openChannel(null,'text',name);});
                summary.append(add);
            }
            group.open = !nxUiCollapsed.has(key);
            const current = group;
            current.addEventListener('toggle',()=>{ if (current.open) nxUiCollapsed.delete(key); else nxUiCollapsed.add(key); });
            n.replaceWith(group); group.append(summary);
        } else if (group && (n.classList.contains('channel') || n.classList.contains('nx-roster-list'))) {
            group.append(n);
        } else if (group) group = null;
    }
}
function nxUiMobileTools() {
    const d = modal('Conversation tools');
    $('dialog').classList.add('nx-action-dialog');
    for (const [id, label, icon] of [['nxSearch','Search messages','eye'],['nxPins','Pinned messages','pin'],['nxMessagingTools','Messaging tools','more'],['refreshBtn','Refresh connection','refresh']]) {
        const original = $(id);
        if (!original || original.hidden || original.disabled) continue;
        const b = action(d,label,()=>{ $('dialog').close(); original.click(); });
        nxIconButton(b,icon,label);
    }
}
function nxUiInstall() {
    const dialog = $('dialog'), header = dialog.querySelector('.dialoghead');
    dialog.setAttribute('aria-labelledby','dialogTitle');
    const detailNav=el('nav','nx-settings-detail-nav');detailNav.id='nxSettingsDetailNav';detailNav.setAttribute('aria-label','Settings pages');detailNav.hidden=true;
    $('dialogBody').before(detailNav);
    const back = nxIconButton(btn('Back to settings',()=>{const f=nxUiReturn;if(f&&nxUiCanLeaveEditor())f();},'ghost'),'arrow','Back to settings',true);
    back.id='nxSettingsBack'; back.hidden=true;header.prepend(back);
    $('closeDialog').onclick=()=>{if(nxUiCanLeaveEditor())dialog.close();};
    dialog.addEventListener('cancel',e=>{if(!nxUiCanLeaveEditor())e.preventDefault();});
    const oldModal = modal;
    modal = function(title) {
        if(!dialog.open){nxUiReturn=null;nxUiSettingsState=null;}
        dialog.classList.remove('nx-settings-dialog','nx-full-settings','nx-settings-detail','nx-profile-dialog','nx-admin-dialog','nx-notification-dialog','nx-settings-home','nx-profile-v2-dialog','nx-store-dialog','nx-profile-studio-dialog');
        detailNav.hidden=true;detailNav.replaceChildren();
        const d = oldModal(title);
        d.classList.remove('profile-editor');
        if(nxUiReturn && nxUiSettingsState){
            dialog.classList.add('nx-full-settings','nx-settings-detail');
            detailNav.hidden=false;nxUiDetailNavigation();
        } else if(title==='Edit profile'||title==='Profile appearance'||title==='Your profile'||title==='Member profile'){
            dialog.classList.add('nx-profile-dialog');
            if(title==='Edit profile'||title==='Profile appearance')dialog.classList.add('nx-full-settings');
        } else if(title==='CEO · Platform accounts') dialog.classList.add('nx-full-settings','nx-admin-dialog');
        back.hidden = !nxUiReturn;
        d.scrollTop=0;dialog.scrollTop=0;
        return d;
    };
    dialog.addEventListener('close',()=>{if(!dialog.open){nxUiSettingsAbort.abort();nxUiReturn=null;nxUiSettingsState=null;detailNav.hidden=true;detailNav.replaceChildren();back.hidden=true;}});
    const originalAction=action;
    action=function(parent,label,fn){
        const b=originalAction(parent,label,fn);
        if(/^(save|apply|send|create|confirm|verify|submit|accept|join|upload)\b/i.test(label) && !b.classList.contains('nx-destructive'))b.classList.add('nx-ui-commit');
        return b;
    };
    const priorMenu=openMessageMenu;
    openMessageMenu=function(...args){const result=priorMenu(...args);nxUiArrangeMessageMenu($('dialogBody'));return result;};
    const priorGroupMenu=nxGroupMenu;
    nxGroupMenu=function(...args){const result=priorGroupMenu(...args);nxUiArrangeMessageMenu($('dialogBody'));return result;};

    const dmProfile=btn('',()=>{const f=friends.find(x=>x.id===dmId&&x.state==='accepted');if(view==='dm'&&f)openProfile(friendProfile(f));},'nx-dm-top-avatar ghost');dmProfile.hidden=true;$('title').before(dmProfile);
    const conversationTitle=$('title');
    const previousSidebar=drawSidebar;
    drawSidebar=function(){previousSidebar();nxUiOrganizeSidebar();
        const f=view==='dm'?friends.find(x=>x.id===dmId&&x.state==='accepted'):null;
        dmProfile.hidden=!f;document.documentElement.dataset.nxChatView=view||'';
        if(f){
            const p=friendProfile(f);
            dmProfile.replaceChildren(avatarNode(p,true));
            dmProfile.setAttribute('aria-label','Open profile of '+p.username);
            nxWearIdentity(conversationTitle,p.id);
        }else{
            dmProfile.replaceChildren();
            nxWearClear(conversationTitle);
        }
    };
    const oldOpen=openSidebar,oldClose=closeSidebar,rail=document.querySelector('.rail'),side=$('side');
    const mobile=matchMedia('(max-width:1000px)');
    const sync=()=>{
        const opened=side.classList.contains('open');
        rail.inert=mobile.matches&&!opened;side.inert=mobile.matches&&!opened;
        $('sidebarBtn').setAttribute('aria-expanded',String(!mobile.matches||opened));
        $('app').classList.toggle('nx-nav-open',mobile.matches&&opened);
    };
    openSidebar=function(){
        oldOpen();sync();
        if(mobile.matches)$('closeSide').focus({preventScroll:true});
    };
    closeSidebar=function(){
        const active=document.activeElement;
        const restore=mobile.matches&&side.classList.contains('open')&&(rail.contains(active)||side.contains(active));
        oldClose();sync();
        if(restore&&!$('dialog').open)$('sidebarBtn').focus({preventScroll:true});
    };
    $('sidebarBtn').onclick=()=>side.classList.contains('open')?closeSidebar():openSidebar();
    $('overlay').onclick=closeSidebar;$('closeSide').onclick=closeSidebar;
    $('sidebarBtn').setAttribute('aria-controls','side');
    mobile.addEventListener('change',()=>{if(!mobile.matches)closeSidebar();sync();});
    document.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&mobile.matches&&side.classList.contains('open')&&!document.querySelector('dialog[open]')){
            event.preventDefault();
            closeSidebar();
        }
    });
    const more=nxIconButton(btn('Conversation tools',nxUiMobileTools,'nx-tool'),'more','Conversation tools',true);
    more.id='nxMobileTools';$('sidebarBtn').before(more);
    sync();
    const oldCounts=paintChatCounts;
    paintChatCounts=function(){oldCounts();nxPaintFolderCounts();};
    const oldRail=drawRail;
    drawRail=function(){oldRail();nxOrganizeRail();};
    const organize=nxIconButton(btn('Organize servers',nxOrganizeServers,'ghost'),'folder','Organize servers',true);
    organize.id='nxOrganizeServers';$('createBtn').after(organize);
}

// Per-account, per-device server organization. Never changes server membership or access.
let nxDiscoverQuery='',nxDiscoverFilter='all',nxDiscoverSort='default',nxInboxUnreadOnly=false;
function nxOrganization(){
    const empty={order:[],folders:[],assign:{},closed:[]};if(!user)return empty;
    try{const x=JSON.parse(localStorage.getItem('nx-server-organization:'+user.id)||'null');if(!x)return empty;
        return {order:Array.isArray(x.order)?x.order.filter(i=>typeof i==='string'):[],folders:Array.isArray(x.folders)?x.folders.filter(f=>f&&typeof f.id==='string'&&typeof f.name==='string').slice(0,20):[],assign:x.assign&&typeof x.assign==='object'?x.assign:{},closed:Array.isArray(x.closed)?x.closed:[]};
    }catch{return empty;}
}
function nxSaveOrganization(o){if(!user)return;try{localStorage.setItem('nx-server-organization:'+user.id,JSON.stringify(o));}catch{throw Error('Device storage is unavailable.');}}
function nxOrganizeRail(){
    if(!user)return;const uid=user.id,rail=$('servers'),nodes=[...rail.children].filter(b=>b.dataset.nxServerId),o=nxOrganization();
    const rank=id=>{const n=o.order.indexOf(id);return n<0?Number.MAX_SAFE_INTEGER:n;};nodes.sort((a,b)=>rank(a.dataset.nxServerId)-rank(b.dataset.nxServerId));
    const grouped=new Map();for(const n of nodes){const f=o.folders.find(f=>f.id===o.assign[n.dataset.nxServerId]);if(!f){rail.append(n);continue;}let g=grouped.get(f.id);if(!g){g=el('details','nx-server-folder');g.dataset.nxFolderId=f.id;const title=el('summary');title.title=f.name;title.setAttribute('aria-label',f.name+' server folder');title.append(nxUiIcon('folder'),el('span','nx-folder-name',f.name));const list=el('div','nx-folder-servers');g.append(title,list);g.open=!o.closed.includes(f.id)||nodes.some(n=>o.assign[n.dataset.nxServerId]===f.id&&n.classList.contains('active'));g.addEventListener('toggle',()=>{if(user?.id!==uid||!g.isConnected)return;try{const current=nxOrganization();current.closed=current.closed.filter(id=>id!==f.id);if(!g.open)current.closed.push(f.id);nxSaveOrganization(current);}catch{}});grouped.set(f.id,g);rail.append(g);}g.lastElementChild.append(n);}
    nxPaintFolderCounts();
}
function nxPaintFolderCounts(){
    for(const g of $('servers').querySelectorAll('.nx-server-folder')){const total=[...g.querySelectorAll('[data-nx-server-id]')].reduce((n,b)=>n+(chatUnread.get('server:'+b.dataset.nxServerId)||0),0);const summary=g.firstElementChild;let badge=summary.querySelector('.nx-folder-unread');if(!total){badge?.remove();continue;}if(!badge){badge=el('small','nx-folder-unread');summary.append(badge);}badge.textContent=unreadLabel(total);badge.title=total+' unread messages';}
}

function nxOrganizeServers(){
    if(!user)return;const uid=user.id,d=modal('Organize servers'),o=nxOrganization();
    const current=servers.filter(s=>!s.suspended&&s.id!==OFFICIAL_COMMUNITY&&memberships.some(m=>m.server_id===s.id));
    const ids=new Set(current.map(s=>s.id));o.order=[...new Set([...o.order.filter(id=>ids.has(id)),...current.map(s=>s.id)])];
    const save=()=>{if(user?.id!==uid)throw Error('Account changed.');nxSaveOrganization(o);drawRail();render();};
    d.append(el('p','muted','Hold and drag a server icon above or below another to reorder it. Drop onto the middle to group them, or onto a folder to add it. You can also use these accessible controls. Community navigation stays separate.'));
    const add=el('div','nx-organize-add'),name=el('input');name.placeholder='New folder name';name.maxLength=30;name.setAttribute('aria-label','New folder name');
    add.append(name,nxIconButton(btn('Create folder',()=>guarded(()=>{const label=name.value.trim();if(!label)throw Error('Enter a folder name.');if(o.folders.length>=20)throw Error('Maximum 20 folders.');o.folders.push({id:typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name:label});name.value='';save();},dialogError),'primary'),'plus','Create folder'));d.append(add);
    const list=el('div','nx-organize-list');d.append(list);
    function render(){list.replaceChildren();for(const f of o.folders){const row=el('div','nx-organize-folder');row.append(el('strong','',f.name),nxIconButton(btn('Remove folder '+f.name,()=>guarded(()=>{o.folders=o.folders.filter(x=>x.id!==f.id);for(const id of Object.keys(o.assign))if(o.assign[id]===f.id)delete o.assign[id];o.closed=o.closed.filter(id=>id!==f.id);save();},dialogError),'ghost'),'trash','Remove folder '+f.name,true));list.append(row);}
    if(!current.length)list.append(el('p','muted','Join a server to organize it.'));
    for(const [i,id] of o.order.entries()){const s=current.find(s=>s.id===id);if(!s)continue;const row=el('div','nx-organize-row'),select=el('select');select.setAttribute('aria-label','Folder for '+s.name);for(const f of [{id:'',name:'No folder'},...o.folders]){const option=el('option','',f.name);option.value=f.id;select.append(option);}select.value=o.folders.some(f=>f.id===o.assign[id])?o.assign[id]:'';select.onchange=()=>guarded(()=>{if(select.value)o.assign[id]=select.value;else delete o.assign[id];save();},dialogError);
        const move=delta=>guarded(()=>{const j=i+delta;if(j<0||j>=o.order.length)return;[o.order[i],o.order[j]]=[o.order[j],o.order[i]];save();},dialogError);
        const up=btn('↑',()=>move(-1),'ghost'),down=btn('↓',()=>move(1),'ghost');up.setAttribute('aria-label','Move '+s.name+' up');down.setAttribute('aria-label','Move '+s.name+' down');up.disabled=i===0;down.disabled=i===o.order.length-1;
        row.append(el('strong','',s.name),select,up,down);list.append(row);}}
    render();
}

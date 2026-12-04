// Shared interface components. Uses the existing app functions and permission checks.
'use strict';
let nxUiReturn = null;
let nxUiSettingsState = null;
function nxUiOpenSetting(title, sections, index, item) {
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
    state.sections.forEach((section,i) => {
        const h=el('h3','nx-settings-nav-caption',section.name); nav.append(h);
        section.items.forEach(item => {
            const b=nxIconButton(btn(item.name,()=>nxUiOpenSetting(state.title,state.sections,i,item),'nx-settings-tab'+(item===state.item?' active':'')),item.icon,item.name);
            if(item===state.item)b.setAttribute('aria-current','page');
            if(item.danger)b.classList.add('nx-settings-danger');
            nav.append(b);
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

function nxUiSettingsHub(title, sections, active = 0) {
    nxUiReturn = null;
    nxUiSettingsState = null;
    const d = modal(title);
    $('dialog').classList.add('nx-settings-dialog','nx-full-settings');
    const shell = el('div', 'nx-settings-shell'), nav = el('nav', 'nx-settings-nav'), content = el('section', 'nx-settings-content');
    nav.setAttribute('aria-label', title + ' categories');
    const buttons = [];
    const render = index => {
        active = index;
        const s = sections[index];
        for (const [i, b] of buttons.entries()) {
            b.classList.toggle('active', i === index);
            if (i === index) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
        }
        content.replaceChildren(el('h3', 'nx-settings-heading', s.name), el('p', 'muted nx-settings-description', s.description));
        for (const item of s.items) {
            const b = btn('', () => {
                return nxUiOpenSetting(title, sections, active, item);
            }, 'nx-settings-link' + (item.danger ? ' nx-settings-danger' : ''));
            const text = el('span', 'nx-settings-link-text');
            text.append(el('strong', '', item.name), el('small', 'muted', item.description));
            b.append(nxUiIcon(item.icon), text, nxUiIcon('arrow'));
            b.setAttribute('aria-label', item.name);
            content.append(b);
        }
    };
    for (const [i,s] of sections.entries()) {
        const b = nxIconButton(btn(s.name, () => render(i), 'nx-settings-tab'), s.icon, s.name);
        buttons.push(b); nav.append(b);
    }
    shell.append(nav, content); d.append(shell); render(Math.min(active, sections.length - 1));
}
function nxUiServerHub() {
    if (view !== 'server' || role() !== 'owner') return;
    const id = server;
    const safe = fn => () => { if (!ownsCurrentServer(id)) throw Error('Server access changed.'); return fn(); };
    nxUiSettingsHub('Server settings', [
        {name:'General',icon:'gear',description:'Manage your server identity and visibility.',items:[
            {name:'Overview',icon:'gear',description:'Name, description and public or private access.',run:safe(nxUiServerOverview)},
            {name:'Appearance',icon:'image',description:'Upload or change the server icon and banner.',run:safe(()=>nxOpenServerArt(id))},
            {name:'Invitations',icon:'plus',description:'Share or rotate your existing invitation code.',run:safe(openInvite)}]},
        {name:'Access & roles',icon:'people',description:'Manage the people and permissions in this community.',items:[
            {name:'Members',icon:'people',description:'Assign roles, manage members and moderation.',run:safe(openMembers)},
            {name:'Roles',icon:'gear',description:'Create roles and edit their colors.',run:safe(()=>openCustomRoles(id))},
            {name:'Channels & permissions',icon:'gear',description:'Create channels or change role-based access.',run:safe(()=>nxUiChannels(id))}]},
        {name:'Safety',icon:'report',description:'Review and manage moderation activity.',items:[
            {name:'Audit log',icon:'report',description:'Review recorded actions by server staff.',run:safe(()=>nxOpenServerAudit(id))},
            {name:'Active timeouts',icon:'clock',description:'Review or remove temporary restrictions.',run:safe(()=>nxOpenTimeoutList(id))},
            {name:'Server bans',icon:'block',description:'Review and remove server bans.',run:safe(()=>openServerBans(id))}]}
    ]);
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
    if (tools.length) {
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
            const summary = el('summary','nx-category-toggle');
            summary.append(nxUiIcon('arrow'),el('span','',name));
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
    const back = nxIconButton(btn('Back to settings',()=>{const f=nxUiReturn;if(f)f();},'ghost'),'arrow','Back to settings',true);
    back.id='nxSettingsBack'; back.hidden=true;header.prepend(back);
    const oldModal = modal;
    modal = function(title) {
        if(!dialog.open){nxUiReturn=null;nxUiSettingsState=null;}
        dialog.classList.remove('nx-settings-dialog','nx-full-settings','nx-settings-detail','nx-profile-dialog','nx-admin-dialog');
        detailNav.hidden=true;detailNav.replaceChildren();
        const d = oldModal(title);
        d.classList.remove('profile-editor');
        if(nxUiReturn && nxUiSettingsState){
            dialog.classList.add('nx-full-settings','nx-settings-detail');
            detailNav.hidden=false;nxUiDetailNavigation();
        } else if(title==='Edit profile'||title==='Your profile'||title==='Member profile'){
            dialog.classList.add('nx-profile-dialog');
            if(title==='Edit profile')dialog.classList.add('nx-full-settings');
        } else if(title==='CEO · Platform accounts') dialog.classList.add('nx-full-settings','nx-admin-dialog');
        back.hidden = !nxUiReturn;
        d.scrollTop=0;dialog.scrollTop=0;
        return d;
    };
    dialog.addEventListener('close',()=>{if(!dialog.open){nxUiReturn=null;nxUiSettingsState=null;detailNav.hidden=true;detailNav.replaceChildren();back.hidden=true;}});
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
    const previousSidebar=drawSidebar;
    drawSidebar=function(){previousSidebar();nxUiOrganizeSidebar();};
    const oldOpen=openSidebar,oldClose=closeSidebar,rail=document.querySelector('.rail'),side=$('side');
    const mobile=matchMedia('(max-width:1000px)');
    const sync=()=>{
        const opened=side.classList.contains('open');
        rail.inert=mobile.matches&&!opened;side.inert=mobile.matches&&!opened;
        $('sidebarBtn').setAttribute('aria-expanded',String(!mobile.matches||opened));
        $('app').classList.toggle('nx-nav-open',mobile.matches&&opened);
    };
    openSidebar=function(){oldOpen();sync();};
    closeSidebar=function(){oldClose();sync();};
    $('sidebarBtn').onclick=()=>side.classList.contains('open')?closeSidebar():openSidebar();
    $('overlay').onclick=closeSidebar;$('closeSide').onclick=closeSidebar;
    $('sidebarBtn').setAttribute('aria-controls','side');
    mobile.addEventListener('change',()=>{if(!mobile.matches)closeSidebar();sync();});
    const more=nxIconButton(btn('Conversation tools',nxUiMobileTools,'nx-tool'),'more','Conversation tools',true);
    more.id='nxMobileTools';$('sidebarBtn').before(more);
    sync();
}

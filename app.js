const NX_VERIFY_REDIRECT = 'https://svaierzsolt7-web.github.io/my-chat-app/verify.html';
const SUPABASE_URL = 'https://ihtitouawwcobnsmhcso.supabase.co';
const KEY = 'sb_publishable_hvDH3_s-ccg6xcnPFtAqfA_s2lL1nm0';
const OFFICIAL_COMMUNITY = '65ec3d28-223c-48fe-a754-62cae0198b3d';
const PLATFORM_OWNER = '37181b5b-9893-4fa1-b358-781e10359bda';
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls)
        n.className = cls;
    if (txt !== undefined)
        n.textContent = txt;
    return n;
};
const btn = (txt, fn, cls = '') => {
    const b = el('button', cls, txt);
    b.type = 'button';
    b.onclick = fn;
    const fixed = { '+  Create channel': ['plus', 'Create channel'], '+  Create server': ['plus', 'Create server'], '↗  Invite members': ['invite', 'Invite members'], '↗  Join with invite': ['invite', 'Join with invite'], '⌕  Discover communities': ['compass', 'Discover communities'], '◎  Friends': ['people', 'Friends'], '♢  Platform moderation': ['shield', 'Platform moderation'], '⚙': ['gear', 'Edit', 'Edit channel'], '+': ['plus', 'Add friend'], '+ Add friend': ['plus', 'Add friend'], 'Leave server': ['leave', 'Leave server'], '⋯': ['more', 'More', 'Friend options'], '×': ['close', 'Remove', 'Decline or cancel request'] };
    if (cls === 'profile-link' || cls === 'friend-name')
        return b;
    if (Object.prototype.hasOwnProperty.call(fixed, txt))
        navDecor(b, ...fixed[txt]);
    else if (txt.startsWith('◎  Members · '))
        navDecor(b, 'people', txt.slice(3));
    else if (txt.startsWith('# '))
        navDecor(b, 'hash', txt.slice(2), 'Open channel ' + txt.slice(2));
    return b;
};
const NX_ICONS = { "chat": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z\"/><path d=\"M9 11h.01M12 11h.01M15 11h.01\" stroke-width=\"3\"/></svg>", "plus": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>", "compass": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m16 8-2.5 5.5L8 16l2.5-5.5Z\"/></svg>", "invite": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 13a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-6-5.7l-1.5 1.5M14 11a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 6 5.7l1.5-1.5\"/></svg>", "shield": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z\"/><path d=\"m9 12 2 2 4-4\"/></svg>", "gear": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m10 3-.7 2.4-2 .9-2.3-1-2 3.5 1.7 1.8v2.8L3 15.2l2 3.5 2.3-1 2 .9.7 2.4h4l.7-2.4 2-.9 2.3 1 2-3.5-1.7-1.8v-2.8L21 8.8l-2-3.5-2.3 1-2-.9L14 3Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>", "refresh": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 11a8 8 0 1 0-2 6M20 4v7h-7\"/></svg>", "panel": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M15 4v16M18 8h.01M18 12h.01M18 16h.01\"/></svg>", "close": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg>", "presence": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"3\" fill=\"currentColor\"/></svg>", "people": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2\"/></svg>", "hash": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m10 3-4 18m12-18-4 18M4 9h16M3 15h16\"/></svg>", "more": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/></svg>", "leave": "<svg class=\"nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 4H4v16h6M10 12h11m-4-4 4 4-4 4\"/></svg>" };
NX_ICONS.voice = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>';
NX_ICONS.rules = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/></svg>';
function navDecor(b, k, label, full = label) {
    b.replaceChildren();
    const t = document.createElement("template");
    t.innerHTML = NX_ICONS[k];
    b.append(t.content.cloneNode(true), el("span", "nav-label", label));
    b.classList.add("labeled-action");
    b.title = full;
    b.setAttribute("aria-label", full);
    return b;
}
let db, user, me, servers = [], memberships = [], channels = [], people = [], view = 'home', server = null, channel = null, realtime = null, reportSub = null, poll = null, epoch = 0, loadSeq = 0, mode = 'login', busy = false, refreshJob = null, pendingImageData = '', pendingImageName = '', uploadVersion = 0, uploadProcessing = false, reportRequest = 0;
let replyDraft = null;
let customRoleState = { server: null, roles: [], assignments: [], error: '' };
function resetCustomRoles() {
    customRoleState = { server: null, roles: [], assignments: [], error: '' };
}
function customRolesFor(uid) {
    if (view !== 'server' || !server || customRoleState.server !== server) return [];
    const ids = new Set(customRoleState.assignments.filter(a => a.user_id === uid).map(a => a.role_id));
    return customRoleState.roles.filter(r => ids.has(r.id));
}
function roleChip(r) {
    const chip = el('span', 'nx-role-chip'), dot = el('span', 'nx-role-dot');
    dot.style.backgroundColor = /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : '#808080';
    chip.append(dot, el('span', '', r.name));
    chip.title = 'Server role: ' + r.name;
    return chip;
}
function roleChips(rows) {
    const box = el('div', 'nx-role-chips');
    for (const r of rows) box.append(roleChip(r));
    return box;
}
async function getCustomRoles(id) {
    try {
        const data = await rpc('nx_custom_roles_get', { p_server: id });
        if (!data || !Array.isArray(data.roles) || !Array.isArray(data.assignments)) throw Error('Role data unavailable');
        return { server: id, roles: data.roles, assignments: data.assignments, error: '' };
    } catch (e) {
        return { server: id, roles: [], assignments: [], error: e.message || String(e) };
    }
}

const isPlatform = () => user?.id === PLATFORM_OWNER;
const role = () => memberships.find(m => m.server_id === server)?.role;
const manager = () => ['owner', 'admin'].includes(role());
const selectedServer = () => servers.find(s => s.id === server);
const selectedChannel = () => channels.find(c => c.id === channel);
function notice(e) {
    $('notice').textContent = e?.message || String(e || '');
    $('notice').hidden = !e;
}
function dialogError(e) {
    $('dialogError').textContent = e?.message || String(e || '');
}
function authError(e) {
    $('authError').textContent = e?.message || String(e || '');
}
async function unwrap(q) {
    const r = await q;
    if (r.error)
        throw Error(r.error.message);
    return r.data;
}
async function rpc(name, args) {
    return unwrap(db.rpc(name, args));
}
async function guarded(fn, target = notice) {
    try {
        target('');
        await fn();
    }
    catch (e) {
        target(e);
    }
}
async function timedFetch(input, init = {}) {
    const controller = new AbortController(), signal = init.signal || input?.signal, abort = () => controller.abort();
    if (signal?.aborted)
        abort();
    else
        signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15000);
    try {
        return await fetch(input, { ...init, signal: controller.signal });
    }
    finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
    }
}

// Login and registration
function setMode(m) {
    mode = m;
    $('usernameField').hidden = m !== 'register';
    $('username').required = m === 'register';
    $('password').minLength = m === 'register' ? 8 : 1;
    $('password').autocomplete = m === 'register' ? 'new-password' : 'current-password';
    $('authSubmit').textContent = m === 'register' ? 'Create account' : 'Log in';
    $('loginTab').classList.toggle('primary', m === 'login');
    $('registerTab').classList.toggle('primary', m === 'register');
    authError('');
}
let verificationEmail = '', verificationBusy = false, lastResend = 0;
function showVerification(email, alreadySent) {
    verificationEmail = email;
    lastResend = alreadySent ? Date.now() : 0;
    $('password').value = '';
    $('authEntry').hidden = true;
    $('verifyWaiting').hidden = false;
    $('verifyAddress').textContent = email;
    $('verifyInstructions').textContent = alreadySent ? 'Open the verification link in your inbox to finish setting up your account.' : 'Request a fresh verification link for this email address.';
    $('verifyStatus').textContent = '';
    authError('');
    $('verifyHeading').focus();
}
$('verifyHelp').onclick = () => {
    const input = $('email');
    if (!input.value.trim() || !input.checkValidity()) {
        input.reportValidity();
        input.focus();
        return;
    }
    showVerification(input.value.trim(), false);
};
$('verifyBack').onclick = () => {
    $('verifyWaiting').hidden = true;
    $('authEntry').hidden = false;
    $('email').value = verificationEmail;
    setMode('login');
    $('password').focus();
};
$('verifyResend').onclick = async () => {
    if (verificationBusy)
        return;
    const status = $('verifyStatus'), email = verificationEmail;
    if (Date.now() - lastResend < 60000) {
        status.textContent = 'Please allow at least 60 seconds between email requests.';
        return;
    }
    verificationBusy = true;
    $('verifyResend').disabled = true;
    status.textContent = 'Requesting email…';
    try {
        await unwrap(db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: NX_VERIFY_REDIRECT } }));
        lastResend = Date.now();
        if (verificationEmail === email)
            status.textContent = 'If this account still needs verification, a new email has been requested. Check your inbox and spam folder.';
    }
    catch (e) {
        if (verificationEmail === email)
            status.textContent = e.message || 'Could not request an email. Try again.';
    }
    finally {
        verificationBusy = false;
        $('verifyResend').disabled = false;
    }
};
$('loginTab').onclick = () => setMode('login');
$('registerTab').onclick = () => setMode('register');
$('authForm').onsubmit = async (e) => {
    e.preventDefault();
    if (busy)
        return;
    busy = true;
    for (const id of ['authSubmit', 'loginTab', 'registerTab'])
        $(id).disabled = true;
    authError('');
    try {
        const email = $('email').value.trim(), password = $('password').value;
        let data;
        if (mode === 'register') {
            data = await unwrap(db.auth.signUp({ email, password, options: { emailRedirectTo: NX_VERIFY_REDIRECT, data: { username: $('username').value.trim() } } }));
            if (!data.session) {
                showVerification(email, true);
                return;
            }
        }
        else
            data = await unwrap(db.auth.signInWithPassword({ email, password }));
        $('password').value = '';
        await start(data.session);
    }
    catch (e) {
        authError(e);
    }
    finally {
        busy = false;
        for (const id of ['authSubmit', 'loginTab', 'registerTab'])
            $(id).disabled = false;
    }
};
function closeSidebar() {
    $('side').classList.remove('open');
    $('overlay').classList.remove('open');
}
function openSidebar() {
    $('side').classList.add('open');
    $('overlay').classList.add('open');
}
$('sidebarBtn').onclick = openSidebar;
$('overlay').onclick = closeSidebar;
$('closeSide').onclick = closeSidebar;
// Conversation activity: the server owns reactions, pins and read markers.
const chatEmojis = ['👍','❤️','😂','🔥','🎉','😮','😢','👀','✅','💯'];
let chatUnread = new Map(), chatActivity = null, chatRead = null, chatMarkBusy = false;
let chatTypingKey = '', chatTypingAt = 0, chatTypingTimer = null;
const chatKey = (dm,id) => (dm ? 'dm:' : 'ch:') + id;
function currentChat() {
    if (view === 'dm' && dmId) return {dm:true,id:dmId};
    if (view === 'server' && channel && selectedChannel()?.kind !== 'voice') return {dm:false,id:channel};
    return null;
}
function chatMatches(dm,id) { const c=currentChat(); return !!user && !!c && c.dm===dm && c.id===id; }
function chatArgs(dm,id) { return {p_dm:dm,p_scope:id}; }
function unreadLabel(n) { return n>99?'99+':String(n); }
function chatCounter(node,key) {
    node.dataset.nxUnread=key;
    const n=chatUnread.get(key)||0;
    if (n) { const tag=el('span','nx-unread-count',unreadLabel(n));tag.title=n+' unread messages';node.append(tag); }
}
function paintChatCounts() {
    for (const node of document.querySelectorAll('[data-nx-unread]')) {
        node.querySelector(':scope > .nx-unread-count')?.remove();
        chatCounter(node,node.dataset.nxUnread);
    }
}
async function refreshChatCounts(token) {
    try {
        const rows=await rpc('nx_chat_unread',{});
        if (token!==epoch || !Array.isArray(rows)) return;
        const next=new Map();
        for (const r of rows) {
            const n=Number(r.count)||0;
            next.set(chatKey(r.dm,r.scope),n);
            const key=r.dm?'home':'server:'+r.server_id;
            next.set(key,(next.get(key)||0)+n);
        }
        chatUnread=next;
        paintChatCounts();
    } catch (_) { /* Older schema: leave the rest of chat available. */ }
}
function resetChatActivity() {
    clearMentionDraft();
    clearTimeout(chatTypingTimer);chatTypingTimer=null;chatTypingKey='';chatTypingAt=0;
    chatActivity=null;chatRead=null;
    $('nxTyping').textContent=''; $('nxTyping').hidden=true;
    $('nxPins').hidden=true;
}
async function readChatActivity(dm,id,rows) {
    try { return await rpc('nx_chat_state',{...chatArgs(dm,id),p_ids:rows.map(r=>r.id)}); }
    catch (_) { return null; }
}
function showChatActivity(dm,id,data,latest) {
    if (!chatMatches(dm,id)) return;
    chatActivity={dm,id,data};
    $('nxPins').hidden=false;
    const names=data?.typing||[];
    const t=$('nxTyping');
    t.textContent=!data?'Message extras unavailable — check the V10.9 SQL update.':names.length?names.slice(0,2).join(' and ')+(names.length>2?' and others':'')+(names.length===1?' is typing…':' are typing…'):'';
    t.hidden=!t.textContent;
    $('nxPins').disabled=!data;
    if (latest) { if (!chatRead || chatRead.dm!==dm || chatRead.id!==id || chatRead.message!==latest.id) chatRead={dm,id,message:latest.id,done:false}; }
    else chatRead=null;
    markChatRead();
}
async function markChatRead() {
    const r=chatRead,h=$('history');
    if (!r || r.done || chatMarkBusy || !chatMatches(r.dm,r.id) || !chatActivity?.data || document.visibilityState!=='visible' || $('dialog').open || h.scrollHeight-h.scrollTop-h.clientHeight>100) return;
    const token=epoch; chatMarkBusy=true;
    try {
        await rpc('nx_chat_read',{...chatArgs(r.dm,r.id),p_message:r.message});
        if (token===epoch && chatRead===r) { r.done=true; await refreshChatCounts(token); }
    } catch (_) {} finally {chatMarkBusy=false;}
}
function sendChatTyping() {
    const c=currentChat(); if (!c || $('message').disabled || !user || !chatActivity?.data) return;
    const key=chatKey(c.dm,c.id), now=Date.now(), token=epoch;
    clearTimeout(chatTypingTimer);
    if (!$('message').value.trim()) { if (chatTypingKey===key) rpc('nx_chat_typing',{...chatArgs(c.dm,c.id),p_active:false}).catch(()=>{});chatTypingKey='';chatTypingAt=0;return; }
    if (chatTypingKey!==key || now-chatTypingAt>=3000) {
        chatTypingKey=key;chatTypingAt=now;
        rpc('nx_chat_typing',{...chatArgs(c.dm,c.id),p_active:true}).catch(()=>{});
    }
    chatTypingTimer=setTimeout(()=>{if(token===epoch && chatMatches(c.dm,c.id) && chatTypingKey===key){rpc('nx_chat_typing',{...chatArgs(c.dm,c.id),p_active:false}).catch(()=>{});chatTypingKey='';chatTypingAt=0;}},5000);
}
function reactionRows(data,r) { return (data?.reactions||[]).filter(x=>x.message_id===r.id); }
async function setChatReaction(dm,id,r,emoji,add) {
    if (!chatMatches(dm,id)) throw Error('Open the conversation again.');
    await rpc('nx_react',{...chatArgs(dm,id),p_message:r.id,p_emoji:emoji,p_add:add});
    if (chatMatches(dm,id)) await (dm?loadDM(false):loadMessages(false));
}
function appendChatExtras(body,r,dm,id,data) {
    if (!data) return;
    if (data.pins?.includes(r.id)) body.prepend(el('div','nx-pinned-label','◆ Pinned message'));
    const reactions=reactionRows(data,r);
    if (!reactions.length) return;
    const bar=el('div','nx-reactions');
    for (const x of reactions) {
        const b=btn(x.emoji+' '+x.count,()=>guarded(async()=>{b.disabled=true;try{await setChatReaction(dm,id,r,x.emoji,!x.mine);}finally{b.disabled=false;}}),'nx-reaction'+(x.mine?' mine':''));
        b.setAttribute('aria-label',`${x.mine?'Remove':'Add'} reaction ${x.emoji}, ${x.count} reactions`);b.setAttribute('aria-pressed',String(x.mine));bar.append(b);
    }
    const more=btn('+',()=>openReactionPicker(r,dm,id),'nx-reaction');more.setAttribute('aria-label','Add reaction');bar.append(more);body.append(bar);
}
function openReactionPicker(r,dm,id) {
    const d=modal('React to message'),grid=el('div','nx-reaction-picker');
    d.append(el('p','muted','Choose a reaction. Tap it again to remove yours.'),grid);
    const reactions=reactionRows(chatActivity?.data,r);
    for(const emoji of chatEmojis) {
        const mine=reactions.some(x=>x.emoji===emoji&&x.mine);
        const b=btn(emoji,async()=>{b.disabled=true;await guarded(async()=>{await setChatReaction(dm,id,r,emoji,!mine);$('dialog').close();},dialogError);b.disabled=false;},'nx-reaction'+(mine?' mine':''));
        b.setAttribute('aria-label',(mine?'Remove reaction ':'React ')+emoji);grid.append(b);
    }
}
function canManagePins(dm) { return dm || (manager()&&!selectedChannel()?.archived); }
async function setChatPin(dm,id,r,add) {
    if (!chatMatches(dm,id)) throw Error('Open the conversation again.');
    await rpc('nx_pin',{...chatArgs(dm,id),p_message:r.id,p_add:add});
    if (chatMatches(dm,id)) await (dm?loadDM(false):loadMessages(false));
}
async function openChatPins() {
    const c=currentChat(); if(!c)return;
    const token=epoch,d=modal('Pinned messages'),list=el('div','nx-pins-list');d.append(list);list.append(el('p','muted','Loading…'));
    try {
        const rows=await rpc('nx_chat_pins',chatArgs(c.dm,c.id));
        if(token!==epoch||!list.isConnected||!chatMatches(c.dm,c.id))return;
        list.replaceChildren();
        if(!rows?.length)list.append(el('p','muted','No pinned messages yet.'));
        for(const r of rows||[]) {
            const card=el('div','nx-pin-card');card.append(el('strong','',r.author),messageTimestamp(r),richMessage(r.body==='[image]'?'Image attachment':r.body,c.dm));
            const jump=btn('Jump to message',()=>{const target=$('nx-message-'+r.id);if(!target){dialogError('This message is older than the loaded history. Its pinned text is shown here.');return;}$('dialog').close();target.scrollIntoView({block:'center'});target.classList.add('nx-reply-highlight');setTimeout(()=>target.classList.remove('nx-reply-highlight'),2000);},'ghost');card.append(jump);
            if(canManagePins(c.dm))card.append(btn('Unpin',()=>guarded(async()=>{await setChatPin(c.dm,c.id,r,false);await openChatPins();},dialogError),'ghost'));
            list.append(card);
        }
    }catch(e){if(list.isConnected)dialogError(e);}
}
$('nxPins').onclick=()=>guarded(openChatPins);
$('message').addEventListener('input',sendChatTyping);
$('history').addEventListener('scroll',markChatRead,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')markChatRead();});
$('dialog').addEventListener('close',markChatRead);

// Mentions and notification inbox. The database validates and delivers notifications.
const mentionToken = /<@(everyone|&?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})>/gi;
let mentionDraft = new Map(), mentionUnread = 0;
function mentionOptions() {
    const c=currentChat(); if(!c) return [];
    const profiles=c.dm ? [friendProfile(friends.find(f=>f.id===c.id)||{})] : people.map(p=>p.profiles).filter(Boolean);
    const options=profiles.filter(p=>p.id&&p.id!==user?.id).map(p=>({label:'@'+p.username,token:'<@'+p.id+'>'}));
    if(!c.dm&&manager()) {
        options.unshift({label:'@everyone',token:'<@everyone>'});
        for(const r of customRoleState.roles) options.push({label:'@'+r.name+' (role)',token:'<@&'+r.id+'>'});
    }
    return options;
}
function encodeMentionDraft(value) {
    // Replace only aliases explicitly selected in this conversation. Longest first.
    const aliases=[...mentionDraft.keys()].sort((a,b)=>b.length-a.length);
    if(!aliases.length) return value;
    const pattern=aliases.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
    return value.replace(new RegExp(pattern,'g'),s=>mentionDraft.get(s));
}
function clearMentionDraft() { mentionDraft.clear(); }
function openMentionPicker() {
    const c=currentChat(); if(!c||$('message').disabled)return;
    const d=modal('Mention someone'), search=field(d,'Find a member or role','',80), list=el('div','nx-mention-list');
    d.append(el('p','muted','Choose a mention to insert. Role and everyone mentions notify members only when sent.'),list);
    function render(){
        list.replaceChildren(); const q=search.value.toLowerCase();
        const options=mentionOptions().filter(x=>x.label.toLowerCase().includes(q)).slice(0,80);
        if(!options.length)list.append(el('p','muted','No matching members or roles.'));
        for(const option of options)list.append(btn(option.label,()=>{
            if(!chatMatches(c.dm,c.id)||$('message').disabled)return;
            let alias='@['+option.label.slice(1)+']', n=2;
            while(mentionDraft.has(alias)&&mentionDraft.get(alias)!==option.token)alias='@['+option.label.slice(1)+' '+n+++']';
            const input=$('message'), start=input.selectionStart??input.value.length, end=input.selectionEnd??start;
            const added=alias+' '; const text=input.value.slice(0,start)+added+input.value.slice(end);
            if(text.length>2000){dialogError('Message is too long.');return;}
            mentionDraft.set(alias,option.token);input.value=text;$('dialog').close();input.focus();input.setSelectionRange(start+added.length,start+added.length);sendChatTyping();
        },'ghost nx-mention-choice'));
    }
    search.addEventListener('input',render);render();
}
function mentionLabel(token,dm) {
    if(token==='everyone')return '@everyone';
    if(token.startsWith('&'))return '@'+(!dm?customRoleState.roles.find(r=>r.id===token.slice(1))?.name||'role':'role');
    const p=token===user?.id?me:dm?friendProfiles.get(token):people.find(x=>x.user_id===token)?.profiles;
    return '@'+(p?.username||'member');
}
function readableMessage(text,dm) {
    return String(text||'').replace(mentionToken,(_all,token)=>mentionLabel(token.toLowerCase(),dm));
}
function richMessage(text,dm,cls='') {
    const node=el('div',cls+' nx-rich-text');
    const pattern=/<@(everyone|&?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})>|https?:\/\/[^\s<>"']+/gi;
    let pos=0;
    for(const match of text.matchAll(pattern)) {
        node.append(document.createTextNode(text.slice(pos,match.index)));
        if(match[1]) {
            const token=match[1].toLowerCase(), label=mentionLabel(token,dm);
            const chip=el('span','nx-mention-chip',label);node.append(chip);
        } else {
            const raw=match[0], cleaned=raw.replace(/[.,!?;:)\]}]+$/,'');
            try { const url=new URL(cleaned); if(!['http:','https:'].includes(url.protocol))throw Error('Invalid URL');
                const link=el('a','nx-message-link',cleaned);link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';node.append(link,document.createTextNode(raw.slice(cleaned.length)));
            } catch(_) {node.append(document.createTextNode(raw));}
        }
        pos=match.index+match[0].length;
    }
    node.append(document.createTextNode(text.slice(pos)));return node;
}
function paintMentionCount(n) {
    mentionUnread=Math.max(0,Number(n)||0);const badge=$('nxMentionCount');badge.textContent=unreadLabel(mentionUnread);badge.hidden=!mentionUnread;
    $('nxInbox').setAttribute('aria-label',mentionUnread?`Mentions inbox, ${mentionUnread} unread`:'Mentions inbox');
}
async function refreshMentionCount(token=epoch) {
    try {const data=await rpc('nx_mentions_inbox',{p_limit:0});if(token===epoch&&user){const count=Math.max(0,Number(data?.unread)||0);if(nxLastMentionCount!==null&&count>nxLastMentionCount&&!document.hidden)nxMentionToast(count-nxLastMentionCount);nxLastMentionCount=count;paintMentionCount(count);}}
    catch(_) {if(token===epoch)paintMentionCount(0);}
}
async function openMentionInbox() {
    const token=epoch,d=modal('Mentions inbox'),list=el('div','nx-inbox-list');
    d.append(el('p','muted','Mentions from your accessible conversations. Latest 50 notifications.'),list);list.append(el('p','muted','Loading…'));
    try {
        const data=await rpc('nx_mentions_inbox',{p_limit:50});
        if(token!==epoch||!list.isConnected)return;
        paintMentionCount(data.unread);list.replaceChildren();
        if(data.unread)list.append(btn('Mark all as read',()=>guarded(async()=>{await rpc('nx_mentions_read',{p_id:null});await openMentionInbox();},dialogError),'ghost'));
        if(!data.items?.length)list.append(el('p','muted','No mentions yet.'));
        for(const item of data.items||[]) {
            const card=el('div','nx-inbox-item'+(item.read_at?'':' unread'));
            card.append(el('strong','',item.author+' mentioned you'),el('small','muted',item.location+' · '+new Date(item.created_at).toLocaleString()));
            const actions=el('div','nx-inbox-actions');
            actions.append(btn('Open message',()=>guarded(async()=>{
                if(token!==epoch)return;
                $('dialog').close();
                if(item.dm)await openDM(item.scope);else {if(server!==item.server_id||view!=='server')await openServer(item.server_id);if(view==='server'&&server===item.server_id&&channels.some(c=>c.id===item.scope))await activateChannel(item.scope);}
                if(!chatMatches(item.dm,item.scope)){notice('Conversation no longer available.');return;}
                await rpc('nx_mentions_read',{p_id:item.id});await refreshMentionCount(token);
                const target=$('nx-message-'+item.message_id);if(target){target.scrollIntoView({block:'center'});target.classList.add('nx-reply-highlight');setTimeout(()=>target.classList.remove('nx-reply-highlight'),1800);}else notice('This mention is older than the loaded message history.');
            }),'ghost'));
            if(!item.read_at)actions.append(btn('Mark read',()=>guarded(async()=>{await rpc('nx_mentions_read',{p_id:item.id});await openMentionInbox();},dialogError),'ghost'));
            card.append(actions);list.append(card);
        }
    } catch(e){if(list.isConnected)dialogError(e);}
}
async function openForwardText(row,dm,scope) {
    const token=epoch,d=modal('Forward message'),dest=el('select'),choices=el('select'),details=el('p','muted','');
    d.append(el('p','settings-note','Forward a copy of the text only. Images, original author, conversation links and notification mentions are not carried over. Only share private messages with permission.'),richMessage(row.body,dm,'nx-forward-preview'),el('label','','Destination'),dest,el('label','','Conversation'),choices,details);
    function option(parent,value,label){const o=el('option','',label);o.value=value;parent.append(o);}
    option(dest,'dm','Direct messages');for(const s of servers.filter(x=>!x.suspended&&memberships.some(m=>m.server_id===x.id)))option(dest,s.id,s.name);
    let seq=0;
    const send=action(d,'Forward text',async()=>{
        if(token!==epoch||!chatMatches(dm,scope)||!choices.value)throw Error('Choose an accessible destination.');
        if(!confirm('Send this text to '+choices.selectedOptions[0].textContent+'?'))return;
        await rpc('nx_forward_text',{p_source_dm:dm,p_source_scope:scope,p_message:row.id,p_dest_dm:dest.value==='dm',p_dest_scope:choices.value});
        if(token!==epoch)return;$('dialog').close();notice('Message forwarded.');await refresh(true);
    });
    async function load(){const n=++seq;choices.replaceChildren();send.disabled=true;details.textContent='Loading destinations…';try{
        if(dest.value==='dm'){for(const f of friends.filter(x=>x.state==='accepted'))option(choices,f.id,friendProfile(f).username);}
        else{const sid=dest.value,baseRole=memberships.find(m=>m.server_id===sid)?.role;const [rows,roles]=await Promise.all([unwrap(db.from('nx_channels').select('id,name,kind,archived,nx_read_only,nx_post_roles').eq('server_id',sid).order('position')),getCustomRoles(sid)]);const assigned=roles.assignments.filter(a=>a.user_id===user.id).map(a=>a.role_id);
            if(n!==seq||token!==epoch||!choices.isConnected)return;
            for(const c of rows.filter(x=>nxCanPostFor(x,baseRole,assigned)))option(choices,c.id,'# '+c.name);}
        if(n===seq){details.textContent=choices.options.length?'':'No writable conversations.';send.disabled=!choices.value;}
    }catch(e){if(n===seq)details.textContent=e.message;}}
    dest.onchange=load;await load();
}
$('nxMention').onclick=openMentionPicker;
$('nxInbox').onclick=()=>guarded(openMentionInbox);

function stop() {
    nxStopPresence(); resetChatActivity(); chatUnread.clear(); paintMentionCount(0);
    voiceRelayCache = null;
    clearReply();
    leaveVoice();
    if (poll)
        clearInterval(poll);
    poll = null;
    if (realtime && db)
        db.removeChannel(realtime);
    realtime = null;
    stopReportFeed();
    loadSeq++;
    clearPendingUpload();
}
function clear() {
    stop();
    epoch++;
    user = null;
    me = null;
    servers = [];
    memberships = [];
    channels = [];
    people = [];
    resetCustomRoles();
    server = null;
    channel = null;
    view = 'home';
    friends = [];
    friendProfiles = new Map();
    dmId = null;
    friendTab = 'all';
    friendStamp = '';
    $('history').replaceChildren();
    $('main').replaceChildren();
    $('sideBody').replaceChildren();
    $('servers').replaceChildren();
    $('nxOfficialServer').replaceChildren();
    $('nxRailAdmin').hidden = true;
    if ($('dialog').open)
        $('dialog').close();
    closeSidebar();
}
async function showAccountBan(reason) {
    await nxBeforeLogout();
    clear();
    $('app').hidden = true;
    $('auth').hidden = false;
    setMode('login');
    try { await db.auth.signOut({ scope: 'local' }); } catch (_) {}
    authError('Your Nexus account is banned. Reason: ' + (reason || 'Platform moderation'));
}
async function start(session) {
    clear();
    if (!session?.user) {
        $('app').hidden = true;
        $('auth').hidden = false;
        return;
    }
    const token = epoch;
    user = session.user;
    try {
        const status = await rpc("nx_account_status", {});
        if (token !== epoch) return;
        if (status?.banned) { await showAccountBan(status.reason); return; }
        me = await unwrap(db.from('profiles').select(PROFILE_FIELDS).eq('id', user.id).single());
        if (token !== epoch)
            return;
        $('auth').hidden = true;
        $('app').hidden = false;
        $('meName').textContent = me.username;
        await nxHeartbeat(true);
        if (token !== epoch) return;
        updateIdentity();
        $('platformBtn').hidden = !isPlatform();
        await refresh(true);
        if (token !== epoch)
            return;
        poll = setInterval(() => { if (!document.hidden) guarded(() => refresh(false)); }, 5000);
        nxStartPresence();
    }
    catch (e) {
        if (token === epoch) {
            $('app').hidden = true;
            $('auth').hidden = false;
            authError(e);
        }
    }
}
async function refresh(force = false) {
    if (!user)
        return;
    if (refreshJob) {
        if (force) {
            await refreshJob.catch(() => {
            });
            if (user)
                return refresh(true);
        }
        return;
    }
    const token = epoch;
    const job = (async () => {
        const status = await rpc("nx_account_status", {});
        if (token !== epoch) return;
        if (status?.banned) { await showAccountBan(status.reason); return; }
        const [s, m] = await Promise.all([unwrap(db.from('nx_servers').select('*').order('created_at').order('id')), unwrap(db.from('nx_members').select('server_id,role').eq('user_id', user.id).order('server_id'))]);
        if (token !== epoch)
            return;
        const changed = JSON.stringify(s) !== JSON.stringify(servers) || JSON.stringify(m) !== JSON.stringify(memberships);
        servers = s;
        memberships = m;
        const friendsChanged = await refreshFriends(token);
        await Promise.all([refreshChatCounts(token),refreshMentionCount(token)]);
        if (token !== epoch)
            return;
        if (server && (!memberships.some(x => x.server_id === server) || !servers.some(x => x.id === server && !x.suspended))) {
            await setView('home');
            return;
        }
        drawRail();
        if (view === 'server')
            await loadServer(force);
        else {
            drawSidebar();
            if (view === 'dm') {
                if (!friends.some(f => f.id === dmId && f.state === 'accepted'))
                    await setView('home');
                else
                    await loadDM(false);
            }
            else if (view === 'platform') {
                if (!$('platformDirectory'))
                    await drawMain();
                else {
                    if (changed || force)
                        renderPlatformDirectory();
                    if (force && $('platformReports'))
                        await renderPlatformReports($('platformReports'));
                }
            }
            else if (force || changed || (friendsChanged && view === 'home'))
                await drawMain();
        }
        if (token === epoch)
            $('connection').textContent = 'Connected';
    })();
    refreshJob = job;
    try {
        await job;
    }
    finally {
        if (refreshJob === job)
            refreshJob = null;
    }
}

// Server navigation
function drawRail() {
    const rail = $('servers'), official = $('nxOfficialServer');
    rail.replaceChildren();
    official.replaceChildren();
    const joined = id => memberships.some(m => m.server_id === id);
    function serverButton(s, featured = false) {
        const active = view === 'server' && server === s.id;
        const b = btn('', () => guarded(async () => {
            if (joined(s.id)) return openServer(s.id);
            // Public official community can be opened through the existing join flow.
            if (featured && s.is_public) {
                const d = modal('Nexus Community');
                d.append(tile(s));
            }
        }), active ? 'active' : '');
        const initials = s.name.trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
        b.title = s.name;
        b.setAttribute('aria-label', s.name);
        if (active) b.setAttribute('aria-current', 'page');
        b.append(el('span', 'server-mark', initials), el('span', 'nav-label server-label', featured ? 'Official' : s.name));
        b.classList.add('server-nav');
        if (featured) b.classList.add('nx-official-nav');
        chatCounter(b,'server:'+s.id);
        return b;
    }
    for (const s of servers.filter(x => !x.suspended && x.id !== OFFICIAL_COMMUNITY && joined(x.id))) {
        rail.append(serverButton(s));
    }
    const featured = servers.find(s => s.id === OFFICIAL_COMMUNITY && !s.suspended && (s.is_public || joined(s.id)));
    if (featured) official.append(serverButton(featured, true));
    $('nxRailAdmin').hidden = !isPlatform();
    for (const [id, active] of [['homeBtn', view === 'home' || view === 'dm'], ['discoverBtn', view === 'discover'], ['platformBtn', view === 'platform']]) {
        const b = $(id);
        if(id==='homeBtn'){b.querySelector(':scope > .nx-unread-count')?.remove();chatCounter(b,'home');}
        b.classList.toggle('active', active);
        if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
}
async function setView(v) {
    resetChatActivity();
    clearReply();
    leaveVoice();
    loadSeq++;
    dmId = null;
    view = v;
    server = null;
    channel = null;
    channels = [];
    people = [];
    resetCustomRoles();
    if (realtime) {
        db.removeChannel(realtime);
        realtime = null;
    }
    if (v !== 'platform')
        stopReportFeed();
    clearPendingUpload();
    closeSidebar();
    drawRail();
    drawSidebar();
    await drawMain();
}
async function openServer(id) {
    if (!memberships.some(m => m.server_id === id) || !servers.some(s => s.id === id && !s.suspended))
        return;
    resetChatActivity();
    leaveVoice();
    stopReportFeed();
    clearReply();
    clearPendingUpload();
    loadSeq++;
    dmId = null;
    view = 'server';
    server = id;
    channel = null;
    channels = [];
    people = [];
    resetCustomRoles();
    closeSidebar();
    drawRail();
    await loadServer(true);
}
async function loadServer(force) {
    const id = server, token = epoch;
    const [c, p, custom] = await Promise.all([unwrap(db.from('nx_channels').select('*').eq('server_id', id).order('position').order('name')), unwrap(db.from('nx_members').select('user_id,role,profiles(' + PROFILE_FIELDS + ')').eq('server_id', id)), getCustomRoles(id)]);
    if (token !== epoch || view !== 'server' || id !== server)
        return;
    await nxApplyPresence(p.map(x => x.profiles).filter(Boolean), token);
    if (token !== epoch || view !== 'server' || id !== server) return;
    const previousCanPost = canPost(selectedChannel());
    channels = c;
    customRoleState = custom;
    people = p.map(person => ({ ...person, customRoles: customRolesFor(person.user_id) }));
    const old = channel;
    if (!channels.some(x => x.id === channel))
        channel = (channels.find(x => x.name === 'general' && !x.archived) || channels.find(x => !x.archived))?.id || null;
    if (old && old !== channel) {
        leaveVoice(); clearPendingUpload(); clearReply(); clearMentionDraft(); $('message').value = '';
        if ($('dialog').open) $('dialog').close();
        notice('The previous channel is no longer available.');
    }
    drawSidebar();
    if (force || old !== channel || previousCanPost !== canPost(selectedChannel()))
        await activateChannel(channel);
    else if (selectedChannel()?.kind !== 'voice')
        await loadMessages(false);
    else if (selectedChannel()?.archived && voice)
        leaveVoice();
}
function drawSidebar() {
    const label = view === 'server' ? 'Channels' : 'Messages';
    $('sidebarBtn').querySelector('.nav-label').textContent = label;
    $('sidebarBtn').setAttribute('aria-label', 'Open ' + label.toLowerCase());
    $('sidebarBtn').title = 'Open ' + label.toLowerCase();
    const b = $('sideBody');
    b.replaceChildren();
    $('sideSettings').hidden = view !== 'server' || role() !== 'owner';
    $('meRole').textContent = presenceLabel(displayPresence(me)) + (view === 'server' ? ' · ' + (role() || 'Member') : '');
    if (view !== 'server') {
        drawFriendsSidebar(b);
        return;
    }
    $('sideTitle').textContent = selectedServer()?.name || 'Server';
    if (manager())
        b.append(btn('+  Create channel', () => openChannel(), 'nav'), btn('Create voice channel', () => openChannel(null, 'voice'), 'nav'), btn('↗  Invite members', openInvite, 'nav'));
    b.append(btn('◎  Members · ' + people.length, openMembers, 'nav'));
    if (role() === 'owner') b.append(btn('Manage roles', () => openCustomRoles(server), 'nav'));
    const groups = new Map();
    for (const c of channels) {
        const g = c.archived ? 'Archived' : c.category;
        if (!groups.has(g))
            groups.set(g, []);
        groups.get(g).push(c);
    }
    for (const [g, items] of groups) {
        b.append(el('div', 'category', g));
        for (const c of items) {
            const row = el('div', 'channel ' + (c.id === channel ? 'active' : ''));
            const cb = btn((c.kind === 'voice' ? '🔊 ' : c.kind === 'rules' ? '▤ ' : '# ') + c.name, () => guarded(() => activateChannel(c.id)));
            if (c.kind === 'voice' || c.kind === 'rules') {
                navDecor(cb, c.kind === 'voice' ? 'voice' : 'rules', c.name, (c.kind === 'voice' ? 'Voice channel: ' : 'Rules channel: ') + c.name);
                cb.classList.add(c.kind === 'voice' ? 'voice-channel-nav' : 'rules-channel-nav');
                cb.title = (c.kind === 'voice' ? 'Voice channel: ' : 'Rules channel: ') + c.name;
                cb.setAttribute('aria-label', cb.title);
            }
            if (c.nx_private || c.nx_read_only) {
                const badge = el('span', 'nx-channel-access-mark', c.nx_private ? '🔒' : '◈');
                badge.title = c.nx_private ? 'Role-restricted channel' : 'Restricted posting';
                badge.setAttribute('aria-label', badge.title); cb.append(badge);
            }
            chatCounter(cb,chatKey(false,c.id));
            row.append(cb);
            if (manager())
                row.append(btn('⚙', () => openChannel(c)));
            b.append(row);
        }
    }
    if (role() !== 'owner')
        b.append(btn('Leave server', () => guarded(async () => {
            if (!confirm('Leave this server?'))
                return;
            await rpc('nx_member_action', { p_server: server, p_user: user.id, p_action: 'leave' });
            await setView('home');
            await refresh(true);
        }), 'nav danger'));
}
function tile(s, join = false) {
    const d = el('article', 'tile nx-community-card'), ic = el('div', 'logo', s.name.slice(0, 1).toUpperCase());
    const cover = el('div', 'nx-community-cover');
    const hue = [...s.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
    cover.style.setProperty('--cover-hue', hue);
    cover.append(ic);
    const body = el('div', 'nx-community-body');
    body.append(el('span', 'nx-community-meta', s.id === OFFICIAL_COMMUNITY ? 'Official Nexus community' : s.is_public ? 'Public server' : 'Private server'), el('h3', '', s.name), el('p', 'muted', s.description || 'A Nexus community'));
    d.append(cover, body);
    const joined = memberships.some(m => m.server_id === s.id);
    body.append(btn(joined ? 'Open server' : 'Join server', () => guarded(async () => {
        if (!joined) {
            await rpc('nx_join_server', { p_server: s.id });
            await refresh(true);
        }
        if ($('dialog').open) $('dialog').close();
        await openServer(s.id);
    }), 'primary'));
    return d;
}
async function drawMain() {
    const previousSearch = view === 'discover' ? ($('discoverSearch')?.value || '') : '';
    const m = $('main');
    $('chat').hidden = true;
    m.hidden = false;
    m.replaceChildren();
    $('title').textContent = view === 'discover' ? 'Discover communities' : view === 'platform' ? 'Platform moderation' : 'Home';
    if (view === 'home') {
        drawFriendsHome(m);
        return;
    }
    if (view === 'discover') {
        m.append(el('h1', '', 'Find your community'), el('p', 'muted', 'Explore public Nexus servers. Private servers require an invitation code.'));
        const search = el('input');
        search.id = 'discoverSearch';
        search.placeholder = 'Search public servers';
        search.value = previousSearch;
        search.setAttribute('aria-label', 'Search public servers');
        m.append(search);
        const g = el('div', 'grid');
        g.style.marginTop = '15px';
        m.append(g);
        const render = () => {
            g.replaceChildren();
            for (const s of servers.filter(x => x.is_public && !x.suspended && (x.name + ' ' + x.description).toLowerCase().includes(search.value.toLowerCase())))
                g.append(tile(s, true));
            if (!g.children.length)
                g.append(el('p', 'muted', 'No matching public servers.'));
        };
        search.oninput = render;
        render();
        return;
    }
    if (view === 'platform' && isPlatform()) {
        m.append(el('h1', '', 'Platform moderation'), el('p', 'muted', 'Manage all communities, including private servers. Joining for moderation creates a visible membership. Reports update when submitted or resolved.'));
        const head = el('div', 'platform-head');
        const chip = el('span', 'live-chip', 'Connecting report feed');
        chip.id = 'reportConnection';
        head.append(chip);
        m.append(head, btn('Manage platform accounts', () => openPlatformUsers(), 'primary'));
        const g = el('div', 'grid');
        g.id = 'platformDirectory';
        m.append(btn('Join by server ID', openPlatformJoin, 'primary'), g, el('h2', '', 'Reports · messages and users'));
        renderPlatformDirectory();
        const list = el('div');
        list.id = 'platformReports';
        m.append(list);
        bindPlatformReports();
        await renderPlatformReports(list);
        return;
    }
}
function renderPlatformDirectory() {
    const g = $('platformDirectory');
    if (!g || !isPlatform())
        return;
    g.replaceChildren();
    for (const s of servers) {
        const d = el('article', 'tile mod-server'), head = el('div', 'sectiontop');
        head.append(el('h3', '', s.name), el('span', 'mod-pill ' + (s.suspended ? 'suspended' : s.is_public ? 'public' : 'private'), s.suspended ? 'Suspended' : s.is_public ? 'Public' : 'Private'));
        d.append(head, el('p', 'muted', s.description || 'No description'));
        const id = el('input', 'server-id');
        id.value = s.id;
        id.readOnly = true;
        id.setAttribute('aria-label', 'Server ID');
        d.append(el('small', '', 'Server ID'), id);
        const actions = el('div', 'actions');
        actions.append(btn('Copy server ID', () => guarded(async () => {
            if (navigator.clipboard)
                await navigator.clipboard.writeText(s.id);
            else {
                id.select();
                if (!document.execCommand('copy'))
                    throw Error('Select and copy the server ID manually.');
            }
            notice('Server ID copied.');
        }), 'ghost'));
        if (!s.suspended) {
            const joined = memberships.some(m => m.server_id === s.id);
            actions.append(btn(joined ? 'Open server' : 'Join for moderation', () => guarded(async () => {
                if (!joined) {
                    if (!confirm('Join this server using your visible Nexus account?'))
                        return;
                    await rpc('nx_platform_join', { p_server: s.id });
                    await refresh(true);
                }
                await openServer(s.id);
            }), 'primary'));
        }
        actions.append(btn(s.suspended ? 'Restore server' : 'Suspend server', () => openServerAction(s), 'danger'));
        d.append(actions);
        g.append(d);
    }
    if (!servers.length)
        g.append(el('p', 'muted', 'No servers found.'));
}
function openPlatformJoin() {
    if (!isPlatform())
        return;
    const d = modal('Join by server ID');
    d.append(el('p', 'muted', 'Your account will appear as a member. Use this only for legitimate server moderation.'));
    const id = field(d, 'Server ID', '', 36);
    action(d, 'Join server', async () => {
        const serverId = id.value.trim();
        await rpc('nx_platform_join', { p_server: serverId });
        $('dialog').close();
        await refresh(true);
        await openServer(serverId);
    });
}
function openServerAction(s) {
    const d = modal(s.suspended ? 'Restore server' : 'Suspend server');
    d.append(el('p', 'muted', s.suspended ? 'Restores normal membership access.' : 'Blocks joins, chat and new voice connections, and hides the server from discovery. Existing messages are retained.'));
    const reason = field(d, 'Moderation reason', '', 300);
    action(d, s.suspended ? 'Restore server' : 'Suspend server', async () => {
        await rpc('nx_platform_suspend', { p_server: s.id, p_suspend: !s.suspended, p_reason: reason.value.trim() });
        $('dialog').close();
        await refresh(true);
    });
}
async function renderPlatformReports(list) {
    const token = epoch, request = ++reportRequest;
    if (!isPlatform() || !list?.isConnected)
        return;
    const [messages, users] = await Promise.all([unwrap(db.from('nx_reports').select('*').order('created_at', { ascending: false }).limit(100)), unwrap(db.from('nx_user_reports').select('*').order('created_at', { ascending: false }).limit(100))]);
    if (token !== epoch || view !== 'platform' || request !== reportRequest || !list.isConnected)
        return;
    list.replaceChildren();
    const rows = [...messages.map(r => ({ ...r, type: 'server' })), ...users.map(r => ({ ...r, type: 'user' }))].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    for (const r of rows) {
        const d = el('article', 'tile report-card'), state = el('small', r.status === 'open' ? 'status-open' : 'status-resolved', (r.status === 'open' ? 'Open' : 'Resolved') + ' · ' + new Date(r.created_at).toLocaleString());
        d.append(el('h3', '', r.type === 'server' ? (servers.find(s => s.id === r.server_id)?.name || 'Server') : (r.dm_id ? 'DM report · ' : 'User report · ') + r.target_name), el('p', 'muted', 'Reported account: ' + (r.target_id || r.author_id)), el('p', '', 'Reason: ' + r.reason));
        if (r.excerpt)
            d.append(el('p', '', r.excerpt));
        if (r.image_data) {
            const img = el('img', 'message-image');
            img.src = r.image_data;
            img.alt = 'Reported attachment';
            d.append(img);
        }
        d.append(state);
        if ((r.target_id || r.author_id) !== user.id) d.append(btn('Manage reported account', () => openPlatformUsers(r.target_id || r.author_id), 'ghost'));
        if (r.status === 'open')
            d.append(btn('Mark resolved', () => guarded(async () => {
                await rpc(r.type === 'server' ? 'nx_resolve_report' : 'nx_resolve_user_report', { p_report: r.id });
                await renderPlatformReports(list);
            }), 'primary'));
        list.append(d);
    }
    if (!rows.length)
        list.append(el('p', 'muted', 'No reports.'));
}
function stopReportFeed() {
    if (reportSub && db)
        db.removeChannel(reportSub);
    reportSub = null;
    reportRequest++;
}
function bindPlatformReports() {
    if (reportSub || view !== 'platform' || !isPlatform())
        return;
    const token = epoch, update = () => {
        if (token === epoch && view === 'platform' && isPlatform() && $('platformReports'))
            guarded(() => renderPlatformReports($('platformReports')));
    };
    reportSub = db.channel('nx-reports-' + crypto.randomUUID()).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nx_reports' }, update).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'nx_reports' }, update).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nx_user_reports' }, update).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'nx_user_reports' }, update).subscribe(status => {
        if (token !== epoch || view !== 'platform')
            return;
        const chip = $('reportConnection');
        if (chip)
            chip.textContent = status === 'SUBSCRIBED' ? 'Live report feed' : status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' ? 'Report feed disconnected — use Refresh' : 'Connecting report feed';
        if (status === 'SUBSCRIBED')
            update();
    });
}
function nxCanPostFor(c, baseRole, assignedIds) {
    const staff = ['owner', 'admin'].includes(baseRole);
    return !!c && !c.archived && c.kind !== 'voice' && (c.kind !== 'rules' || staff) &&
        (!c.nx_read_only || staff || (c.nx_post_roles || []).some(id => assignedIds.includes(id)));
}
function canPost(c) {
    return nxCanPostFor(c, role(), customRolesFor(user?.id).map(r => r.id));
}
async function activateChannel(id) {
    if (view !== 'server')
        return;
    resetChatActivity();
    if (channel !== id || selectedChannel()?.kind !== 'voice' || selectedChannel()?.archived)
        leaveVoice();
    if (channel !== id)
        clearPendingUpload();
    channel = id;
    if (replyDraft && replyDraft.scope !== id) clearReply();
    closeSidebar();
    if (realtime) {
        db.removeChannel(realtime);
        realtime = null;
    }
    drawSidebar();
    $('main').hidden = true;
    $('chat').hidden = false;
    $('history').replaceChildren();
    const c = selectedChannel(), allowed = canPost(c);
    $('title').textContent = c ? (c.kind === 'voice' ? 'Voice · ' : c.kind === 'rules' ? 'Rules · ' : '# ') + c.name : 'No channel selected';
    $('composer').hidden = !!c && c.kind === 'voice';
    $('message').disabled = !allowed;
    $('nxMention').disabled = !allowed;
    $('sendBtn').disabled = !allowed;
    $('attachBtn').disabled = !allowed;
    $('message').placeholder = allowed ? 'Message #' + c.name : c?.kind === 'rules' ? 'Only staff can post rules' : c?.nx_read_only ? 'Posting restricted to selected roles' : 'Channel unavailable';
    if (!c) {
        $('history').append(el('p', 'muted', 'No available channels.'));
        return;
    }
    if (c.kind === 'voice') {
        drawVoice();
        return;
    }
    await loadMessages(true);
    if (channel !== id || view !== 'server')
        return;
    realtime = db.channel('nx-' + id + '-' + crypto.randomUUID()).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nx_messages', filter: 'channel_id=eq.' + id }, () => guarded(() => loadMessages(false))).subscribe();
}
function messageTimestamp(r) {
    const date = new Date(r.created_at);
    const t = el('small', 'nx-message-time', date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + (r.edited_at ? ' · edited' : ''));
    t.title = date.toLocaleString() + (r.edited_at ? ' · edited' : '');
    t.setAttribute('aria-label', t.title);
    return t;
}
function appendMessageDay(history, dateValue, previousDay) {
    const date = new Date(dateValue), day = date.toDateString();
    if (day !== previousDay) {
        const line = el('div', 'nx-message-day');
        line.append(el('span', '', date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })));
        history.append(line);
    }
    return day;
}
async function loadMessages(force) {
    const id = channel, token = epoch, seq = ++loadSeq;
    if (!id || view !== 'server' || selectedChannel()?.kind === 'voice')
        return;
    const rows = await unwrap(db.from('nx_messages').select('id,user_id,body,image_data,created_at,edited_at,reply_to,forwarded').eq('channel_id', id).order('created_at', { ascending: false }).order('id',{ascending:false}).limit(100));
    if (token !== epoch || seq !== loadSeq || id !== channel || view !== 'server')
        return;
    const [quotes,activity] = await Promise.all([replyQuotes(rows,false,id),readChatActivity(false,id,rows)]);
    const latest=rows[0];
    if (token !== epoch || seq !== loadSeq || id !== channel || view !== 'server') return;
    const h = $('history'), near = h.scrollHeight - h.scrollTop - h.clientHeight < 100;
    h.replaceChildren();
    if (selectedChannel()?.kind === 'rules')
        h.append(el('div', 'rules-banner', 'Rules channel · Only server owners and administrators can post.'));
    if (selectedChannel()?.nx_private) h.append(el('div', 'rules-banner', 'Private channel · Access restricted by server roles. Server owners and administrators can view it.'));
    if (selectedChannel()?.nx_read_only) h.append(el('div', 'rules-banner', 'Restricted posting · Only staff and selected posting roles can send messages.'));
    if (!rows.length)
        h.append(el('p', 'muted', 'This is the beginning of #' + (selectedChannel()?.name || 'chat') + '. Say hello!'));
    let previousDay = null;
    for (const r of rows.reverse()) {
        previousDay = appendMessageDay(h, r.created_at, previousDay);
        const person = people.find(p => p.user_id === r.user_id), profile = person?.profiles;
        const n = profile?.username || 'Former member';
        const d = el('article', 'message'), body = el('div', 'body'), head = el('div');
        head.append(btn(n, () => profile && openProfile(profile, person.role), 'profile-link'), messageTimestamp(r));
        d.id = 'nx-message-' + r.id;
        body.append(head);
        if(r.forwarded)body.append(el('div','nx-forward-label','↪ Forwarded message'));
        appendReplyQuote(body, r, quotes, false);
        if (r.body && r.body !== '[image]')
            body.append(richMessage(r.body, false, r.image_data ? 'message-caption' : ''));
        if (r.image_data) {
            const img = el('img', 'message-image');
            img.src = r.image_data;
            img.alt = 'Uploaded image';
            img.loading = 'lazy';
            img.classList.add('attachment-open');
            img.onclick = () => {
                const d = modal('Image preview'), full = el('img', 'full-photo');
                full.src = r.image_data;
                full.alt = 'Uploaded image';
                d.append(full);
            };
            body.append(img);
        }
        const av = avatarNode(profile || { username: n });
        if (profile)
            av.onclick = () => openProfile(profile, person.role);
        appendChatExtras(body,r,false,id,activity);
        d.append(av, body, messageMenu(r, false));
        h.append(d);
    }
    if (force || near) h.scrollTop = h.scrollHeight;
    showChatActivity(false,id,activity,latest);
}
$('composer').onsubmit = e => {
    e.preventDefault();
    if (uploadProcessing) {
        notice('Image is still processing.');
        return;
    }
    if (view === 'dm') {
        sendDM();
        return;
    }
    if (!channel || !canPost(selectedChannel()) || $('sendBtn').disabled)
        return;
    const id = channel, raw = encodeMentionDraft($('message').value.trim()), image_data = pendingImageData, body = raw || (!image_data ? '' : '[image]');
    if (!body && !image_data)
        return;
    if(body.length>2000){notice('Message is too long after adding mentions (maximum 2,000 characters).');return;}
    $('sendBtn').disabled = true;
    guarded(async () => {
        try {
            await unwrap(db.from('nx_messages').insert({ channel_id: id, body, image_data, reply_to: selectedReply(false, id) }));
            if (channel === id) {
                $('message').value = '';
                clearMentionDraft();
                sendChatTyping();
                clearReply();
                clearPendingUpload();
                await loadMessages(true);
            }
        }
        finally {
            $('sendBtn').disabled = !canPost(selectedChannel());
        }
    });
};
function modal(title) {
    $('dialogTitle').textContent = title;
    $('dialogBody').replaceChildren();
    dialogError('');
    if (!$('dialog').open)
        $('dialog').showModal();
    return $('dialogBody');
}
$('closeDialog').onclick = () => $('dialog').close();
function field(parent, label, value = '', max = 60) {
    parent.append(el('label', '', label));
    const x = el('input');
    x.value = value;
    x.maxLength = max;
    parent.append(x);
    return x;
}
function check(parent, label, value) {
    const l = el('label');
    const c = el('input');
    c.type = 'checkbox';
    c.checked = value;
    c.style.width = 'auto';
    l.append(c, document.createTextNode(' ' + label));
    parent.append(l);
    return c;
}
function action(parent, label, fn) {
    const b = btn(label, async () => {
        b.disabled = true;
        await guarded(fn, dialogError);
        b.disabled = false;
    }, 'primary');
    b.style.marginTop = '14px';
    parent.append(b);
    return b;
}

// Server and channel management
function openCreate() {
    const d = modal('Create a server'), name = field(d, 'Server name'), desc = field(d, 'Description', '', 300), pub = check(d, 'Public server — anyone can find and join', true);
    d.append(el('p', 'settings-note', 'Public is selected by default. Uncheck this for an invite-only private server. The platform owner can see the server directory record, but cannot read its private conversations through the dashboard.'));
    action(d, 'Create server', async () => {
        const id = await rpc('nx_create_server', { p_name: name.value, p_description: desc.value, p_public: pub.checked });
        $('dialog').close();
        await refresh(true);
        await openServer(id);
    });
}
function openJoin() {
    const d = modal('Join a server'), code = field(d, 'Invitation code', '', 36);
    action(d, 'Join server', async () => {
        const id = await rpc('nx_join_server', { p_code: code.value.trim() });
        $('dialog').close();
        await refresh(true);
        await openServer(id);
    });
}
function openChannel(c, initialKind = 'text') {
    if (!manager())
        return;
    const id = server, d = modal(c ? 'Edit channel' : 'Create channel');
    const kind = el('select', 'channel-type-select');
    for (const [value, label] of [['text', 'Text channel — messages and images'], ['rules', 'Rules channel — staff posts only'], ['voice', 'Voice channel — live audio (beta)']]) {
        const opt = el('option', '', label);
        opt.value = value;
        kind.append(opt);
    }
    kind.value = c?.kind || initialKind;
    kind.disabled = !!c;
    d.append(el('label', '', 'Channel type'), kind);
    const name = field(d, 'Channel name', c?.name || ''), cat = field(d, 'Category', c?.category || (initialKind === 'voice' ? 'Voice channels' : 'Text channels')), pos = field(d, 'Position', String(c?.position || 0));
    pos.type = 'number';
    kind.onchange = () => {
        cat.value = kind.value === 'voice' ? 'Voice channels' : kind.value === 'rules' ? 'Information' : 'Text channels';
    };
    const arch = c ? check(d, 'Archive channel', c.archived) : null;
    if (c?.name === 'general') {
        name.readOnly = true;
        if (arch)
            arch.disabled = true;
        d.append(el('p', 'settings-note', 'Every server has a permanent general text channel.'));
    }
    let restricted, readOnly, allowedChecks = [], postChecks = [];
    const owner = role() === 'owner';
    if (owner) {
        const access = el('section', 'nx-channel-access');
        access.append(el('h3', '', 'Channel permissions'), el('p', 'muted', 'Server owners and built-in administrators can always access these channels. Other members need an assigned role. Existing history becomes visible to anyone granted access.'));
        restricted = check(access, 'Private channel — selected roles only', !!c?.nx_private);
        const accessRoles = el('div', 'nx-channel-role-list');
        const postRoles = el('div', 'nx-channel-role-list');
        access.append(accessRoles);
        readOnly = check(access, 'Restrict posting — staff and selected roles only', !!c?.nx_read_only);
        access.append(postRoles);
        for (const r of customRoleState.roles) {
            allowedChecks.push([r.id, check(accessRoles, r.name, (c?.nx_allowed_roles || []).includes(r.id))]);
            postChecks.push([r.id, check(postRoles, r.name, (c?.nx_post_roles || []).includes(r.id))]);
        }
        if (!customRoleState.roles.length) {
            accessRoles.append(el('p','muted','No custom roles. Only staff will have access.'));
            postRoles.append(el('p','muted','No custom roles. Only staff can post.'));
        }
        function updateAccess() {
            const general = name.value.trim().toLowerCase() === 'general';
            restricted.disabled = general;
            readOnly.disabled = general || kind.value !== 'text';
            if (restricted.disabled) restricted.checked = false;
            if (readOnly.disabled) readOnly.checked = false;
            accessRoles.hidden = !restricted.checked;
            postRoles.hidden = !readOnly.checked;
        }
        const oldKindChange = kind.onchange;
        kind.onchange = () => { oldKindChange(); updateAccess(); };
        name.addEventListener('input', updateAccess);
        restricted.onchange = readOnly.onchange = updateAccess;
        updateAccess(); d.append(access);
    } else if (c?.nx_private || c?.nx_read_only) {
        d.append(el('p','settings-note','Only the server owner can change access or posting permissions.'));
    }
    action(d, 'Save channel', async () => {
        if (server !== id || !manager()) throw Error('Server or permissions changed. Reopen settings.');
        const patch = { name: name.value.trim(), category: cat.value.trim(), position: Number(pos.value) || 0 };
        if (owner) {
            if (!ownsCurrentServer(id) || customRoleState.error) throw Error('Role settings unavailable. Reopen the server and check the 10.9 database migration.');
            const privateFlag = restricted.checked, postFlag = readOnly.checked;
            if (c && (!!c.nx_private !== privateFlag || !!c.nx_read_only !== postFlag || privateFlag || postFlag) && !confirm('Change channel access? Newly allowed members can see existing history.')) return;
            await rpc('nx_channel_save_access', {p_server:id,p_channel:c?.id||null,p_name:patch.name,p_category:patch.category,p_position:patch.position,p_kind:kind.value,p_archived:!!arch?.checked,p_private:privateFlag,p_read_only:postFlag,p_allowed:privateFlag?allowedChecks.filter(x=>x[1].checked).map(x=>x[0]):[],p_post:postFlag?postChecks.filter(x=>x[1].checked).map(x=>x[0]):[]});
        } else if (c) {
            await unwrap(db.from('nx_channels').update({ ...patch, archived: arch.checked }).eq('id', c.id));
        } else {
            await unwrap(db.from('nx_channels').insert({ ...patch, server_id: id, kind: kind.value }));
        }
        $('dialog').close();
        await refresh(true);
    });
}
function openServerSettings() {
    if (role() !== 'owner')
        return;
    const s = selectedServer(), d = modal('Server settings'), name = field(d, 'Server name', s.name), desc = field(d, 'Description', s.description, 300), pub = check(d, 'Public server — anyone can find and join', s.is_public);
    d.append(el('p', 'settings-note', 'Enable this to show the server in Discover. Disable it for invite-only access. Existing members keep their membership.'));
    action(d, 'Manage custom roles', () => openCustomRoles(s.id));
    action(d, 'Save settings', async () => {
        const saved = await unwrap(db.from('nx_servers').update({ name: name.value.trim(), description: desc.value.trim(), is_public: pub.checked }).eq('id', s.id).select('id,is_public').single());
        $('dialog').close();
        await refresh(true);
        notice(saved.is_public ? 'Server is public and listed in Discover.' : 'Server is private and requires an invitation.');
    });
}
function openInvite() {
    if (!manager())
        return;
    const id = server, d = modal('Invite members');
    d.append(el('p', 'muted', 'Share this code only with people you want in the server. Rotating it invalidates old invitations.'));
    const x = field(d, 'Invitation code');
    x.readOnly = true;
    guarded(async () => {
        x.value = await rpc('nx_invite', { p_server: id });
    }, dialogError);
    action(d, 'Copy code', async () => {
        await navigator.clipboard.writeText(x.value);
        dialogError('Copied');
    });
    action(d, 'Rotate code', async () => {
        x.value = await rpc('nx_invite', { p_server: id, p_rotate: true });
    });
}
function openMembers() {
    const d = modal('Server members'), id = server;
    if (role() === 'owner') {
        action(d, 'Manage custom roles', () => openCustomRoles(id));
        action(d, 'Server ban list', () => openServerBans(id));
    }
    for (const p of people) {
        const row = el('div', 'listrow'), info = el('div');
        info.append(btn(p.profiles?.username || 'Member', () => p.profiles && openProfile(p.profiles, p.role), 'ghost'), el('div', 'muted', p.role));
        if (p.customRoles?.length) info.append(roleChips(p.customRoles));
        row.append(avatarNode(p.profiles || { username: 'Member' }), info);
        if (role() === 'owner' && p.user_id === user.id) row.append(btn('Custom roles', () => openCustomRoleAssignment(id, p), 'ghost'));
        if (p.user_id !== user.id && p.role !== 'owner' && (role() === 'owner' || (role() === 'admin' && p.role === 'member')))
            row.append(btn('Manage', () => openServerMember(id, p), 'ghost'));
        d.append(row);
    }
}
function openServerMember(id, member) {
    if (server !== id || !manager()) return;
    const name = member.profiles?.username || 'Member';
    const d = modal('Manage ' + name);
    d.append(el('p', 'muted', 'Server role: ' + member.role));
    if (role() === 'owner') {
        const sel = el('select');
        for (const r of ['member', 'admin']) {
            const o = el('option', '', r); o.value = r; o.selected = member.role === r; sel.append(o);
        }
        d.append(el('label', '', 'Assign role'), sel);
        action(d, 'Save role', async () => {
            await rpc('nx_server_member_action', { p_server: id, p_user: member.user_id, p_action: sel.value });
            await refresh(true); if (server === id) openMembers();
        });
        action(d, 'Assign custom roles', () => openCustomRoleAssignment(id, member));
    }
    const reason = field(d, 'Moderation reason', '', 300);
    for (const [key, label, warning] of [['kick', 'Kick from server', 'They can rejoin later.'], ['ban', 'Ban from server', 'They cannot rejoin until the owner unbans them.']]) {
        const b = action(d, label, async () => {
            if (reason.value.trim().length < 3) throw Error('Enter a reason first.');
            if (!confirm(label + '? ' + warning)) return;
            await rpc('nx_server_member_action', { p_server: id, p_user: member.user_id, p_action: key, p_reason: reason.value.trim() });
            await refresh(true); if (server === id) openMembers();
        });
        b.classList.add('danger');
    }
    action(d, 'Back to members', openMembers);
}
function ownsCurrentServer(id) {
    return view === 'server' && server === id && role() === 'owner';
}
async function openCustomRoles(id) {
    if (!ownsCurrentServer(id)) return;
    const d = modal('Server roles'), panel = el('div', 'nx-role-panel');
    d.append(el('p', 'muted', 'Create colored roles for this server. Only its owner can create, edit, delete or assign them. Use custom roles in channel access and posting settings. The built-in admin role still controls moderation permissions.'), panel);
    action(d, 'Back to members', openMembers);
    panel.append(el('p', 'muted', 'Loading roles…'));
    const data = await getCustomRoles(id);
    if (!ownsCurrentServer(id) || !panel.isConnected) return;
    panel.replaceChildren();
    if (data.error) { panel.append(el('p', 'error', 'Roles unavailable: ' + data.error)); return; }
    panel.append(el('small', 'muted', data.roles.length + ' / 50 custom roles'));
    action(panel, 'Create role', () => openCustomRoleEditor(id, null));
    for (const r of data.roles) {
        const card = el('div', 'nx-role-card'), count = data.assignments.filter(a => a.role_id === r.id).length;
        card.append(roleChip(r), el('small', 'muted', count + ' assigned'), btn('Edit', () => openCustomRoleEditor(id, r), 'ghost'));
        panel.append(card);
    }
}
function openCustomRoleEditor(id, existing) {
    if (!ownsCurrentServer(id)) return;
    const d = modal(existing ? 'Edit role' : 'Create role');
    const name = field(d, 'Role name', existing?.name || '', 32);
    const label = el('label', '', 'Role color'), color = el('input', 'nx-role-color');
    color.type = 'color'; color.value = existing?.color || '#7462e7';
    label.append(color); d.append(label);
    action(d, 'Save custom role', async () => {
        await rpc('nx_custom_role_save', { p_server: id, p_role: existing?.id || null, p_name: name.value.trim(), p_color: color.value });
        await refresh(true); if (ownsCurrentServer(id)) await openCustomRoles(id);
    });
    if (existing) {
        const del = action(d, 'Delete role', async () => {
            if (!confirm('Delete this custom role from everyone in this server?')) return;
            await rpc('nx_custom_role_delete', { p_server: id, p_role: existing.id });
            await refresh(true); if (ownsCurrentServer(id)) await openCustomRoles(id);
        });
        del.classList.add('danger');
    }
    action(d, 'Back to roles', () => openCustomRoles(id));
}
async function openCustomRoleAssignment(id, member) {
    if (!ownsCurrentServer(id)) return;
    const d = modal('Custom roles · ' + (member.profiles?.username || 'Member'));
    const panel = el('div', 'nx-role-panel'); d.append(el('p', 'muted', 'Select all roles that apply to this member. Channel access and posting rights follow the selected roles. Moderation still uses the built-in admin role.'), panel);
    action(d, 'Back to members', openMembers);
    panel.append(el('p', 'muted', 'Loading roles…'));
    const data = await getCustomRoles(id);
    if (!ownsCurrentServer(id) || !panel.isConnected) return;
    panel.replaceChildren();
    if (data.error) { panel.append(el('p', 'error', 'Roles unavailable: ' + data.error)); return; }
    if (!data.roles.length) {
        panel.append(el('p', 'muted', 'Create your first custom role before assigning it.'));
        action(panel, 'Manage custom roles', () => openCustomRoles(id)); return;
    }
    const selected = new Set(data.assignments.filter(a => a.user_id === member.user_id).map(a => a.role_id));
    const checks = [];
    for (const r of data.roles) {
        const label = el('label', 'nx-role-option'), input = el('input');
        input.type = 'checkbox'; input.checked = selected.has(r.id); input.value = r.id;
        label.append(input, roleChip(r)); panel.append(label); checks.push(input);
    }
    action(panel, 'Save custom roles', async () => {
        await rpc('nx_custom_roles_assign', { p_server: id, p_user: member.user_id, p_roles: checks.filter(c => c.checked).map(c => c.value) });
        await refresh(true); if (ownsCurrentServer(id)) openMembers();
    });
}
async function openServerBans(id) {
    if (server !== id || role() !== 'owner') return;
    const d = modal('Server bans');
    action(d, 'Back to members', openMembers);
    const result = el('div'); d.append(result);
    try {
        const rows = await rpc('nx_server_banned_users', { p_server: id });
        if (!result.isConnected || server !== id) return;
        if (!rows.length) result.append(el('p', 'muted', 'No banned accounts.'));
        for (const row of rows) {
            const card = el('div', 'nx-mod-card');
            card.append(el('strong', '', row.username), el('p', 'muted', row.reason));
            action(card, 'Unban', async () => {
                if (!confirm('Allow ' + row.username + ' to join this server again?')) return;
                await rpc('nx_server_member_action', { p_server: id, p_user: row.id, p_action: 'unban' });
                await openServerBans(id);
            }); result.append(card);
        }
    } catch (e) { if (result.isConnected) dialogError(e); }
}
function openPlatformUsers(initial = '') {
    if (!isPlatform()) return;
    const d = modal('CEO · Platform accounts');
    d.append(el('p', 'muted', 'Ban or restore access to Nexus. This does not delete messages, accounts or server memberships.'));
    const search = field(d, 'Search username or account ID', initial, 80);
    const result = el('div'); let offset = 0, request = 0;
    const load = async () => {
        const seq = ++request;
        result.replaceChildren(el('p', 'muted', 'Loading accounts…'));
        try {
            const rows = await rpc('nx_platform_users', { p_query: search.value.trim(), p_offset: offset });
            if (!result.isConnected || seq !== request) return;
            result.replaceChildren();
            if (!rows.length) result.append(el('p', 'muted', 'No accounts found.'));
            for (const row of rows) {
                const card = el('div', 'nx-mod-card');
                card.append(el('strong', '', row.username), el('small', 'muted', row.id), el('p', 'muted', row.banned ? 'Banned: ' + row.reason : 'Active account'));
                if (row.id !== user.id) action(card, row.banned ? 'Restore account' : 'Ban from Nexus', () => openPlatformBan(row));
                else card.append(el('small', 'muted', 'CEO · Protected account'));
                action(card, 'Manage badges', () => openBadgeAwards(row));
                result.append(card);
            }
            if (offset > 0) result.append(btn('Previous', () => { offset = Math.max(0, offset - 40); load(); }));
            if (rows.length === 40) result.append(btn('Next', () => { offset += 40; load(); }));
        } catch (e) { if (result.isConnected && seq === request) { result.replaceChildren(); dialogError(e); } }
    };
    action(d, 'Search', () => { offset = 0; return load(); });
    search.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); offset = 0; load(); } };
    d.append(result); load();
}
function openPlatformBan(row) {
    if (!isPlatform() || row.id === user.id) return;
    const d = modal((row.banned ? 'Restore ' : 'Ban ') + row.username);
    d.append(el('p', 'muted', row.banned ? 'Restore access without deleting the ban audit record.' : 'This blocks Nexus access on every server, including DMs and voice. Existing history is preserved.'));
    const reason = field(d, 'Reason', '', 300);
    const b = action(d, row.banned ? 'Restore access' : 'Confirm platform ban', async () => {
        if (reason.value.trim().length < 3) throw Error('Enter a reason first.');
        if (!confirm(row.banned ? 'Restore this account?' : 'Ban this account from the entire platform?')) return;
        await rpc('nx_platform_ban', { p_user: row.id, p_ban: !row.banned, p_reason: reason.value.trim() });
        openPlatformUsers(row.id);
    });
    b.classList.add('danger');
    action(d, 'Cancel', () => openPlatformUsers(row.id));
}

// Message replies
function replyAuthor(row, dm) {
    const uid = dm ? row.sender_id : row.user_id;
    if (uid === user?.id) return me?.username || 'You';
    if (dm) return friendProfiles.get(uid)?.username || 'Member';
    return people.find(p => p.user_id === uid)?.profiles?.username || 'Former member';
}
function replySnippet(row) {
    if (!row) return 'Original message unavailable';
    return row.body === '[image]' ? 'Image attachment' : readableMessage(row.body,view==='dm').slice(0,160);
}
function beginReply(row, dm) {
    const scope = dm ? dmId : channel;
    if (!scope || (dm ? view !== 'dm' : view !== 'server' || !canPost(selectedChannel()))) return;
    replyDraft = { id: row.id, dm, scope };
    $('nxReplyText').textContent = 'Replying to ' + replyAuthor(row, dm) + ': ' + replySnippet(row);
    $('nxReplyPreview').hidden = false;
    $('message').focus();
}
function clearReply() {
    replyDraft = null;
    $('nxReplyPreview').hidden = true;
    $('nxReplyText').textContent = '';
}
$('nxCancelReply').onclick = clearReply;
function selectedReply(dm, scope) {
    return replyDraft?.dm === dm && replyDraft.scope === scope ? replyDraft.id : null;
}
async function replyQuotes(rows, dm, scope) {
    const items = new Map(rows.map(r => [r.id, r]));
    const loaded = new Set(items.keys());
    const missing = [...new Set(rows.map(r => r.reply_to).filter(id => id && !items.has(id)))];
    if (missing.length) {
        try {
            const found = await unwrap(db.from(dm ? 'nx_dm_messages' : 'nx_messages')
                .select('id,body,' + (dm ? 'sender_id' : 'user_id'))
                .eq(dm ? 'friendship_id' : 'channel_id', scope).in('id', missing));
            for (const row of found) items.set(row.id, row);
        } catch (_) { /* A deleted or inaccessible original stays unavailable. */ }
    }
    return { items, loaded };
}
function appendReplyQuote(body, row, quotes, dm) {
    if (!row.reply_to) return;
    const parent = quotes.items.get(row.reply_to);
    const label = parent ? '↳ ' + replyAuthor(parent, dm) + ': ' + replySnippet(parent) : '↳ Original message unavailable';
    if (quotes.loaded.has(row.reply_to)) {
        const b = btn(label, () => {
            const target = $('nx-message-' + row.reply_to);
            if (!target) return;
            target.scrollIntoView({ block: 'center' });
            target.classList.add('nx-reply-highlight');
            setTimeout(() => target.classList.remove('nx-reply-highlight'), 1500);
        }, 'nx-reply-quote');
        b.title = 'Jump to original message';
        body.append(b);
    } else body.append(el('div', 'nx-reply-quote', label));
}

// Message actions
function messageMenu(r, dm) {
    const b = btn('More', () => openMessageMenu(r, dm), 'ghost message-menu');
    navDecor(b, 'more', 'More', 'Message actions');
    return b;
}
function openMessageMenu(r, dm) {
    const mine = (dm ? r.sender_id : r.user_id) === user.id, d = modal('Message actions'), table = dm ? 'nx_dm_messages' : 'nx_messages';
    d.append(richMessage(r.body === '[image]' ? 'Image attachment' : r.body,dm,'muted'));
    if (dm || canPost(selectedChannel())) action(d, 'Reply', () => { $('dialog').close(); beginReply(r, dm); });
    const scope=dm?dmId:channel;
    if(r.body && r.body!=='[image]')action(d,'Forward text',()=>openForwardText(r,dm,scope));
    if(chatActivity?.data && chatMatches(dm,scope)){
        action(d,'Add reaction',()=>openReactionPicker(r,dm,scope));
        if(canManagePins(dm)){const pinned=chatActivity.data.pins?.includes(r.id);action(d,pinned?'Unpin message':'Pin message',async()=>{await setChatPin(dm,scope,r,!pinned);$('dialog').close();});}
    }
    if (r.body !== '[image]') action(d, 'Copy text', async () => { await navigator.clipboard.writeText(readableMessage(r.body,dm)); dialogError('Copied'); });
    if (mine)
        action(d, 'Edit message', () => {
            const e = modal('Edit message'), input = el('textarea');
            input.maxLength = 2000;
            input.value = r.body === '[image]' ? '' : r.body;
            e.append(input);
            action(e, 'Save edit', async () => {
                const body = input.value.trim() || (r.image_data ? '[image]' : '');
                if (!body)
                    throw Error('Enter a message.');
                const rows = await unwrap(db.from(table).update({ body }).eq('id', r.id).select('id'));
                if (!rows.length)
                    throw Error('Message no longer editable.');
                $('dialog').close();
                await (dm ? loadDM(true) : loadMessages(true));
            });
        });
    if (mine || (!dm && manager()))
        action(d, mine ? 'Delete my message' : 'Delete as moderator', async () => {
            if (!confirm('Permanently delete this message from the conversation? Reports already submitted are retained.'))
                return;
            const rows = await unwrap(db.from(table).delete().eq('id', r.id).select('id'));
            if (!rows.length)
                throw Error('Message no longer deletable.');
            $('dialog').close();
            await (dm ? loadDM(true) : loadMessages(true));
        });
    if (!mine)
        action(d, 'Report message', () => dm ? openUserReport({ id: r.sender_id, username: friendProfile(friends.find(f => f.id === dmId)).username }, r) : openReport(r));
}
function openUserReport(p, r = null) {
    const d = modal(r ? 'Report direct message' : 'Report user');
    d.append(el('p', 'muted', r ? 'The platform moderator will receive this selected message, its attachment (if any), and your reason. Other DMs remain private.' : 'Report ' + p.username + ' to platform moderation.'));
    const reason = field(d, 'Reason', '', 500);
    action(d, 'Submit report', async () => {
        await rpc('nx_report_user', { p_target: p.id, p_reason: reason.value.trim(), p_dm: r?.id || null });
        $('dialog').close();
        notice('Report submitted.');
    });
}
function openReport(r) {
    const d = modal('Report a message');
    d.append(el('p', 'muted', 'The platform moderator will receive this message and your reason.'));
    const reason = field(d, 'Reason', '', 500);
    action(d, 'Submit report', async () => {
        await rpc('nx_report', { p_message: r.id, p_reason: reason.value.trim() });
        $('dialog').close();
        notice('Report submitted.');
    });
}
const PROFILE_FIELDS = 'id,username,created_at,bio,avatar_data,avatar_style,accent,status_text,presence';
let friends = [], friendProfiles = new Map(), dmId = null, friendTab = 'all', friendStamp = '', dmSending = false;
const avatarStyles = { initial: 'Aa', planet: '🪐', bolt: '⚡', moon: '🌙', star: '⭐', cat: '🐱', game: '🎮', ghost: '👻', flower: '🌸' };

// Profiles and presence
function presenceLabel(v) {
    return ({ available: 'Available', away: 'Idle', busy: 'Do not disturb', invisible: 'Invisible', offline: 'Offline' })[v] || 'Offline';
}
function displayPresence(p) {
    if (p?.id === user?.id) { if (p.presence === 'invisible' || p.presence === 'busy' || p.presence === 'away') return p.presence; return nxIsActive() ? 'available' : 'away'; }
    return p?.effective_presence || 'offline';
}
function paintAvatar(node, p = {}, withStatus = false) {
    node.replaceChildren();
    node.style.background = p.accent || '#7469ed';
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(p.avatar_data || '')) {
        const img = el('img');
        img.src = p.avatar_data;
        img.alt = '';
        node.append(img);
    }
    else
        node.append(document.createTextNode(p.avatar_style && p.avatar_style !== 'initial' ? avatarStyles[p.avatar_style] || 'N' : (p.username || 'N').slice(0, 1).toUpperCase()));
    if (withStatus) {
        const dot = el('span', 'dot');
        dot.style.background = ({ available: '#55cfa0', away: '#f1bb5b', busy: '#ef7584', invisible: '#818b9e', offline: '#818b9e' })[displayPresence(p)];
        node.append(dot);
    }
    return node;
}
function avatarNode(p, withStatus = false) {
    return paintAvatar(el('div', 'avatar'), p, withStatus);
}
function updateIdentity() {
    if (!me)
        return;
    paintAvatar($('avatar'), me, true);
    $('meName').textContent = me.username;
    $('meRole').textContent = presenceLabel(displayPresence(me)) + (view === 'server' ? ' · ' + (role() || 'Member') : '');
}
// Platform badges: the server verifies every award; icons never grant privileges.
const badgeDesigns = {
    founder: ['#ffe5a1','#a86a21','M5 8l4 4 3-7 3 7 4-4-2 10H7z','M8 21h8'],
    launch: ['#d7c7ff','#7351c6','M12 3l2.8 5.2 5.7 1-4 4.1.9 5.7L12 16.4 6.6 19l.9-5.7-4-4.1 5.7-1z','M12 8v5m-2-2h4'],
    staff: ['#ffd0e0','#a93b73','M12 3l8 4v6c0 4-5 7-8 9-3-2-8-5-8-9V7z','m8 12 3 3 5-6'],
    developer: ['#98e8ff','#236cae','M4 5h16v14H4z','m9 9-3 3 3 3m6-6 3 3-3 3m-2-7-2 10'],
    bug_hunter: ['#baf4ad','#367b47','M8 9h8v7a4 4 0 0 1-8 0z M9 9V7a3 3 0 0 1 6 0v2','m5 7 3 3m11-3-3 3M4 13h4m8 0h4m-15 6 3-3m11 3-3-3M12 10v7'],
    early_supporter: ['#ffd5b2','#b25841','M12 20S3 14 3 8a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 6-9 12-9 12z','m8 12 3 3 5-6'],
    member: ['#bfccff','#435ba9','M12 3l8 5v8l-8 5-8-5V8z','m8 12 3 3 5-6'],
    new: ['#adf6e1','#237e68','M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z','M12 8v8m-4-4h8'],
    established: ['#b9e0ff','#386fbc','M12 3l8 4v6c0 4-5 7-8 9-3-2-8-5-8-9V7z','M12 8v8m-3-5h6'],
    regular: ['#dac4ff','#7351c6','M12 3l2.8 5.2 5.7 1-4 4.1.9 5.7L12 16.4 6.6 19l.9-5.7-4-4.1 5.7-1z','M12 8v7m-3-3h6'],
    dedicated: ['#a5f9ec','#258f91','M7 4h10l5 7-10 10L2 11z','M2 11h20M7 4l5 17 5-17'],
    anniversary: ['#ffe8a1','#b37928','M7 4h10v7a5 5 0 0 1-10 0z M7 6H3v3a5 5 0 0 0 4 5m10-8h4v3a5 5 0 0 1-4 5','M12 16v4m-5 0h10'],
    veteran: ['#ffc7ed','#9a428d','M12 2l3 4 5 1 1 5-3 4-1 5-5-2-5 2-1-5-3-4 1-5 5-1z','m8 11 3 3 5-6'],
    server_owner: ['#ffe2a1','#a77a35','M5 8l4 4 3-7 3 7 4-4-2 10H7z','M8 21h8'],
    server_admin: ['#c3d9ff','#416cbe','M12 3l8 4v6c0 4-5 7-8 9-3-2-8-5-8-9V7z','M12 8v8m-4-4h8'],
    custom_avatar: ['#b9f6d0','#388759','M4 4h16v16H4z','m5 17 5-5 3 3 2-2 4 4M15 8h.1']
};
const optionalBadges = [
    {code:'staff',title:'Platform staff',description:'Recognised member of the Nexus team.'},
    {code:'developer',title:'Developer',description:'Contributed to Nexus development.'},
    {code:'bug_hunter',title:'Bug hunter',description:'Recognised for finding or reporting bugs.'},
    {code:'early_supporter',title:'Early supporter',description:'Recognised for supporting the early community.'}
];
let badgeSequence = 0;
const badgeRequests = new Map();
function badgeArt(code) {
    const [light,dark,shape,detail] = badgeDesigns[code] || badgeDesigns.member;
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 32 32');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    const node=(name,attrs,parent=svg)=>{const e=document.createElementNS(ns,name);for(const [key,value] of Object.entries(attrs))e.setAttribute(key,value);parent.append(e);return e;};
    const id='nx-badge-gradient-'+(++badgeSequence);
    const defs=node('defs',{}), gradient=node('linearGradient',{id,x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);
    node('stop',{offset:'0%','stop-color':light},gradient);
    node('stop',{offset:'100%','stop-color':dark},gradient);
    node('path',{d:'M16 1.5 28 8.2 30 16 26 25 16 30.5 6 25 2 16 4 8.2Z',fill:dark,stroke:light,'stroke-width':'1.2'});
    node('path',{d:'M16 4 26 10 27.5 16 24 23 16 27.5 8 23 4.5 16 6 10Z',fill:'url(#'+id+')',opacity:'.94'});
    const g=node('g',{transform:'translate(5.2 5.2) scale(.9)','stroke-linecap':'round','stroke-linejoin':'round'});
    node('path',{d:shape,fill:'#17223a','fill-opacity':'.88',stroke:'#17223a','stroke-width':'1.1'},g);
    node('path',{d:detail,fill:'none',stroke:light,'stroke-width':'1.7'},g);
    return svg;
}
function badgeButton(b, showDetails) {
    const button=el('button','nx-emblem nx-emblem-'+b.code);
    button.type='button';button.title=b.title;button.setAttribute('aria-label',b.title);button.setAttribute('aria-pressed','false');
    button.append(badgeArt(b.code));
    button.onclick=()=>showDetails(b,button);
    return button;
}
// Coalesce repeated profile previews while the request is running. No persistent award cache.
function fetchBadges(id) {
    const key=String(epoch)+':'+user?.id+':'+id;
    if (badgeRequests.has(key)) return badgeRequests.get(key);
    const request=rpc('nx_badges_get',{p_user:id}).then(rows=>{
        if(!Array.isArray(rows))throw Error('Invalid badge response');return rows;
    });
    badgeRequests.set(key,request);
    request.finally(()=>{if(badgeRequests.get(key)===request)badgeRequests.delete(key);}).catch(()=>{});
    return request;
}
function badgeStrip(p, serverRole) {
    const wrap=el('div','nx-badge-panel'), strip=el('div','badge-strip nx-emblem-strip'), details=el('div','nx-badge-details');
    details.setAttribute('aria-live','polite');details.hidden=true;
    wrap.append(strip,details);
    const show=(badge,button)=>{
        const wasSelected=button.getAttribute('aria-pressed')==='true';
        for(const item of strip.children)item.setAttribute('aria-pressed','false');
        details.hidden=wasSelected;
        if(!wasSelected){button.setAttribute('aria-pressed','true');details.replaceChildren(el('strong','',badge.title),el('span','',badge.description));}
    };
    const context=[];
    if(serverRole==='owner')context.push({code:'server_owner',title:'Server owner',description:'Owns this server.'});
    if(serverRole==='admin')context.push({code:'server_admin',title:'Server administrator',description:'Has administrator permissions in this server.'});
    if(p.avatar_data)context.push({code:'custom_avatar',title:'Custom avatar',description:'Uses a personalised profile picture.'});
    const status=el('small','nx-badge-status','Loading badges…');wrap.append(status);
    const paint=rows=>{
        strip.replaceChildren();details.hidden=true;
        for(const badge of [...rows,...context]){
            const b=badgeButton(badge,show);if(['new','established','regular','dedicated','anniversary','veteran'].includes(badge.code))b.classList.add('nx-tenure');strip.append(b);
        }
    };
    paint([]);
    const load=async()=>{
        status.hidden=false;status.textContent='Loading badges…';
        const token=epoch, viewer=user?.id;
        try{const rows=await fetchBadges(p.id);if(token!==epoch||viewer!==user?.id||!wrap.isConnected)return;paint(rows);status.hidden=true;}
        catch(e){if(token!==epoch||viewer!==user?.id||!wrap.isConnected)return;status.replaceChildren(document.createTextNode('Badges unavailable. '),btn('Retry',load,'ghost'));}
    };
    load();return wrap;
}
async function openBadgeAwards(row) {
    if(!isPlatform())return;
    const d=modal('Badges · '+row.username), panel=el('div','nx-award-panel');
    d.append(el('p','muted','Recognise contributors with optional platform badges. Badges are cosmetic and never grant staff or server permissions.'),panel);
    panel.append(el('p','muted','Loading awards…'));
    try{
        const rows=await fetchBadges(row.id);if(!panel.isConnected)return;
        panel.replaceChildren();
        const selected=new Set(rows.filter(b=>b.manual).map(b=>b.code));
        const inputs=optionalBadges.map(b=>{
            const label=el('label','nx-award-row'), input=el('input');input.type='checkbox';input.checked=selected.has(b.code);
            const art=badgeArt(b.code), info=el('div');info.append(el('strong','',b.title),el('small','muted',b.description));label.append(art,info,input);panel.append(label);return [b.code,input];
        });
        const reason=field(panel,'Reason for award changes','',200);
        action(panel,'Save badges',async()=>{
            if(reason.value.trim().length<3)throw Error('Enter a reason for the badge changes.');
            await rpc('nx_badges_set',{p_user:row.id,p_codes:inputs.filter(([,input])=>input.checked).map(([code])=>code),p_reason:reason.value.trim()});
            notice('Platform badges updated.');openBadgeAwards(row);
        });
        action(panel,'Back to accounts',()=>openPlatformUsers(row.id));
    }catch(e){if(panel.isConnected){panel.replaceChildren(el('p','muted','Unable to load platform badges. Check that the V10.6 database update is installed.'));dialogError(e);action(panel,'Retry',()=>openBadgeAwards(row));}}
}
function profileCard(p, serverRole) {
    const card = el('div', 'profile-hero'), banner = el('div', 'profile-banner'), body = el('div', 'profile-content');
    banner.style.background = 'linear-gradient(125deg,' + (p.accent || '#7469ed') + ',#222638)';
    body.append(avatarNode(p, true), el('h2', '', p.username || 'Member'), badgeStrip(p, serverRole), el('p', 'muted', presenceLabel(displayPresence(p))));
    const custom = serverRole ? customRolesFor(p.id) : [];
    if (custom.length) body.append(el('p', 'muted', 'SERVER ROLES'), roleChips(custom));
    if (p.status_text && (p.id === user?.id || p.presence !== 'invisible'))
        body.append(el('p', '', p.status_text));
    body.append(el('p', 'muted', 'ABOUT ME'), el('p', '', p.bio || 'No bio yet.'));
    if (p.created_at)
        body.append(el('small', '', 'Nexus member since ' + new Date(p.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })));
    card.append(banner, body);
    return card;
}

// Friends and direct messages
function otherId(f) {
    return f.requester === user?.id ? f.recipient : f.requester;
}
function friendProfile(f) {
    return friendProfiles.get(otherId(f)) || { id: otherId(f), username: 'Nexus member' };
}
async function refreshFriends(token = epoch) {
    const list = await unwrap(db.from('nx_friends').select('*').order('created_at', { ascending: false }));
    if (token !== epoch)
        return false;
    const ids = [...new Set(list.map(otherId))];
    const profiles = ids.length ? await unwrap(db.from('profiles').select(PROFILE_FIELDS).in('id', ids)) : [];
    if (token !== epoch)
        return false;
    await nxApplyPresence(profiles, token);
    if (token !== epoch) return false;
    const next = JSON.stringify([list, profiles]);
    const changed = next !== friendStamp;
    friendStamp = next;
    friends = list;
    friendProfiles = new Map(profiles.map(p => [p.id, p]));
    return changed;
}
function openProfile(p, serverRole) {
    const d = modal(p.id === user.id ? 'Your profile' : 'Member profile');
    d.append(profileCard(p, serverRole));
    if (p.id === user.id) {
        action(d, 'Edit profile', openAccount);
        if (isPlatform()) action(d, 'Manage badges', () => openBadgeAwards({id:p.id,username:p.username}));
        return;
    }
    const f = friends.find(x => otherId(x) === p.id);
    if (f?.state === 'accepted')
        action(d, 'Send message', async () => {
            $('dialog').close();
            await openDM(f.id);
        });
    else if (!f)
        action(d, 'Add friend', async () => {
            await rpc('nx_friend_request', { p_user: p.id });
            $('dialog').close();
            await refresh(true);
            notice('Friend request sent.');
        });
    else
        d.append(el('p', 'muted', 'Friend request pending.'));
    action(d, 'Report user', () => openUserReport(p));
    if (isPlatform()) {
        action(d, 'Manage platform account', () => openPlatformUsers(p.id));
        action(d, 'Manage badges', () => openBadgeAwards({id:p.id,username:p.username}));
    }
}
function drawFriendsSidebar(b) {
    $('sideTitle').textContent = 'Messages';
    b.append(btn('◎  Friends', () => guarded(() => setView('home')), 'nav ' + (view === 'home' ? 'active' : '')));
    const cap = el('div', 'category', 'DIRECT MESSAGES');
    cap.append(btn('+', openAddFriend, 'ghost'));
    b.append(cap);
    for (const f of friends.filter(x => x.state === 'accepted')) {
        const p = friendProfile(f), button = btn('', () => guarded(() => openDM(f.id)), 'nav dm-nav ' + (view === 'dm' && dmId === f.id ? 'active' : ''));
        button.append(avatarNode(p, true), el('span', '', p.username));
        chatCounter(button,chatKey(true,f.id));
        b.append(button);
    }
    if (!friends.some(x => x.state === 'accepted'))
        b.append(el('p', 'muted', 'Add friends to start a conversation.'));
    b.append(el('div', 'category nx-side-community', 'COMMUNITY'), btn('⌕  Discover communities', () => guarded(() => setView('discover')), 'nav ' + (view === 'discover' ? 'active' : '')), btn('↗  Join with invite', openJoin, 'nav'), btn('+  Create server', openCreate, 'nav'));
    if (isPlatform()) b.append(el('div', 'category nx-side-community', 'PLATFORM'), btn('♢  Platform moderation', () => guarded(() => setView('platform')), 'nav'));

}
function drawFriendsHome(m) {
    $('title').textContent = 'Friends';
    const heading = el('div', 'sectiontop');
    heading.append(el('h2', '', 'Friends'), btn('+ Add friend', openAddFriend, 'primary'));
    m.append(heading);
    const tabs = el('div', 'subtabs'), pending = friends.filter(f => f.state === 'pending' && f.recipient === user.id).length;
    for (const [key, label] of [['all', 'All'], ['pending', 'Pending' + (pending ? ' · ' + pending : '')], ['outgoing', 'Sent']])
        tabs.append(btn(label, () => {
            friendTab = key;
            drawMain();
        }, friendTab === key ? 'active' : ''));
    m.append(tabs);
    const search = el('input');
    search.placeholder = 'Search friends';
    search.setAttribute('aria-label', 'Search friends');
    m.append(search);
    const list = el('div');
    m.append(list);
    const render = () => {
        list.replaceChildren();
        const filtered = friends.filter(f => friendTab === 'all' ? f.state === 'accepted' : f.state === 'pending' && (friendTab === 'pending' ? f.recipient === user.id : f.requester === user.id)).filter(f => friendProfile(f).username.toLowerCase().includes(search.value.toLowerCase()));
        for (const f of filtered) {
            const p = friendProfile(f), r = el('div', 'friend-row'), name = btn('', () => openProfile(p), 'friend-name');
            name.append(el('strong', '', p.username), el('small', '', f.state === 'accepted' ? presenceLabel(displayPresence(p)) + (p.status_text && p.presence !== 'invisible' ? ' · ' + p.status_text : '') : friendTab === 'pending' ? 'Incoming request' : 'Request sent'));
            r.append(avatarNode(p, true), name);
            if (f.state === 'accepted')
                r.append(btn('Message', () => guarded(() => openDM(f.id)), 'primary'));
            if (f.state === 'pending' && f.recipient === user.id)
                r.append(btn('Accept', () => guarded(() => friendAction(f, 'accept')), 'primary'));
            r.append(btn(f.state === 'accepted' ? '⋯' : '×', () => f.state === 'accepted' ? openFriendOptions(f) : guarded(() => friendAction(f, 'remove')), 'ghost'));
            list.append(r);
        }
        if (!filtered.length) {
            const empty = el('div', 'empty-state');
            empty.append(el('div', 'symbol', '✧'), el('h3', '', search.value ? 'No matching friends' : friendTab === 'all' ? 'Your circle starts here' : 'Nothing here yet'), el('p', '', friendTab === 'all' ? 'Share your friend code or meet people in a server.' : 'New requests will appear here.'));
            if (friendTab === 'all' && !search.value)
                empty.append(btn('Add a friend', openAddFriend, 'primary'));
            list.append(empty);
        }
    };
    search.oninput = render;
    render();
    const h = el('div', 'sectiontop');
    h.append(el('h2', '', 'Communities'), btn('Explore', () => guarded(() => setView('discover')), 'ghost'));
    m.append(h);
    const g = el('div', 'grid');
    for (const s of servers.filter(x => memberships.some(v => v.server_id === x.id)))
        g.append(tile(s));
    if (!g.children.length)
        g.append(el('p', 'muted', 'You haven’t joined any servers yet.'));
    m.append(g);
}
function openAddFriend() {
    const d = modal('Add a friend');
    d.append(el('p', 'muted', 'Enter a friend’s Nexus code. You can also add someone from their server profile.'));
    const code = field(d, 'Friend code', '', 36);
    action(d, 'Send friend request', async () => {
        await rpc('nx_friend_request', { p_user: code.value.trim() });
        $('dialog').close();
        await refresh(true);
        notice('Friend request sent.');
    });
    const mine = field(d, 'Your friend code', user.id, 36);
    mine.readOnly = true;
    action(d, 'Copy my code', async () => {
        await navigator.clipboard.writeText(user.id);
        dialogError('Copied.');
    });
}
async function friendAction(f, a) {
    await rpc('nx_friend_action', { p_friend: f.id, p_action: a });
    await refresh(true);
}
function openFriendOptions(f) {
    const d = modal(friendProfile(f).username);
    action(d, 'View profile', () => openProfile(friendProfile(f)));
    action(d, 'Remove friend', async () => {
        if (!confirm('Remove this friend? This permanently deletes your shared DM history for both accounts.'))
            return;
        await friendAction(f, 'remove');
        $('dialog').close();
    });
}
async function openDM(id) {
    const f = friends.find(x => x.id === id && x.state === 'accepted');
    if (!f)
        return;
    resetChatActivity();
    leaveVoice();
    $('composer').hidden = false;
    $('attachBtn').disabled = false;
    stopReportFeed();
    clearReply();
    clearPendingUpload();
    loadSeq++;
    if (realtime) {
        db.removeChannel(realtime);
        realtime = null;
    }
    view = 'dm';
    server = null;
    channel = null;
    dmId = id;
    channels = [];
    people = [];
    closeSidebar();
    drawRail();
    drawSidebar();
    $('main').hidden = true;
    $('chat').hidden = false;
    $('history').replaceChildren();
    $('title').textContent = '@ ' + friendProfile(f).username;
    $('message').placeholder = 'Message ' + friendProfile(f).username;
    $('message').value = '';
    $('message').disabled = false;
    $('nxMention').disabled = false;
    $('sendBtn').disabled = false;
    await loadDM(true);
    if(view==='dm'&&dmId===id) realtime=db.channel('nx-dm-'+id+'-'+crypto.randomUUID()).on('postgres_changes',{event:'INSERT',schema:'public',table:'nx_dm_messages',filter:'friendship_id=eq.'+id},()=>guarded(()=>loadDM(false))).subscribe();
}
async function loadDM(force) {
    const id = dmId, token = epoch, seq = ++loadSeq;
    if (!id || view !== 'dm')
        return;
    const f = friends.find(x => x.id === id);
    if (!f || f.state !== 'accepted')
        return;
    const rows = await unwrap(db.from('nx_dm_messages').select('id,sender_id,body,image_data,created_at,edited_at,reply_to,forwarded').eq('friendship_id', id).order('created_at', { ascending: false }).order('id',{ascending:false}).limit(100));
    if (token !== epoch || seq !== loadSeq || view !== 'dm' || id !== dmId)
        return;
    const [quotes,activity] = await Promise.all([replyQuotes(rows,true,id),readChatActivity(true,id,rows)]);
    const latest=rows[0];
    if (token !== epoch || seq !== loadSeq || id !== dmId || view !== 'dm') return;
    const h = $('history'), near = h.scrollHeight - h.scrollTop - h.clientHeight < 100, p = friendProfile(f);
    h.replaceChildren();
    const intro = el('div', 'dm-header');
    intro.append(avatarNode(p, true), el('h3', '', p.username), el('p', 'muted', 'This is your direct conversation.'), btn('View profile', () => openProfile(p), 'ghost'));
    h.append(intro);
    let previousDay = null;
    for (const r of rows.reverse()) {
        previousDay = appendMessageDay(h, r.created_at, previousDay);
        const profile = r.sender_id === user.id ? me : p, d = el('article', 'message'), body = el('div', 'body'), head = el('div');
        head.append(btn(profile.username, () => openProfile(profile), 'profile-link'), messageTimestamp(r));
        d.id = 'nx-message-' + r.id;
        body.append(head);
        if(r.forwarded)body.append(el('div','nx-forward-label','↪ Forwarded message'));
        appendReplyQuote(body, r, quotes, true);
        if (r.body && r.body !== '[image]')
            body.append(richMessage(r.body, true, r.image_data ? 'message-caption' : ''));
        if (r.image_data) {
            const img = el('img', 'message-image');
            img.src = r.image_data;
            img.alt = 'Uploaded image';
            img.loading = 'lazy';
            img.classList.add('attachment-open');
            img.onclick = () => {
                const d = modal('Image preview'), full = el('img', 'full-photo');
                full.src = r.image_data;
                full.alt = 'Uploaded image';
                d.append(full);
            };
            body.append(img);
        }
        const av = avatarNode(profile);
        av.onclick = () => openProfile(profile);
        appendChatExtras(body,r,true,id,activity);
        d.append(av, body, messageMenu(r, true));
        h.append(d);
    }
    if (force || near) h.scrollTop = h.scrollHeight;
    showChatActivity(true,id,activity,latest);
}
async function sendDM() {
    if (dmSending || view !== 'dm' || !dmId)
        return;
    const id = dmId, raw = encodeMentionDraft($('message').value.trim()), image_data = pendingImageData, body = raw || (!image_data ? '' : '[image]');
    if (!body && !image_data)
        return;
    if(body.length>2000){notice('Message is too long after adding mentions (maximum 2,000 characters).');return;}
    dmSending = true;
    $('sendBtn').disabled = true;
    try {
        await unwrap(db.from('nx_dm_messages').insert({ friendship_id: id, body, image_data, reply_to: selectedReply(true, id) }));
        if (view === 'dm' && dmId === id) {
            $('message').value = '';
            clearMentionDraft();
            sendChatTyping();
            clearReply();
            clearPendingUpload();
            await loadDM(true);
        }
    }
    catch (e) {
        notice(e);
    }
    finally {
        dmSending = false;
        if (view === 'dm' && dmId === id)
            $('sendBtn').disabled = false;
    }
}

// Image attachments
async function avatarFile(file) {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10000000)
        throw Error('Choose a JPEG, PNG or WebP image under 10 MB.');
    const image = await createImageBitmap(file);
    try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 192;
        const ctx = canvas.getContext('2d');
        const size = Math.min(image.width, image.height);
        ctx.fillStyle = '#222633';
        ctx.fillRect(0, 0, 192, 192);
        ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 192, 192);
        const data = canvas.toDataURL('image/jpeg', .78);
        if (data.length > 100000)
            throw Error('Avatar is too large.');
        return data;
    }
    finally {
        image.close();
    }
}
async function imageFile(file) {
    if (!file || file.size > 15000000)
        throw Error('Choose an image under 15 MB.');
    if (file.type && !['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type))
        throw Error('Choose a JPEG, PNG or WebP image. HEIC files need converting first.');
    let image, url;
    try {
        try {
            image = await createImageBitmap(file);
        }
        catch (e) {
            url = window.URL.createObjectURL(file);
            image = await new Promise((resolve, reject) => {
                const im = new Image();
                im.onload = () => resolve(im);
                im.onerror = () => reject(Error('This phone could not decode the image. Try a JPEG or PNG.'));
                im.src = url;
            });
        }
        const width = image.width, height = image.height;
        if (!width || !height)
            throw Error('Invalid image');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        for (const max of [1280, 1000, 800, 640, 480]) {
            const scale = Math.min(1, max / Math.max(width, height));
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            ctx.fillStyle = '#151923';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            for (const quality of [.85, .72, .58, .42]) {
                const data = canvas.toDataURL('image/jpeg', quality);
                if (data.length <= 240000)
                    return data;
            }
        }
        throw Error('Could not compress this image. Try another.');
    }
    finally {
        if (image?.close)
            image.close();
        if (url)
            window.URL.revokeObjectURL(url);
    }
}
function clearPendingUpload() {
    uploadVersion++;
    uploadProcessing = false;
    pendingImageData = '';
    pendingImageName = '';
    $('uploadInput').value = '';
    $('uploadPreview').hidden = true;
}
function renderUploadPreview() {
    if (!pendingImageData) {
        $('uploadPreview').hidden = true;
        return;
    }
    $('uploadPreview').hidden = false;
    $('uploadPreviewImg').src = pendingImageData;
    $('uploadPreviewName').textContent = pendingImageName || 'Selected image';
    $('uploadPreviewMeta').textContent = 'Ready to send';
}
function openAccount() {
    const d = modal('User settings');
    d.classList.add('profile-editor');
    let draft = { ...me };
    const preview = el('div');
    const show = () => preview.replaceChildren(profileCard(draft, view === 'server' ? role() : null));
    d.append(preview);
    show();
    const name = field(d, 'Display name', me.username, 32);
    const bio = el('textarea');
    bio.maxLength = 240;
    bio.value = me.bio;
    d.append(el('label', '', 'About me'), bio);
    const status = field(d, 'Custom status', me.status_text, 80);
    const color = el('input');
    color.type = 'color';
    color.value = me.accent || '#7469ed';
    d.append(el('label', '', 'Profile colour'), color, el('label', '', 'Avatar presets'));
    const choices = el('div', 'avatar-choice');
    for (const [style, symbol] of Object.entries(avatarStyles)) {
        const b = btn(symbol, () => {
            draft.avatar_style = style;
            draft.avatar_data = '';
            for (const c of choices.children)
                c.classList.toggle('active', c.dataset.style === style);
            show();
        }, draft.avatar_style === style && !draft.avatar_data ? 'active' : '');
        b.dataset.style = style;
        b.title = style;
        choices.append(b);
    }
    d.append(choices, el('label', '', 'Upload a custom avatar'));
    const file = el('input');
    file.type = 'file';
    file.accept = 'image/jpeg,image/png,image/webp';
    d.append(file);
    let loading = false;
    file.onchange = async () => {
        if (!file.files[0])
            return;
        loading = true;
        try {
            draft.avatar_data = await avatarFile(file.files[0]);
            for (const c of choices.children)
                c.classList.remove('active');
            show();
            dialogError('');
        }
        catch (e) {
            dialogError(e);
        }
        finally {
            loading = false;
        }
    };
    const sel = el('select');
    for (const x of ['available', 'away', 'busy', 'invisible']) {
        const option = el('option', '', presenceLabel(x));
        option.value = x;
        option.selected = me.presence === x;
        sel.append(option);
    }
    d.append(el('label', '', 'Availability (manual, not live)'), sel);
    const read = () => {
        Object.assign(draft, { username: name.value.trim(), bio: bio.value.trim(), status_text: status.value.trim(), accent: color.value, presence: sel.value });
        show();
    };
    for (const x of [name, bio, status, color, sel])
        x.oninput = read;
    action(d, 'Save changes', async () => {
        if (loading)
            throw Error('Avatar is still processing.');
        read();
        if (draft.username.length < 2)
            throw Error('Display name must have at least 2 characters.');
        const { username, bio, avatar_data, avatar_style, accent, status_text, presence } = draft;
        const patch = { username, bio, avatar_data, avatar_style, accent, status_text, presence };
        await unwrap(db.from('profiles').update(patch).eq('id', user.id));
        Object.assign(me, patch);
        updateIdentity();
        $('dialog').close();
        await refresh(true);
    });
    d.append(el('p', 'settings-note', 'Nexus V10.9 · Account: ' + user.email), el('p', 'settings-note', 'Privacy: availability is estimated using recent activity heartbeats. Friends and shared server members can view your profile. Server directory records and reported content may be reviewed by the platform moderator. Platform moderators may join any server visibly for moderation. Only explicitly reported DM evidence is shared with moderation. DMs are not end-to-end encrypted. Removing a friend deletes the shared DM history.'));
    action(d, 'Install Nexus', installNexus);
    action(d, 'Log out', async () => {
        await nxBeforeLogout();
        await unwrap(db.auth.signOut({ scope: 'local' }));
        await start(null);
    });
}
function openPresence() {
    const d = modal('Set your availability');
    const grid = el('div', 'presence-grid');
    const meta = { available: ['Available', 'Show a green dot when you are around.', '#5de1a8'], away: ['Away', 'Let people know you may reply later.', '#f2c86d'], busy: ['Do not disturb', 'Show that you are busy right now.', '#ff7f96'], invisible: ['Invisible', 'Hide the visible status dot from others.', '#99a2b9'] };
    for (const key of ['available', 'away', 'busy', 'invisible']) {
        const item = btn('', async () => {
            await unwrap(db.from('profiles').update({ presence: key }).eq('id', user.id));
            me.presence = key;
            await nxHeartbeat(true);
            updateIdentity();
            $('dialog').close();
        }, 'presence-option' + (me.presence === key ? ' primary' : ''));
        item.replaceChildren();
        const sw = el('span', 'swatch');
        sw.style.background = meta[key][2];
        item.append(sw, el('strong', '', meta[key][0]), el('small', '', meta[key][1]));
        grid.append(item);
    }
    d.append(grid, el('div', 'presence-tip', 'Available automatically becomes Idle after 5 minutes of inactivity or when the app is hidden. Closed devices expire after 2 minutes. Invisible appears Offline to others.'));
}
$('attachBtn').onclick = () => {
    if (view === 'server' && !canPost(selectedChannel()))
        return;
    notice('');
    $('uploadInput').click();
};
$('clearUploadBtn').onclick = clearPendingUpload;
$('uploadInput').onchange = async () => {
    const file = $('uploadInput').files[0];
    if (!file)
        return;
    const seq = ++uploadVersion;
    uploadProcessing = true;
    try {
        const data = await imageFile(file);
        if (seq !== uploadVersion)
            return;
        pendingImageData = data;
        pendingImageName = file.name || 'Uploaded image';
        renderUploadPreview();
        dialogError('');
    }
    catch (e) {
        if (seq === uploadVersion) {
            clearPendingUpload();
            notice(e);
        }
    }
    finally {
        if (seq === uploadVersion)
            uploadProcessing = false;
    }
};
$('myProfileBtn').onclick = () => openProfile(me, view === 'server' ? role() : null);
$('presenceBtn').onclick = openPresence;
$('homeBtn').onclick = () => guarded(() => setView('home'));
$('discoverBtn').onclick = () => guarded(async () => {
    await setView('discover');
    await refresh(true);
});
$('platformBtn').onclick = () => {
    if (isPlatform())
        guarded(async () => {
            await setView('platform');
            await refresh(true);
        });
};
$('createBtn').onclick = openCreate;
$('joinBtn').onclick = openJoin;
$('settingsBtn').onclick = openAccount;
$('accountBtn').onclick = openAccount;
$('sideSettings').onclick = openServerSettings;
$('refreshBtn').onclick = () => guarded(() => refresh(true));
// Peer-to-peer voice rooms; only signalling goes through the database.
let voice = null, voiceStarting = false, voiceGeneration = 0;

// Voice and video
async function toggleCamera(v) {
    if (voice !== v || v.cameraBusy)
        return;
    v.cameraBusy = true;
    drawVoice();
    let stream;
    try {
        if (v.camera) {
            const track = v.camera;
            v.camera = null;
            track.stop();
            for (const p of v.peers.values()) {
                const tx = p.pc.getTransceivers().find(t => t.receiver.track.kind === 'video');
                if (tx)
                    await tx.sender.replaceTrack(null).catch(() => {
                    });
            }
            return;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 24 } }, audio: false });
        if (voice !== v)
            return;
        const track = stream.getVideoTracks()[0];
        if (!track)
            throw Error('No camera track available.');
        v.camera = track;
        stream = null;
        track.onended = () => {
            if (voice === v && v.camera === track) {
                v.camera = null;
                drawVoice();
            }
        };
        for (const p of v.peers.values()) {
            const tx = p.pc.getTransceivers().find(t => t.receiver.track.kind === 'video');
            if (tx)
                await tx.sender.replaceTrack(track).catch(() => {
                    v.warning = 'Camera could not connect to a peer. Rejoin the room if needed.';
                });
        }
    }
    finally {
        if (stream)
            stream.getTracks().forEach(t => t.stop());
        v.cameraBusy = false;
        if (voice === v)
            drawVoice();
    }
}
function voiceProfile(uid) {
    return uid === user?.id ? me : people.find(x => x.user_id === uid)?.profiles || { id: uid, username: 'Member' };
}
function drawVoice() {
    if (view !== 'server' || selectedChannel()?.kind !== 'voice')
        return;
    const h = $('history'), c = selectedChannel(), v = voice;
    h.replaceChildren();
    const room = el('div', 'voice-room'), hero = el('div', 'voice-hero');
    const symbol = el('div', 'voice-symbol');
    const icon = document.createElement('template');
    icon.innerHTML = NX_ICONS.voice;
    symbol.append(icon.content.cloneNode(true));
    hero.append(symbol, el('h2', '', c.name), el('p', 'muted', v ? 'In voice room — your microphone is ' + (v.muted || v.deafened ? 'muted.' : 'on.') : 'Join the room to talk to other members.'));
    if (v) {
        const connected = [...v.peers.values()].filter(p => p.pc.connectionState === 'connected').length;
        hero.append(el('span', 'voice-live', connected ? `● Media connected to ${connected} ${connected === 1 ? 'person' : 'people'}` : '● Room joined · waiting for media connection'));
    }
    room.append(hero);
    if (c.archived) {
        room.append(el('p', 'muted', 'This voice channel is archived.'));
        h.append(room);
        return;
    }
    const controls = el('div', 'voice-actions');
    if (!v) {
        const join = btn(voiceStarting ? 'Connecting…' : 'Join voice', () => guarded(joinVoice), 'primary');
        join.disabled = voiceStarting;
        controls.append(join);
    }
    else {
        controls.append(btn(v.muted ? 'Unmute microphone' : 'Mute microphone', () => {
            if (voice !== v)
                return;
            v.muted = !v.muted;
            v.stream.getAudioTracks().forEach(t => t.enabled = !v.muted);
            drawVoice();
        }), btn('Leave voice', () => {
            leaveVoice();
            drawVoice();
        }, 'danger'));
        if ([...v.peers.values()].some(p => p.audio && p.audio.paused))
            controls.append(btn('Enable audio', () => {
                for (const p of v.peers.values())
                    p.audio?.play().catch(() => {
                    });
            }));
        const members = el('div', 'voice-members');
        for (const [uid, label] of [[user.id, v.muted ? 'Muted' : 'You'], ...[...v.peers.values()].map(p => [p.uid, p.pc.connectionState === 'connected' ? 'Connected' : p.pc.connectionState === 'failed' ? 'Connection failed' : 'Connecting…'])]) {
            const profile = voiceProfile(uid), card = el('div', 'voice-person');
            card.append(avatarNode(profile), el('strong', '', profile.username), el('small', 'muted', label));
            members.append(card);
        }
        room.append(members);
        const videos = el('div', 'nx-video-grid');
        if (v.camera) {
            const local = document.createElement('video');
            local.autoplay = true;
            local.playsInline = true;
            local.muted = true;
            local.srcObject = new MediaStream([v.camera]);
            const tile = el('div', 'nx-video-tile');
            tile.append(local, el('span', '', 'You · camera on'));
            videos.append(tile);
        }
        for (const p of v.peers.values()) {
            if (p.video && p.video.srcObject?.getVideoTracks().some(t => !t.muted && t.readyState === 'live')) {
                const tile = el('div', 'nx-video-tile');
                tile.append(p.video, el('span', '', voiceProfile(p.uid).username));
                videos.append(tile);
                p.video.play().catch(() => {
                });
            }
        }
        if (videos.children.length)
            room.append(videos);
        const cam = btn(v.cameraBusy ? 'Camera…' : v.camera ? 'Turn camera off' : 'Turn camera on', () => guarded(() => toggleCamera(v)), 'primary');
        cam.disabled = v.cameraBusy;
        controls.prepend(cam);
        if (v.relayWarning) room.append(el('p', 'muted', v.relayWarning));
        if (v.warning) room.append(el('p', 'error', v.warning));
        const diag = el('details');
        diag.append(el('summary', '', 'Connection diagnostics'));
        diag.append(el('p', 'muted', v.relayEnabled ? 'TURN relay: configured for this call' : 'TURN relay: not available; direct connection only'));
        for (const p of v.peers.values()) {
            diag.append(el('p', 'muted', `${voiceProfile(p.uid).username}: ICE ${p.pc.iceConnectionState}; signalling ${p.pc.signalingState}; relay candidates ${p.relayCandidates || 0}; ICE errors ${[...(p.iceErrors || [])].join(', ') || 'none'}`));
        }
        // Keep the diagnostics open after the periodic room refresh.
        diag.open = !!v.diagnosticsOpen;
        diag.ontoggle = () => { v.diagnosticsOpen = diag.open; };
        room.append(diag);
        if ([...v.peers.values()].some(p => ['failed','disconnected'].includes(p.pc.connectionState))) {
            controls.append(btn('Retry connection', () => guarded(async () => { leaveVoice(); await joinVoice(); })));
        }
    }
    room.append(controls, el('small', 'muted', 'Voice & video beta · Up to 6 people (video works best in small groups). Camera starts off. Media is encrypted by WebRTC and may use a relay; Nexus does not record calls. Peers may see network addresses on direct connections; backgrounding your phone may disconnect the call.'));
    h.append(room);
}
function closeVoicePeer(p) {
    try {
        p.pc.close();
    }
    catch {
    }
    if (p.audio) {
        p.audio.srcObject = null;
        p.audio.remove();
    }
    if (p.video) {
        p.video.srcObject = null;
        p.video.remove();
    }
}
function leaveVoice() {
    voiceGeneration++;
    voiceStarting = false;
    const v = voice;
    voice = null;
    if (!v)
        return;
    clearInterval(v.timer);
    for (const p of v.peers.values())
        closeVoicePeer(p);
    for (const t of v.stream.getTracks())
        t.stop();
    v.camera?.stop();
    if (db && v.id)
        rpc('nx_voice_leave', { p_session: v.id }).catch(() => {
        });
}
// Credentials stay in memory and are scoped to the signed-in user.
let voiceRelayCache = null;
async function voiceIceConfig(sessionId) {
    const direct = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
    if (voiceRelayCache?.uid === user?.id && voiceRelayCache.expires > Date.now()) {
        return { iceServers: [...direct, ...voiceRelayCache.servers], relayEnabled: true, relayWarning: '' };
    }
    try {
        const { data, error } = await db.functions.invoke('nexus-turn', { body: { session: sessionId } });
        if (error) throw error;
        if (!Array.isArray(data?.iceServers)) throw Error('Missing ICE servers');
        const servers = data.iceServers.filter(s => s.username && s.credential && (Array.isArray(s.urls) ? s.urls : [s.urls]).some(u => typeof u === 'string' && /^turns?:/.test(u)));
        if (!servers.length) throw Error('No TURN servers');
        voiceRelayCache = { uid: user.id, servers, expires: Date.now() + Math.max(0, Number(data.ttl || 0) - 900) * 1000 };
        return { iceServers: [...direct, ...servers], relayEnabled: true, relayWarning: '' };
    } catch (error) {
        let status = error?.context?.status;
        return { iceServers: direct, relayEnabled: false, relayWarning: `Relay unavailable${status ? ' (HTTP ' + status + ')' : ''}. Calls may fail across different networks.` };
    }
}
async function joinVoice() {
    if (voice || voiceStarting)
        return;
    const c = selectedChannel(), token = ++voiceGeneration;
    if (!c || c.kind !== 'voice' || c.archived)
        throw Error('Voice channel is unavailable.');
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)
        throw Error('Voice is not supported in this browser. Open Nexus in Chrome or Edge.');
    voiceStarting = true;
    drawVoice();
    let stream, id;
    try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
        if (token !== voiceGeneration || channel !== c.id)
            throw Error('Voice join cancelled.');
        id = await rpc('nx_voice_join', { p_channel: c.id });
        if (token !== voiceGeneration || channel !== c.id)
            throw Error('Voice join cancelled.');
        const ice = await voiceIceConfig(id);
        if (token !== voiceGeneration || channel !== c.id)
            throw Error('Voice join cancelled.');
        const v = { id, channel: c.id, stream, peers: new Map(), muted: false, polling: false, warning: '', timer: null, camera: null, cameraBusy: false, ...ice };
        voice = v;
        stream = null;
        id = null;
        v.timer = setInterval(() => voicePoll(v), 2200);
        await voicePoll(v);
        drawVoice();
    }
    finally {
        if (stream)
            stream.getTracks().forEach(t => t.stop());
        if (id)
            rpc('nx_voice_leave', { p_session: id }).catch(() => {
            });
        if (token === voiceGeneration) {
            voiceStarting = false;
            drawVoice();
        }
    }
}
async function voiceSignal(v, peer, payload) {
    if (voice !== v)
        return;
    try {
        await rpc('nx_voice_signal', { p_session: v.id, p_peer: peer, p_payload: payload });
    }
    catch (e) {
        if (voice === v) {
            v.warning = 'A peer could not receive a connection signal. Rejoin if audio does not connect.';
            drawVoice();
        }
    }
}
function voicePeer(v, remote) {
    if (v.peers.has(remote.id))
        return v.peers.get(remote.id);
    const pc = new RTCPeerConnection({ iceServers: v.iceServers, iceTransportPolicy: 'all' }), p = { pc, uid: remote.user_id, candidates: [], audio: null, relayCandidates: 0, iceErrors: new Set() };
    v.peers.set(remote.id, p);
    for (const t of v.stream.getAudioTracks())
        pc.addTrack(t, v.stream);
    if (v.id.localeCompare(remote.id) < 0) {
        const tx = pc.addTransceiver('video', { direction: 'sendrecv' });
        if (v.camera)
            tx.sender.replaceTrack(v.camera).catch(() => {
            });
    }
    pc.onicecandidate = e => {
        if (e.candidate) {
            if (e.candidate.type === 'relay') p.relayCandidates++;
            voiceSignal(v, remote.id, { type: 'ice', candidate: e.candidate.toJSON() });
        }
    };
    pc.onicecandidateerror = e => { if (e.errorCode) p.iceErrors.add(e.errorCode); };
    pc.oniceconnectionstatechange = () => { if (voice === v) drawVoice(); };
    pc.ontrack = e => {
        if (voice !== v)
            return;
        if (e.track.kind === 'video') {
            const video = p.video || document.createElement('video');
            video.autoplay = true;
            video.playsInline = true;
            video.muted = true;
            video.srcObject = new MediaStream([e.track]);
            p.video = video;
            e.track.onunmute = () => {
                if (voice === v)
                    drawVoice();
            };
            e.track.onmute = () => {
                if (voice === v)
                    drawVoice();
            };
            drawVoice();
            return;
        }
        const a = p.audio || document.createElement('audio');
        a.autoplay = true;
        a.playsInline = true;
        a.srcObject = new MediaStream([e.track]);
        if (!p.audio) {
            p.audio = a;
            document.body.append(a);
        }
        a.play().catch(() => {
            v.warning = 'Tap Enable audio to hear other members.';
            drawVoice();
        });
    };
    pc.onconnectionstatechange = () => {
        if (voice === v)
            drawVoice();
    };
    return p;
}
async function voicePoll(v) {
    if (voice !== v || v.polling)
        return;
    v.polling = true;
    try {
        const result = await rpc('nx_voice_poll', { p_session: v.id });
        if (voice !== v)
            return;
        const list = result.peers || [], active = new Set(list.map(p => p.id));
        for (const [id, p] of v.peers)
            if (!active.has(id)) {
                closeVoicePeer(p);
                v.peers.delete(id);
            }
        for (const remote of list) {
            if (v.peers.has(remote.id))
                continue;
            const p = voicePeer(v, remote);
            if (v.id.localeCompare(remote.id) < 0) {
                const offer = await p.pc.createOffer();
                if (voice !== v)
                    return;
                await p.pc.setLocalDescription(offer);
                await voiceSignal(v, remote.id, { type: 'offer', sdp: p.pc.localDescription.sdp });
            }
        }
        for (const signal of result.signals || []) {
            if (voice !== v)
                return;
            const remote = list.find(x => x.id === signal.sender);
            if (!remote)
                continue;
            const p = voicePeer(v, remote), m = signal.payload;
            try {
                if (m.type === 'offer') {
                    if (p.pc.signalingState !== 'stable')
                        continue;
                    await p.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp });
                    const tx = p.pc.getTransceivers().find(t => t.receiver.track.kind === 'video');
                    if (tx) {
                        tx.direction = 'sendrecv';
                        if (v.camera)
                            await tx.sender.replaceTrack(v.camera);
                    }
                    for (const ice of p.candidates.splice(0))
                        await p.pc.addIceCandidate(ice).catch(() => {
                        });
                    await p.pc.setLocalDescription(await p.pc.createAnswer());
                    await voiceSignal(v, remote.id, { type: 'answer', sdp: p.pc.localDescription.sdp });
                }
                else if (m.type === 'answer' && p.pc.signalingState === 'have-local-offer') {
                    await p.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp });
                    for (const ice of p.candidates.splice(0))
                        await p.pc.addIceCandidate(ice).catch(() => {
                        });
                }
                else if (m.type === 'ice' && m.candidate) {
                    if (p.pc.remoteDescription)
                        await p.pc.addIceCandidate(m.candidate);
                    else
                        p.candidates.push(m.candidate);
                }
            }
            catch (e) {
                v.warning = 'A voice connection could not be established. Try rejoining.';
            }
        }
        drawVoice();
    }
    catch (e) {
        if (voice === v) {
            leaveVoice();
            drawVoice();
            notice(e);
        }
    }
    finally {
        v.polling = false;
    }
}
window.addEventListener('pagehide', leaveVoice);
// Device presence, push settings and safe application updates.
const NX_BUILD = 100900;
let nxLastActivity = Date.now(), nxPresenceTimer = null, nxBeatBusy = false, nxLastBeat = 0;
const nxDeviceId = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : '00000000-0000-4000-8000-000000000001';
let nxPushEnabled = false, nxVersionBusy = false, nxLastMentionCount = null, nxToastTimer = null;
function nxMentionToast(n){const toast=$('nxMentionToast');toast.textContent=n===1?'New mention · Open inbox':n+' new mentions · Open inbox';toast.hidden=false;clearTimeout(nxToastTimer);nxToastTimer=setTimeout(()=>toast.hidden=true,6500);}
$('nxMentionToast').onclick=()=>{if(user&&!$('dialog').open){$('nxMentionToast').hidden=true;guarded(openMentionInbox);}};
function nxIsActive() { return !document.hidden && (Date.now()-nxLastActivity < 300000 || !!voice); }
async function nxHeartbeat(force=false) {
    if (!user || !db || nxBeatBusy || (!force && Date.now()-nxLastBeat<20000)) return;
    const token=epoch; nxBeatBusy=true; nxLastBeat=Date.now();
    try { await rpc('nx_presence_beat',{p_device:nxDeviceId,p_active:nxIsActive()}); }
    catch (_) {} finally {nxBeatBusy=false; if(token===epoch&&me)updateIdentity();}
}
function nxStartPresence() { clearInterval(nxPresenceTimer); nxPresenceTimer=setInterval(()=>{if(!document.hidden)nxHeartbeat();},25000); }
function nxStopPresence() { clearInterval(nxPresenceTimer); nxPresenceTimer=null; nxLastBeat=0; nxPushEnabled=false; nxLastMentionCount=null; clearTimeout(nxToastTimer); $('nxMentionToast').hidden=true; }
async function nxApplyPresence(profiles,token) {
    const ids=[...new Set(profiles.map(p=>p.id).filter(Boolean))];
    const statuses=new Map();
    try {for(let i=0;i<ids.length;i+=200){const rows=await rpc('nx_presence_get',{p_users:ids.slice(i,i+200)});for(const r of rows||[])statuses.set(r.user_id,r.status);}}
    catch (_) {return;}
    if(token!==epoch)return;
    for(const p of profiles)p.effective_presence=statuses.get(p.id)||'offline';
}
for(const type of ['pointerdown','keydown','touchstart','scroll']) document.addEventListener(type,()=>{const was=nxIsActive();nxLastActivity=Date.now();if(!was&&user)nxHeartbeat(true);},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){nxLastActivity=Date.now();if(user)guarded(()=>refresh(false));}nxHeartbeat(true);nxCheckUpdate();});
window.addEventListener('focus',()=>{nxLastActivity=Date.now();nxHeartbeat(true);nxCheckUpdate();});
window.addEventListener('online',()=>{nxHeartbeat(true);nxCheckUpdate();});
function nxPublicKey(s){const b=atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'='));return Uint8Array.from(b,c=>c.charCodeAt(0));}
async function nxPushRegistration(){if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window))throw Error('Push notifications are not supported here. On iPhone, install Nexus to the Home Screen first.');const r=await navigator.serviceWorker.getRegistration('./');if(!r?.active)throw Error('The app service worker is not ready. Reopen Nexus and try again.');return r;}
async function nxEnablePush(){
    if(!('Notification'in window))throw Error('Notifications are not supported in this browser.');
    const permission=await Notification.requestPermission();if(permission!=='granted')throw Error('Notification permission was not granted.');
    const token=epoch,r=await nxPushRegistration(),cfg=await rpc('nx_push_config',{});
    if(!cfg?.public_key)throw Error('The push service is not configured yet.');
    let sub=await r.pushManager.getSubscription();
    if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:nxPublicKey(cfg.public_key)});
    if(token!==epoch||!user){await sub.unsubscribe();return;}
    const j=sub.toJSON();await rpc('nx_push_subscribe',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});
    nxPushEnabled=true;
}
async function nxDisablePush(){
    const r=await nxPushRegistration(),sub=await r.pushManager.getSubscription();
    if(sub){const endpoint=sub.endpoint;await sub.unsubscribe();if(user)await rpc('nx_push_unsubscribe',{p_endpoint:endpoint});}
    nxPushEnabled=false;
}
async function nxBeforeLogout(){try{await nxDisablePush();}catch(_){} try{if(user)await rpc('nx_presence_leave',{p_device:nxDeviceId});}catch(_){} }
async function nxNotificationSettings(){
    const d=modal('Notifications'),status=el('p','muted','Checking this device…');d.append(status,el('p','','Receive a system notification when someone mentions you, even when Nexus is closed, once the owner has activated the push service. Notifications use a generic preview.'));
    const update=async()=>{try{const r=await nxPushRegistration();const sub=await r.pushManager.getSubscription();status.textContent=sub?'This device has a push subscription. Delivery depends on the server setup.':'Notifications are not enabled on this device.';}catch(e){status.textContent=e.message;}};
    action(d,'Enable mention notifications',async()=>{await nxEnablePush();await update();notice('Mention notification subscription saved.');});
    action(d,'Disable notifications on this device',async()=>{await nxDisablePush();await update();});
    action(d,'Open mentions inbox',openMentionInbox);await update();
}
function nxCanUpdate(){return !document.hidden&&!busy&&!dmSending&&!voice&&!voiceStarting&&!uploadProcessing&&!pendingImageData&&!replyDraft&&!$('dialog').open&&!$('message').value.trim()&&(!!user||(!$('password').value&&!$('email').value.trim()))&&!refreshJob;}
async function nxCheckUpdate(){
    if(nxVersionBusy||document.hidden)return;nxVersionBusy=true;
    try {const u=new URL('./version.json',location.href);u.searchParams.set('_',Date.now());const res=await fetch(u,{cache:'no-store'});if(!res.ok)return;const v=await res.json();if(!Number.isSafeInteger(v.build)||v.build<=NX_BUILD)return;
        const info=$('nxUpdateNotice');info.hidden=false;info.textContent='Nexus '+String(v.version||'update')+' is ready. '+(nxCanUpdate()?'Updating…':'Will update when your call, draft or dialog is finished.');
        if(!nxCanUpdate())return;
        const last=Number(sessionStorage.getItem('nx-update-at')||0);if(Date.now()-last<90000)return;
        if(user)sessionStorage.setItem('nx-update-location',JSON.stringify({uid:user.id,view,server,channel,dmId}));sessionStorage.setItem('nx-update-at',String(Date.now()));
        const next=new URL('./index.html',location.href);next.searchParams.set('v',String(v.build));location.replace(next.href);
    }catch(_){}finally{nxVersionBusy=false;}
}
async function nxRestoreLocation(){
    try{const raw=sessionStorage.getItem('nx-update-location');sessionStorage.removeItem('nx-update-location');if(!raw||!user)return;const r=JSON.parse(raw);if(r.uid!==user.id)return;if(r.view==='server'&&r.server){await openServer(r.server);if(server===r.server&&channels.some(c=>c.id===r.channel))await activateChannel(r.channel);}else if(r.view==='dm'&&r.dmId)await openDM(r.dmId);else if(['discover','platform'].includes(r.view))await setView(r.view);}catch(_){}
}
setInterval(nxCheckUpdate,30000);
window.addEventListener('load',nxCheckUpdate);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e=>{if(e.data?.type==='nx-open-inbox'&&user&&!$('dialog').open)guarded(openMentionInbox);});
installWorkspace();
(async () => {
    try {
        new window.URL(SUPABASE_URL);
        // Retain an existing tab session when upgrading; use persistent storage thereafter.
        const storage = window.localStorage;
        const storageKey = 'nexus-auth-v1';
        try {
            const oldId = sessionStorage.getItem('nx-v5-tab');
            const oldSession = oldId && sessionStorage.getItem('nx-v5-' + oldId);
            if (!storage.getItem(storageKey) && oldSession) storage.setItem(storageKey, oldSession);
            if(oldId)sessionStorage.removeItem('nx-v5-' + oldId);
            sessionStorage.removeItem('nx-v5-tab');
        } catch (_) {}
        db = window.supabase.createClient(SUPABASE_URL, KEY, { auth: { storage, storageKey, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }, global: { fetch: timedFetch } });
        const data = await unwrap(db.auth.getSession());
        if (data.session) {
            await start(data.session);
            await nxRestoreLocation();
            if(user&&new URLSearchParams(location.search).get('inbox')==='1') guarded(openMentionInbox);
        }
        db.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT')
                setTimeout(() => {nxDisablePush().catch(()=>{});start(null);}, 0);
        });
    }
    catch (e) {
        authError(e);
    }
})();

// App installation
let nxInstallPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    nxInstallPrompt = e;
});
window.addEventListener('appinstalled', () => {
    nxInstallPrompt = null;
});
async function installNexus() {
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
        dialogError('Nexus is already running as an installed app.');
        return;
    }
    if (nxInstallPrompt) {
        const p = nxInstallPrompt;
        nxInstallPrompt = null;
        await p.prompt();
        const result = await p.userChoice;
        dialogError(result.outcome === 'accepted' ? 'Installation accepted.' : 'Installation cancelled.');
        return;
    }
    dialogError('Install from your browser: Android Chrome — menu > Add to Home screen / Install app. iPhone/iPad Safari — Share > Add to Home Screen. Windows, Linux or macOS Chrome/Edge — browser menu > Install page as app; Safari on macOS — File > Add to Dock. Open the site in your regular browser if needed.');
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {
    });
}

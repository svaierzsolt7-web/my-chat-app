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
    else {
        const compact = {'New group':'plus','Members & settings':'gear','Create voice channel':'headphones','Edit':'edit','Copy text':'copy','Copy server ID':'copy','Older messages':'clock','Newer messages':'clock','Latest':'clock','GIFs & stickers':'image','Download':'download','Preview':'eye','Open file':'eye','Unblock':'check','Remove':'trash','Cancel invite':'close','Transfer ownership':'forward'};
        if (Object.hasOwn(compact,txt)) nxIconButton(b,compact[txt],txt,txt==='Edit');
    }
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
// Shared line icons and compact controls. Keep accessible names on icon-only buttons.
const NX_UI_PATHS = {
    hash:'<path d="M10 3 6 21M18 3l-4 18M4 9h17M3 15h17"/>', back:'<path d="m15 18-6-6 6-6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    chat:'<path d="M3 4h18v13H9l-6 4zM7 9h10m-10 4h6"/>', bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
    reply:'<path d="m9 10-5 5 5 5v-4h4c4 0 6 1 8 4-1-7-4-10-12-10z" transform="translate(0 -3)"/>',
    forward:'<path d="m15 5 6 6-6 6v-4h-4c-4 0-6 2-8 5 0-7 4-11 12-11z"/>',
    react:'<circle cx="11" cy="13" r="8"/><path d="M7.5 14a4 4 0 0 0 7 0M8 10h.01M14 10h.01M19 2v6m-3-3h6"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    edit:'<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    pin:'<path d="m15 3 6 6-4 1-4 4v4l-2 1-6-6 1-2h4l4-4zM9 15l-6 6"/>',
    report:'<path d="M5 21V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
    block:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
    send:'<path d="m3 3 18 9-18 9 3-9zM6 12h15"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
    mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
    micoff:'<path d="m3 3 18 18M9 9v3a3 3 0 0 0 5 2M9 5V4a3 3 0 0 1 6 0v6M5 10v2a7 7 0 0 0 12 5M12 19v3m-4 0h8"/>',
    headphones:'<path d="M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2z"/>',
    audiooff:'<path d="M3 3l18 18M3 15v-3a9 9 0 0 1 2-6m5-3a9 9 0 0 1 11 9v3M3 14h4v7H5a2 2 0 0 1-2-2zm14 4v3h2"/>',
    camera:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
    cameraoff:'<path d="M3 3l18 18M2 8v8a3 3 0 0 0 3 3h10M7 5h6a3 3 0 0 1 3 3v3l6-5v12"/>',
    phone:'<path d="M3 15c5-6 13-6 18 0l-2 5-5-2v-3h-4v3l-5 2z"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
    download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    refresh:'<path d="M20 7v5h-5M4 17v-5h5M5 9a8 8 0 0 1 13-4l2 3M19 15a8 8 0 0 1-13 4l-2-3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="m10 2 4 0 1 3 3 1 3 0 1 4-2 2 0 3 2 2-2 3-3-1-3 1-1 2h-4l-1-3-3-1-3 1-2-4 2-2v-3l-2-2 2-3 3 1 3-1z"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    at:'<circle cx="12" cy="12" r="4"/><path d="M16 8v6c0 5 6 2 6-2A10 10 0 1 0 18 20"/>',
    eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    people:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    arrow:'<path d="m9 18 6-6-6-6"/>'
};
function nxUiIcon(name) {
    const t=document.createElement('template');
    t.innerHTML='<svg class="nx-ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(NX_UI_PATHS[name]||NX_UI_PATHS.arrow)+'</svg>';
    return t.content.firstElementChild;
}
function nxIconButton(b,name,label,only=false) {
    b.replaceChildren(nxUiIcon(name));
    if(!only)b.append(el('span','nx-ui-label',label));
    b.classList.add('nx-icon-control');b.classList.toggle('nx-icon-only',only);
    b.title=label;b.setAttribute('aria-label',label);return b;
}
function nxActionIcon(label) {
    const s=label.toLowerCase();
    if(s.includes('bookmark')||s==='saved messages')return 'bookmark';if(s.includes('thread'))return 'chat';if(s.includes('scheduled')||s.includes('schedule'))return 'clock';
    if(s==='reply')return 'reply';if(s.startsWith('forward'))return 'forward';if(s.includes('reaction'))return 'react';
    if(s.startsWith('copy'))return 'copy';if(s.startsWith('edit')||s.startsWith('rename'))return 'edit';
    if(/^(delete|remove|kick)/.test(s))return 'trash';if(/^(pin|unpin)/.test(s))return 'pin';
    if(s.startsWith('report')||s.startsWith('submit report'))return 'report';if(/^(block|ban|suspend)/.test(s))return 'block';
    if(/^(save|accept|restore|unban|unblock|verify)/.test(s))return 'check';if(/^(create|add|invite|send invitation)/.test(s))return 'plus';
    if(s.includes('download'))return 'download';if(s.includes('record voice'))return 'mic';if(s.includes('choose image')||s.includes('upload'))return 'upload';
    if(s.includes('settings')||s.includes('manage'))return 'gear';if(s.includes('preview')||s.startsWith('view'))return 'eye';
    if(s.startsWith('leave')||s.startsWith('cancel')||s.startsWith('decline'))return 'close';return 'arrow';
}
function nxQuickReactions(d,r,dm,scope){
    const strip=el('div','nx-quick-reactions');strip.setAttribute('aria-label','Quick reactions');
    const reactions=reactionRows(chatActivity?.data,r);
    for(const emoji of ['💯','🔥','👍','😂','❤️']){
        const mine=reactions.some(x=>x.emoji===emoji&&x.mine);
        const b=btn(emoji,async()=>{b.disabled=true;await guarded(async()=>{await setChatReaction(dm,scope,r,emoji,!mine);$('dialog').close();},dialogError);b.disabled=false;},'nx-quick-reaction'+(mine?' mine':''));
        b.setAttribute('aria-label',(mine?'Remove reaction ':'React ')+emoji);b.setAttribute('aria-pressed',String(mine));strip.append(b);
    }
    strip.append(nxIconButton(btn('+',()=>openReactionPicker(r,dm,scope),'nx-quick-reaction'),'plus','More reactions',true));d.append(strip);
}
function nxInstallPolish(){
    nxIconButton($('sendBtn'),'send','Send message',true);
    nxIconButton($('closeDialog'),'close','Close dialog',true);
    nxIconButton($('clearUploadBtn'),'close','Remove attachment',true);
    nxIconButton($('nxPreviewFile'),'eye','Preview attachment',true);
    nxIconButton($('nxMention'),'at','Mention a member or role',true);
    const media=nxIconButton(btn('GIFs and stickers',()=>nxOpenMedia('gif'),'nx-tool'),'image','GIFs and stickers',true);
    media.id='nxMediaQuick';$('nxEmoji').before(media);
    // Context-menu and touch-hold open the same authorized action menu as the ellipsis.
    let hold=null;
    const stop=()=>{if(hold)clearTimeout(hold.timer);hold=null;};
    const target=e=>e.target.closest?.('.message,.nx-group-message');
    const actionFor=row=>row?.querySelector('.message-menu,.nx-group-message-head button');
    const skip=e=>e.target.closest?.('button,a,input,textarea,video,audio,img,select');
    document.addEventListener('contextmenu',e=>{const b=actionFor(target(e));if(!b||skip(e)||window.getSelection()?.toString())return;e.preventDefault();stop();if(!$('dialog').open)b.click();});
    document.addEventListener('pointerdown',e=>{stop();if(e.pointerType!=='touch'||skip(e))return;const b=actionFor(target(e));if(!b)return;hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{hold=null;if(b.isConnected&&!$('dialog').open&&!window.getSelection()?.toString())b.click();},600)};},{passive:true});
    document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)stop();},{passive:true});
    for(const event of ['pointerup','pointercancel','scroll'])document.addEventListener(event,stop,true);
}

let db, user, me, servers = [], memberships = [], channels = [], people = [], view = 'home', server = null, channel = null, realtime = null, reportSub = null, poll = null, epoch = 0, loadSeq = 0, mode = 'login', busy = false, refreshJob = null, pendingImageData = '', pendingImageName = '', uploadVersion = 0, uploadProcessing = false, reportRequest = 0;
let replyDraft = null;
// Attachments are sent atomically with the message; only metadata is loaded in history.
const NX_FILE_READ_MAX = 8 * 1024 * 1024;
let NX_FILE_MAX = 4 * 1024 * 1024;
function nxFileLimitLabel(){return (NX_FILE_MAX/1048576)+' MiB';}
const NX_FILE_TYPES = Object.freeze({
    'image/jpeg':['jpg','jpeg'],'image/png':['png'],'image/webp':['webp'],'image/gif':['gif'],
    'audio/webm': ['webm'], 'audio/ogg': ['ogg','oga','opus'], 'audio/mp4': ['m4a','mp4'],
    'audio/mpeg': ['mp3'], 'audio/wav': ['wav'], 'audio/aac': ['aac'],
    'video/mp4': ['mp4','m4v'], 'video/webm': ['webm'], 'video/quicktime': ['mov'], 'video/ogg': ['ogv','ogg'],
    'application/pdf': ['pdf'], 'text/plain': ['txt','log'], 'text/csv': ['csv'],
    'application/zip': ['zip'], 'application/msword': ['doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['pptx'],
    'application/vnd.ms-excel': ['xls'], 'application/vnd.ms-powerpoint': ['ppt']
});
let nxFileDraft = null, nxFileSending = false, nxRecording = null;
let nxPreviewSeq = 0, nxPreviewUrl = null;
function nxFileLabel(bytes) { return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MiB' : Math.max(1, Math.ceil(bytes / 1024)) + ' KiB'; }
function nxFileName(name, mime) {
    const exts = NX_FILE_TYPES[mime];
    if (!exts) throw Error('Unsupported attachment type.');
    let clean = String(name || 'attachment').replace(/[\x00-\x1f\x7f/\\\u202a-\u202e\u2066-\u2069]/g, '_').trim().slice(0, 110) || 'attachment';
    if (!exts.includes(clean.split('.').pop().toLowerCase())) clean += '.' + exts[0];
    return clean;
}
function nxFileMime(file) {
    let mime = String(file.type || '').split(';')[0].toLowerCase();
    const aliases = {'audio/x-wav':'audio/wav','audio/x-m4a':'audio/mp4','application/x-zip-compressed':'application/zip','text/x-csv':'text/csv','audio/mp3':'audio/mpeg'};
    mime = aliases[mime] || mime;
    if (Object.hasOwn(NX_FILE_TYPES,mime)) return mime;
    if (!mime || mime === 'application/octet-stream') {
        const ext = String(file.name || '').split('.').pop().toLowerCase();
        const preferred = {webm:'video/webm',mp4:'video/mp4',ogg:'audio/ogg'};
        return preferred[ext] || Object.keys(NX_FILE_TYPES).find(t=>NX_FILE_TYPES[t].includes(ext)) || '';
    }
    return '';
}
function nxWritableChat() {
    const c = currentChat();
    return user && c && (c.dm || canPost(selectedChannel())) && !$('message').disabled ? c : null;
}
function nxStageFile(file, voiceNote=false) {
    if (!nxWritableChat() || nxFileSending) throw Error('Open a writable conversation first.');
    if (!file || !file.size || file.size > NX_FILE_MAX) throw Error('Choose a non-empty file up to '+nxFileLimitLabel()+'.');
    const mime = nxFileMime(file);
    if (!mime) throw Error('Unsupported file type. Choose audio, video, PDF, Office document, text, CSV or ZIP.');
    if (voiceNote && !['audio/webm','audio/ogg','audio/mp4'].includes(mime)) throw Error('Unsupported recording format.');
    const name = nxFileName(file.name, mime);
    clearPendingUpload();
    nxFileDraft = {file, name, mime, size:file.size, voice:voiceNote};
    renderUploadPreview();
}
function nxReadBase64(file) {
    return new Promise((resolve,reject)=>{
        const r=new FileReader();
        r.onload=()=>resolve(String(r.result).split(',')[1]);
        r.onerror=()=>reject(Error('Could not read the file. Choose it again.'));
        r.onabort=()=>reject(Error('File read cancelled.'));
        r.readAsDataURL(file);
    });
}
async function nxSendAttachment(draft,dm,scope,body,reply) {
    if (nxFileSending || !chatMatches(dm,scope) || nxFileDraft!==draft) throw Error('Attachment draft changed.');
    nxFileSending=true; $('clearUploadBtn').disabled=true;
    try {
        const b64=await nxReadBase64(draft.file);
        if(!chatMatches(dm,scope)||nxFileDraft!==draft)throw Error('Conversation changed before upload.');
        return await rpc('nx_send_file',{p_dm:dm,p_scope:scope,p_body:body,p_reply:reply,p_name:draft.name,p_mime:draft.mime,p_base64:b64,p_voice:draft.voice});
    } finally { nxFileSending=false; $('clearUploadBtn').disabled=false; }
}
function nxReleasePreview() {
    nxPreviewSeq++;
    if (nxPreviewUrl) URL.revokeObjectURL(nxPreviewUrl);
    nxPreviewUrl=null;
}
function nxDownloadBlob(blob,name) {
    const href=URL.createObjectURL(blob), a=el('a');
    a.href=href;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),60000);
}
function nxFileBlob(data) {
    if(!data || !Object.hasOwn(NX_FILE_TYPES,data.mime) || !Number.isInteger(data.size) || data.size<1 || data.size>NX_FILE_READ_MAX || typeof data.base64!=='string' || data.base64.length>Math.ceil(NX_FILE_READ_MAX/3)*4)throw Error('Invalid attachment response.');
    const raw=atob(data.base64);
    if(raw.length!==data.size)throw Error('Incomplete attachment. Try again.');
    return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:data.mime});
}
function nxDisplayFile(d,meta,blob) {
    const name=nxFileName(meta.name,meta.mime);
    d.replaceChildren(el('h3','nx-file-name',name),el('p','muted',nxFileLabel(blob.size)+' · '+(meta.voice?'Voice message':meta.mime)));
    if(meta.mime.startsWith('image/')){nxPreviewUrl=URL.createObjectURL(blob);const img=el('img','full-photo');img.src=nxPreviewUrl;img.alt=name;d.append(img);}
    else if(meta.mime.startsWith('audio/')||meta.mime.startsWith('video/')) {
        nxPreviewUrl=URL.createObjectURL(blob);
        const player=el(meta.mime.startsWith('audio/')?'audio':'video','nx-file-player');
        player.controls=true;player.preload='metadata';player.playsInline=true;player.src=nxPreviewUrl;
        player.onerror=()=>{if(player.isConnected)d.append(el('p','muted','This browser cannot play this format. Download the file to open it in a compatible player.'));};
        d.append(player);
    } else d.append(el('p','muted','Documents and archives are download-only. Open files only if you trust the sender.'));
    action(d,'Download file',()=>nxDownloadBlob(blob,name));
}
async function nxOpenFile(row,dm,scope) {
    if(!chatMatches(dm,scope))return;
    const d=modal(row.attachment?.voice?'Voice message':'Attachment'), token=++nxPreviewSeq, account=epoch;
    d.append(el('p','muted','Loading attachment…'));
    try {
        const data=await rpc('nx_get_file',{p_dm:dm,p_message:row.id});
        if(token!==nxPreviewSeq||account!==epoch||!chatMatches(dm,scope)||!$('dialog').open)return;
        nxDisplayFile(d,data,nxFileBlob(data));
    } catch(e){if(token===nxPreviewSeq&&$('dialog').open){d.replaceChildren(el('p','error',e.message||'Could not open attachment.'));action(d,'Retry',()=>nxOpenFile(row,dm,scope));}}
}
async function nxOpenReportFile(row) {
    if(!isPlatform())return;
    const d=modal('Reported attachment'), token=++nxPreviewSeq, account=epoch;
    d.append(el('p','muted','Loading selected report evidence…'));
    try {
        const data=await rpc('nx_get_report_file',{p_dm:row.type==='user',p_report:row.id});
        if(token!==nxPreviewSeq||account!==epoch||!isPlatform()||!$('dialog').open)return;
        nxDisplayFile(d,data,nxFileBlob(data));
    }catch(e){if(token===nxPreviewSeq&&$('dialog').open)d.replaceChildren(el('p','error',e.message||'Evidence unavailable.'));}
}
function nxPreviewDraft(){
    const draft=nxFileDraft;if(!draft)return;
    const d=modal(draft.voice?'Preview voice message':'Preview attachment');
    nxDisplayFile(d,draft,new Blob([draft.file],{type:draft.mime}));
}
function nxAppendFile(parent,row,dm,scope) {
    const m=row.attachment;if(!m||!Object.hasOwn(NX_FILE_TYPES,m.mime)||!Number.isInteger(m.size)||m.size<1||m.size>NX_FILE_READ_MAX)return;
    const card=el('div','nx-file-card'), info=el('div','nx-file-info');
    const kind=m.voice?'Voice message':m.mime.startsWith('audio/')?'Audio':m.mime.startsWith('video/')?'Video':'File';
    info.append(el('strong','nx-file-name',String(m.name||kind)),el('small','muted',kind+' · '+nxFileLabel(m.size)));
    const open=btn(m.mime.startsWith('audio/')||m.mime.startsWith('video/')?'Play / download':'Open / download',()=>guarded(()=>nxOpenFile(row,dm,scope)),'ghost nx-file-open');
    card.append(el('span','nx-file-icon',m.voice?'🎙':m.mime.startsWith('video/')?'▣':m.mime.startsWith('audio/')?'♫':'▤'),info,open);parent.append(card);
}
function nxCancelRecording(){
    const r=nxRecording;if(!r)return;nxRecording=null;r.cancelled=true;
    clearInterval(r.timer);clearTimeout(r.limit);
    if(r.recorder&&r.recorder.state!=='inactive'){try{r.recorder.stop();}catch(_){}}
    r.stream?.getTracks().forEach(t=>t.stop());
}
async function nxRecordVoice(){
    const c=nxWritableChat();if(!c||nxFileSending)throw Error('Open a writable conversation first.');
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Voice recording is not supported in this browser. Try Chrome, Edge or Safari on HTTPS.');
    const candidates=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'];
    const format=candidates.find(t=>MediaRecorder.isTypeSupported(t));
    if(!format)throw Error('No supported audio recording format on this device.');
    const d=modal('Record voice message'), status=el('p','nx-record-status','Requesting microphone…');
    const r={scope:c.id,dm:c.dm,epoch,stream:null,recorder:null,chunks:[],bytes:0,timer:null,limit:null,cancelled:false};nxRecording=r;
    d.append(status,el('p','muted','Maximum 60 seconds. Your recording is not sent until you press Send in the conversation.'));
    const stop=action(d,'Stop and preview',()=>{if(r.recorder?.state==='recording'){stop.disabled=true;r.recorder.stop();}});stop.disabled=true;
    action(d,'Cancel recording',()=>{nxCancelRecording();$('dialog').close();});
    try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
        if(nxRecording!==r||r.epoch!==epoch||!chatMatches(r.dm,r.scope)||!$('dialog').open){stream.getTracks().forEach(t=>t.stop());return;}
        r.stream=stream;
        r.recorder=new MediaRecorder(stream,{mimeType:format,audioBitsPerSecond:32000});
        r.recorder.ondataavailable=e=>{if(e.data?.size&&!r.cancelled){r.bytes+=e.data.size;r.chunks.push(e.data);if(r.bytes>NX_FILE_MAX&&r.recorder.state==='recording')r.recorder.stop();}};
        r.recorder.onerror=()=>{if(nxRecording===r){nxCancelRecording();status.textContent='Recording failed. Check microphone permissions and try again.';}};
        r.recorder.onstop=()=>{
            clearInterval(r.timer);clearTimeout(r.limit);stream.getTracks().forEach(t=>t.stop());
            if(nxRecording!==r||r.cancelled||r.epoch!==epoch||!chatMatches(r.dm,r.scope)||!$('dialog').open)return;
            nxRecording=null;
            try{
                const mime=r.recorder.mimeType.split(';')[0], ext=NX_FILE_TYPES[mime]?.[0];
                if(!ext)throw Error('Unsupported recording format.');
                const file=new File(r.chunks,'voice-message-'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+ext,{type:mime});
                nxStageFile(file,true);$('dialog').close();notice('Voice message ready. Preview it or press Send.');
            }catch(e){status.textContent=e.message;}
        };
        r.recorder.start(500);stop.disabled=false;
        const started=Date.now();status.textContent='● Recording 0:00 / 1:00';
        r.timer=setInterval(()=>{const sec=Math.min(60,Math.floor((Date.now()-started)/1000));status.textContent='● Recording '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / 1:00';},250);
        r.limit=setTimeout(()=>{if(r.recorder.state==='recording')r.recorder.stop();},60000);
    }catch(e){if(nxRecording===r){nxCancelRecording();status.textContent='Microphone unavailable: '+(e.message||'permission denied');}}
}
function nxAttachmentMenu(){
    if(!nxWritableChat()||nxFileSending)return;
    const d=modal('Add attachment');
    d.append(el('p','muted','Images and GIFs use the existing media system. Audio, video and documents: up to '+nxFileLimitLabel()+' per file.'));
    action(d,'Choose image or file',()=>{$('dialog').close();$('uploadInput').click();});
    action(d,'Record voice message',nxRecordVoice);
}
async function nxChooseUpload(file){
    if(!file||!nxWritableChat()||nxFileSending)return;
    if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){nxStageFile(file);return;}
    clearPendingUpload();const seq=++uploadVersion;uploadProcessing=true;
    try{const data=await imageFile(file);if(seq!==uploadVersion)return;pendingImageData=data;pendingImageName=file.name||'Uploaded image';renderUploadPreview();}
    catch(e){if(seq===uploadVersion){clearPendingUpload();notice(e);}}
    finally{if(seq===uploadVersion)uploadProcessing=false;}
}
function nxInstallFileInput(){
    $('attachBtn').onclick=nxAttachmentMenu;
    $('uploadInput').onchange=()=>{const file=$('uploadInput').files[0];$('uploadInput').value='';if(file)guarded(()=>nxChooseUpload(file));};
    $('nxPreviewFile').onclick=nxPreviewDraft;
    $('dialog').addEventListener('close',()=>{if(!$('dialog').open){nxCancelRecording();nxReleasePreview();}});
    window.addEventListener('pagehide',()=>{nxCancelRecording();nxReleasePreview();});
    const chat=$('chat');
    chat.addEventListener('dragover',e=>{if(nxWritableChat()&&Array.from(e.dataTransfer?.types||[]).includes('Files'))e.preventDefault();});
    chat.addEventListener('drop',e=>{if(!nxWritableChat()||!e.dataTransfer?.files.length)return;e.preventDefault();if(e.dataTransfer.files.length>1){notice('Choose one attachment per message.');return;}guarded(()=>nxChooseUpload(e.dataTransfer.files[0]));});
    $('message').addEventListener('paste',e=>{const files=e.clipboardData?.files;if(!nxWritableChat()||!files?.length)return;e.preventDefault();if(files.length>1){notice('Choose one attachment per message.');return;}guarded(()=>nxChooseUpload(files[0]));});
}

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
let nxCeoModeIds=new Set(), nxCeoGlobal=false;
const nxCeoMode=(id=server)=>isPlatform()&&(nxCeoGlobal||nxCeoModeIds.has(id))&&servers.some(s=>s.id===id&&!s.suspended)&&memberships.some(m=>m.server_id===id);
const role = () => {const r=memberships.find(m=>m.server_id===server)?.role;return r&&r!=='owner'&&nxCeoMode(server)?'admin':r;};
function nxServerDisplayName(uid,fallback='Member'){return people.find(p=>p.user_id===uid)?.nickname||fallback;}
function nxMemberProtected(p){return !!p?.moderating;}
function nxCanManageMember(p){return !!p&&p.user_id!==user?.id&&!nxMemberProtected(p)&&(nxCeoMode()||p.role!=='owner'&&(role()==='owner'||role()==='admin'&&p.role==='member'));}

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
    const result=await unwrap(db.rpc(name, args));
    return result;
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
    $('nxVerifiedNotice').hidden = true;
    $('usernameField').hidden = m !== 'register';
    $('username').required = m === 'register';
    $('password').minLength = m === 'register' ? 8 : 1;
    $('password').autocomplete = m === 'register' ? 'new-password' : 'current-password';
    $('authSubmit').textContent = m === 'register' ? 'Create account' : 'Log in';
    $('loginTab').classList.toggle('primary', m === 'login');
    $('registerTab').classList.toggle('primary', m === 'register');
    $('loginTab').setAttribute('aria-pressed', String(m === 'login'));
    $('registerTab').setAttribute('aria-pressed', String(m === 'register'));
    nxShowAuthPassword(false);
    authError('');
}

function nxShowAuthPassword(visible) {
    $('password').type = visible ? 'text' : 'password';
    $('nxAuthPasswordToggle').textContent = visible ? 'Hide' : 'Show';
    $('nxAuthPasswordToggle').setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    $('nxAuthPasswordToggle').setAttribute('aria-pressed', String(visible));
}
$('nxAuthPasswordToggle').onclick=()=>nxShowAuthPassword($('password').type==='password');

function nxAuthMessage(error){
 const code=error?.code||'',msg=String(error?.message||'').toLowerCase();
 if(code==='invalid_credentials'||msg==='invalid login credentials')return 'Email or password is incorrect. Try again or request a password reset.';
 if(code==='weak_password')return 'Choose a stronger password and try again.';
 if(code==='over_email_send_rate_limit'||msg.includes('email rate limit'))return 'Too many email requests. Please try again later.';
 if(code==='email_address_not_authorized'||msg.includes('email address not authorized')||msg.includes('error sending confirmation email'))return 'We could not send the verification email right now. Please try again later.';
 if(code==='over_request_rate_limit'||error?.status===429)return 'Too many attempts. Please wait before trying again.';
 return error?.message||'Something went wrong. Please try again.';
}

let verificationEmail = '', verificationBusy = false, lastResend = 0;
function showVerification(email, alreadySent) {
    verificationEmail = email;
    lastResend = alreadySent ? Date.now() : 0;
    $('password').value = '';
    nxShowAuthPassword(false);
    $('authEntry').hidden = true;
    $('verifyWaiting').hidden = false;
    $('verifyAddress').textContent = email;
    $('nxInlineVerify').reset();
    $('verifyInstructions').textContent = alreadySent ? 'If your account needs verification, a verification code has been requested. Enter it below.' : 'Request a fresh verification code for this email address, then enter it below.';
    $('verifyStatus').textContent = '';
    authError('');
    $('verifyHeading').focus();
}
$('nxInlineVerify').onsubmit = async e => {
    e.preventDefault();
    if (verificationBusy) return;
    const email = verificationEmail, status = $('verifyStatus'), code = $('nxVerifyOtp').value.trim();
    verificationBusy = true;
    for (const id of ['nxVerifySubmit','verifyResend','verifyBack']) $(id).disabled = true;
    status.textContent = 'Checking your code…';
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 15000);
    try {
        // Verify through Auth without persisting the returned session; user explicitly logs in next.
        const response = await fetch(SUPABASE_URL + '/auth/v1/verify', {method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email,token:code,type:'email'}),signal:controller.signal,cache:'no-store',referrerPolicy:'no-referrer'});
        let result={};
        if(response.ok)result=await response.json();
        if (!response.ok || !result.user?.id || !result.user.email_confirmed_at) {
            status.textContent = response.status === 429 ? 'Too many attempts. Try again later.' : 'The code could not be verified. Check it or request a fresh code.';
            return;
        }
        $('nxInlineVerify').reset();
        $('verifyBack').onclick();
        $('nxVerifiedNotice').hidden = false;
    } catch {
        status.textContent = 'Could not confirm verification. Check your connection, then try again or sign in if already verified.';
    } finally {
        clearTimeout(timeout);
        verificationBusy = false;
        for (const id of ['nxVerifySubmit','verifyResend','verifyBack']) $(id).disabled = false;
    }
};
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
    if(!db){status.textContent='Nexus is still connecting. Try again.';return;}
    verificationBusy = true;
    lastResend = Date.now();
    $('verifyResend').disabled = $('nxVerifySubmit').disabled = true;
    status.textContent = 'Requesting code…';
    try {
        const result = await db.auth.resend({ type: 'signup', email, options: { emailRedirectTo: NX_VERIFY_REDIRECT } });
        if(result.error)throw result.error;
        lastResend = Date.now();
        if (verificationEmail === email)
            status.textContent = 'If this account still needs verification, a new code has been requested. Check your inbox and spam folder.';
    }
    catch (e) {
        if (verificationEmail === email)
            status.textContent = nxAuthMessage(e);
    }
    finally {
        verificationBusy = false;
        $('verifyResend').disabled = $('nxVerifySubmit').disabled = false;
    }
};
$('loginTab').onclick = () => setMode('login');
$('registerTab').onclick = () => setMode('register');
$('authForm').onsubmit = async (e) => {
    e.preventDefault();
    if (busy)
        return;
    busy = true;
    for (const id of ['authSubmit', 'loginTab', 'registerTab', 'verifyHelp'])
        $(id).disabled = true;
    authError('');
    try {
        if (!db) throw Error('Nexus is still connecting. Try again in a moment.');
        const email = $('email').value.trim(), password = $('password').value;
        let data;
        if (mode === 'register') {
            const result = await db.auth.signUp({ email, password, options: { emailRedirectTo: NX_VERIFY_REDIRECT, data: { username: $('username').value.trim() } } });
            if(result.error)throw result.error;
            data=result.data;
            if (!data.session) {
                showVerification(email, !(Array.isArray(data.user?.identities)&&data.user.identities.length===0));
                return;
            }
        }
        else {
            const result=await db.auth.signInWithPassword({email,password});
            if(result.error){if(result.error.code==='email_not_confirmed'){showVerification(email,false);return;}throw result.error;}
            data=result.data;
        }
        $('password').value = '';
        nxShowAuthPassword(false);
        await start(data.session);
    }
    catch (e) {
        authError(nxAuthMessage(e));
    }
    finally {
        busy = false;
        for (const id of ['authSubmit', 'loginTab', 'registerTab', 'verifyHelp'])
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
    nxRosterRefresh(true);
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
        const old=node.querySelector(':scope > .nx-unread-count'), n=chatUnread.get(node.dataset.nxUnread)||0;
        if ((!n&&!old)||(n&&old?.title===n+' unread messages')) continue;
        old?.remove();chatCounter(node,node.dataset.nxUnread);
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
// History pages use a stable timestamp/ID cursor, not an offset that shifts on new messages.
let nxHistoryPages = [null], nxHistoryRequest = null;
function nxHistoryQuery(query) {
    const cursor = nxHistoryPages[nxHistoryPages.length-1];
    if (cursor) query = query.or('created_at.lt.'+cursor.created_at+',and(created_at.eq.'+cursor.created_at+',id.lt.'+cursor.id+')');
    return query.order('created_at',{ascending:false}).order('id',{ascending:false}).limit(100);
}
async function nxNavigateHistory(dm,id,direction,last) {
    if(!chatMatches(dm,id)||nxHistoryRequest)return;
    const previous=nxHistoryPages.slice();
    if(direction==='older') {
        if(!last || !/^[0-9a-f-]{36}$/i.test(last.id) || !/^\d{4}-\d{2}-\d{2}T[0-9:.+Z-]+$/.test(last.created_at)) throw Error('Invalid history cursor.');
        nxHistoryPages.push({created_at:last.created_at,id:last.id});
    } else if(direction==='newest') nxHistoryPages=[null];
    else if(nxHistoryPages.length>1) nxHistoryPages.pop();
    const request={};
    nxHistoryRequest=request;
    nxUpdateChatJump();
    try { await (dm?loadDM(true):loadMessages(true)); }
    catch(e){if(nxHistoryRequest===request&&chatMatches(dm,id))nxHistoryPages=previous;throw e;}
    finally{if(nxHistoryRequest===request){nxHistoryRequest=null;nxUpdateChatJump();}}
}
function nxHistoryNavigation(h, rows, dm, id) {
    if (nxHistoryPages.length===1 && rows.length<100) return;
    const bar=el('div','nx-history-nav');
    const go=direction=>guarded(()=>nxNavigateHistory(dm,id,direction,rows.at(-1)));
    if(rows.length===100)bar.append(btn('Older messages',()=>go('older'),'ghost'));
    bar.append(el('span','muted','Page '+nxHistoryPages.length));
    if(nxHistoryPages.length>1)bar.append(btn('Newer messages',()=>go('newer'),'ghost'),btn('Latest',()=>go('newest'),'ghost'));
    h.append(bar);
}

const nxChatJump=btn('↓ Jump to latest',()=>guarded(async()=>{
    const chat=currentChat();
    if(!chat||nxHistoryRequest)return;
    const token=epoch, history=$('history');
    if(nxHistoryPages.length>1)await nxNavigateHistory(chat.dm,chat.id,'newest');
    if(token!==epoch||!chatMatches(chat.dm,chat.id))return;
    history.scrollTop=history.scrollHeight;
    if(document.activeElement===nxChatJump||document.activeElement===document.body)history.focus({preventScroll:true});
    nxUpdateChatJump();
    markChatRead();
}),'ghost nx-chat-jump');
const nxChatJumpSlot=el('div','nx-chat-jump-slot');
nxChatJumpSlot.append(nxChatJump);
$('history').after(nxChatJumpSlot);
$('history').tabIndex=-1;
nxChatJump.hidden=true;

function nxUpdateChatJump() {
    const h=$('history');
    nxChatJump.disabled=!!nxHistoryRequest;
    if(nxHistoryRequest)return;
    nxChatJump.hidden=$('chat').hidden||!currentChat()||
        (nxHistoryPages.length===1&&h.scrollHeight-h.scrollTop-h.clientHeight<=160);
}
$('history').addEventListener('scroll',nxUpdateChatJump,{passive:true});
new ResizeObserver(nxUpdateChatJump).observe($('history'));

let nxChatRender=null,nxChatLoading=null;
let nxChatNavigation = 0;
function resetChatActivity() {
    nxStopReading();
    if(typeof nxCancelDictation==='function')nxCancelDictation();
    nxChatRender=null;
    nxHistoryPages=[null];
    nxHistoryRequest=null;
    nxChatJump.hidden=true;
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
    t.textContent=names.length?names.slice(0,2).join(' and ')+(names.length>2?' and others':'')+(names.length===1?' is typing…':' are typing…'):'';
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
            if(text.length>nxMessageLimit()){dialogError('Message is too long.');return;}
            mentionDraft.set(alias,option.token);input.value=text;nxSaveAutoDraft(input);$('dialog').close();input.focus();input.setSelectionRange(start+added.length,start+added.length);sendChatTyping();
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
function nxMPlain(text,dm,cls='') {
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
function richMessage(text,dm,cls=''){return nxMFormat(text,dm,cls);}
function paintMentionCount(n) {
    mentionUnread=Math.max(0,Number(n)||0);const badge=$('nxMentionCount');badge.textContent=unreadLabel(mentionUnread);badge.hidden=!mentionUnread;
    $('nxInbox').setAttribute('aria-label',mentionUnread?`Mentions inbox, ${mentionUnread} unread`:'Mentions inbox');
}
async function refreshMentionCount(token=epoch) {
    try {const data=await rpc('nx_mentions_inbox',{p_limit:0});if(token===epoch&&user){const count=Math.max(0,Number(data?.unread)||0);if(nxLastMentionCount!==null&&count>nxLastMentionCount&&!document.hidden)nxMentionToast(count-nxLastMentionCount);nxLastMentionCount=count;paintMentionCount(count);}}
    catch(_) {if(token===epoch)paintMentionCount(0);}
}
function nxInboxCanNavigate(){
    if(nxHubHasDraft()||nxGroupBusy||$('nxGroupInput')?.value.trim()||nxGroupReply){dialogError('Finish or save your current message before switching conversations.');return false;}return true;
}
async function nxUnreadInbox(){
    if(!user)return;
    const uid=user.id,token=epoch,d=modal('Inbox'),root=el('div','nx-unread-directory');
    $('dialog').classList.add('nx-notification-dialog');
    d.append(el('p','muted','Unread direct messages, group chats and servers. Open a conversation to read it; no messages are marked read by this list.'),root);
    action(d,'Mentions',openMentionInbox);
    const valid=()=>user?.id===uid&&epoch===token&&root.isConnected&&$('dialog').open;
    const go=async(fn)=>{if(!valid()||!nxInboxCanNavigate())return;$('dialog').close();await fn();};
    const render=()=>{
        if(!valid())return;root.replaceChildren();
        const rows=[];
        for(const f of friends.filter(x=>x.state==='accepted')){const n=chatUnread.get(chatKey(true,f.id))||0;if(n)rows.push({name:friendProfile(f)?.username||'Friend',type:'Direct message',n,run:()=>openDM(f.id)});}
        for(const g of nxGroups.filter(x=>x.state==='joined'&&Number(x.unread)>0))rows.push({name:g.name,type:'Group conversation',n:Number(g.unread),run:()=>nxOpenGroup(g.id)});
        for(const s of servers.filter(x=>!x.suspended&&memberships.some(m=>m.server_id===x.id))){const n=chatUnread.get('server:'+s.id)||0;if(n)rows.push({name:s.name,type:'Server',n,run:()=>nxUnreadServer(s.id)});}
        rows.sort((x,y)=>y.n-x.n||x.name.localeCompare(y.name));
        if(!rows.length)root.append(el('p','muted','No unread conversations reported.'));
        for(const r of rows){const b=btn('',()=>guarded(()=>{if(!valid())return;return r.type==='Server'?r.run():go(r.run);},dialogError),'ghost nx-unread-row');const copy=el('span','nx-unread-copy');copy.append(el('strong','',r.name),el('small','muted',r.type));b.append(copy,el('span','nx-unread-pill',unreadLabel(r.n)));root.append(b);}
    };
    render();
    action(d,'Refresh unread counts',async()=>{await Promise.all([refreshChatCounts(token),nxRefreshGroups(token)]);render();});
}
async function nxUnreadServer(sid){
    if(!user||!memberships.some(m=>m.server_id===sid)||!nxInboxCanNavigate())return;
    const uid=user.id,token=epoch,d=modal('Unread channels'),root=el('div','nx-unread-directory');d.append(root);
    action(d,'Back to inbox',nxUnreadInbox);
    root.append(el('p','muted','Loading accessible channels…'));
    const rows=await unwrap(db.from('nx_channels').select('id,name,kind,archived').eq('server_id',sid).order('position'));
    if(uid!==user?.id||token!==epoch||!root.isConnected||!$('dialog').open)return;
    root.replaceChildren();
    for(const c of rows.filter(c=>!c.archived&&c.kind!=='voice'&&(chatUnread.get(chatKey(false,c.id))||0)>0)){
        const b=btn('',()=>guarded(async()=>{if(uid!==user?.id||token!==epoch||!root.isConnected||!nxInboxCanNavigate())return;$('dialog').close();await openServer(sid);if(view==='server'&&server===sid&&channels.some(x=>x.id===c.id))await activateChannel(c.id);},dialogError),'ghost nx-unread-row');
        b.append(el('strong','','# '+c.name),el('span','nx-unread-pill',unreadLabel(chatUnread.get(chatKey(false,c.id))||0)));root.append(b);
    }
    if(!root.children.length)root.append(el('p','muted','No unread accessible channels reported.'));
}
async function openMentionInbox() {
    const token=epoch,d=modal('Notifications'),list=el('div','nx-inbox-list nx-notification-list');
    $('dialog').classList.add('nx-notification-dialog');
    d.append(el('p','muted','Mentions from your accessible conversations · latest 50.'));action(d,'All unread conversations',nxUnreadInbox);d.append(list);list.append(el('p','muted','Loading…'));
    try {
        const data=await rpc('nx_mentions_inbox',{p_limit:50});
        if(token!==epoch||!list.isConnected||!$('dialog').open)return;
        paintMentionCount(data.unread);list.replaceChildren();
        const bar=el('div','nx-notification-bar'),tabs=el('div','nx-notification-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Notification filter');
        const unread=btn('Unread',()=>render(true),'ghost'),all=btn('All mentions',()=>render(false),'ghost');tabs.append(all,unread);bar.append(tabs);
        if(data.unread)bar.append(nxIconButton(btn('Mark all as read',()=>guarded(async()=>{await rpc('nx_mentions_read',{p_id:null});if(token===epoch&&list.isConnected&&$('dialog').open)await openMentionInbox();},dialogError),'ghost'),'check','Mark all as read'));
        list.before(bar);
        function render(onlyUnread){
        nxInboxUnreadOnly=onlyUnread;all.setAttribute('aria-pressed',String(!onlyUnread));unread.setAttribute('aria-pressed',String(onlyUnread));list.replaceChildren();
        const items=(data.items||[]).filter(item=>!onlyUnread||!item.read_at);
        if(!items.length){const empty=el('div','nx-discover-empty');empty.append(nxUiIcon('check'),el('h3','',onlyUnread?'All caught up':'No mentions yet'),el('p','muted','New mentions will appear here.'));list.append(empty);}
        for(const item of items) {
            const card=el('div','nx-inbox-item'+(item.read_at?'':' unread'));
            const head=el('div','nx-notification-heading');head.append(nxUiIcon('chat'),el('strong','',item.author+' mentioned you'));if(!item.read_at)head.append(el('span','nx-notification-dot'));card.append(head,el('small','muted',item.location+' · '+new Date(item.created_at).toLocaleString()));
            const actions=el('div','nx-inbox-actions');
            actions.append(btn('Open message',()=>guarded(async()=>{
                if(token!==epoch||!nxInboxCanNavigate())return;
                $('dialog').close();
                if(item.dm)await openDM(item.scope);else {if(server!==item.server_id||view!=='server')await openServer(item.server_id);if(view==='server'&&server===item.server_id&&channels.some(c=>c.id===item.scope))await activateChannel(item.scope);}
                if(!chatMatches(item.dm,item.scope)){notice('Conversation no longer available.');return;}
                await rpc('nx_mentions_read',{p_id:item.id});await refreshMentionCount(token);
                const target=$('nx-message-'+item.message_id);if(target){target.scrollIntoView({block:'center'});target.classList.add('nx-reply-highlight');setTimeout(()=>target.classList.remove('nx-reply-highlight'),1800);}else notice('This mention is older than the loaded message history.');
            }),'ghost'));
            if(!item.read_at)actions.append(nxIconButton(btn('Mark read',()=>guarded(async()=>{await rpc('nx_mentions_read',{p_id:item.id});if(token===epoch&&list.isConnected&&$('dialog').open)await openMentionInbox();},dialogError),'ghost'),'check','Mark read',true));
            card.append(actions);list.append(card);
        }
        }
        render(nxInboxUnreadOnly);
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
$('nxInbox').onclick=()=>guarded(nxUnreadInbox);

function stop() {
    nxCancelRecording();nxReleasePreview();if($('dialog').open)$('dialog').close();
    nxStopPresence(); resetChatActivity(); chatUnread.clear(); paintMentionCount(0);
    nxBackgroundFailures=0;nxBackgroundRetryAt=0;nxSetConnection('');
    voiceRelayCache = null;
    clearReply();
    leaveVoice(); $('nxCallEntry').hidden=true;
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
let nxMessageMax=2000;
function nxMessageLimit(){return nxMessageMax===10000?10000:2000;}
async function nxLoadMessageLimit(token){const [msg,file]=await Promise.allSettled([rpc('nx_message_limit',{}),rpc('nx_file_limit',{})]);if(token!==epoch||!user)return;nxMessageMax=msg.status==='fulfilled'&&Number(msg.value)===10000?10000:2000;NX_FILE_MAX=file.status==='fulfilled'&&Number(file.value)===8388608?8388608:4194304;$('message').maxLength=nxMessageMax;}
function clear() {
    nxNoticeReset();
    nxMessageMax=2000;NX_FILE_MAX=4194304;$('message').maxLength=2000;
    nxCancelMfaGate(); nxStopCaptions();
    nxDiscoverQuery='';nxDiscoverFilter='all';nxDiscoverSort='default';nxInboxUnreadOnly=false;
    nxResetServerExtras();
    nxCeoModeIds.clear();nxCeoGlobal=false;
    nxResetBadgePresentation();
    nxResetGroups();
    nxRosterReset();
    stop();
    epoch++;
    $('message').value='';clearMentionDraft();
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
    friendTab = 'all';friendQuery='';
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
async function showAccountBan(status) {
    await nxEnterRestricted(status);
}
async function start(session) {
    clear();
    if (!session?.user) {
        $('app').hidden = true;
        $('auth').hidden = false;
        return;
    }
    const token = epoch;
    try {
        session = await nxMfaBeforeStart(session,token);
        if(token!==epoch||!session?.user)return;
        user = session.user;
        const status = await rpc("nx_account_status", {});
        if (token !== epoch) return;
        if (status?.banned) { await showAccountBan(status); return; }
        me = await unwrap(db.from('profiles').select(PROFILE_FIELDS).eq('id', user.id).single());
        if (token !== epoch)
            return;
        await nxLoadMessageLimit(token);if(token!==epoch)return;
        $('auth').hidden = true;
        $('app').hidden = false;
        nxPaintIdentityName();
        await nxHeartbeat(true);
        if (token !== epoch) return;
        updateIdentity();
        $('platformBtn').hidden = !isPlatform();
        await refresh(true);
        if (token !== epoch)
            return;
        poll = setInterval(nxBackgroundRefresh, 5000);
        nxStartPresence();
        nxNoticePoll();
        nxOfferInviteLink();
        nxOfferTutorial();
        nxFlushInbox();
    }
    catch (e) {
        if (token === epoch) {
            $('app').hidden = true;
            $('auth').hidden = false;
            authError(e);
        }
    }
}
// Background sync never clears a user's action error or reloads a draft.
let nxBackgroundFailures=0,nxBackgroundRetryAt=0,nxBackgroundBusy=false;
function nxSetConnection(label){const node=$('connection');if(node.textContent!==label)node.textContent=label;}
async function nxBackgroundRefresh(immediate=false){
    if(!user||$('app').hidden||document.hidden||nxBackgroundBusy)return;
    if(navigator.onLine===false){nxSetConnection('Offline');return;}
    if(!immediate&&Date.now()<nxBackgroundRetryAt)return;
    const token=epoch;
    nxBackgroundBusy=true;
    try{await refresh(false);if(token===epoch){nxBackgroundFailures=0;nxBackgroundRetryAt=0;}}
    catch(e){if(token===epoch){
        nxBackgroundFailures++;
        nxBackgroundRetryAt=Date.now()+Math.min(30000,5000*2**Math.min(nxBackgroundFailures-1,3));
        nxSetConnection(navigator.onLine===false?'Offline':'Reconnecting…');
    }}finally{nxBackgroundBusy=false;}
}
async function refresh(force = false) {
    if (!user)
        return;
    if (refreshJob) {
        const waitingEpoch=epoch;
        if (force) {
            await refreshJob.catch(() => {
            });
            if (user&&waitingEpoch===epoch)
                return refresh(true);
        } else { await refreshJob; }
        return;
    }
    const token = epoch;
    const job = (async () => {
        const status = await rpc("nx_account_status", {});
        if (token !== epoch) return;
        if (status?.banned) { await showAccountBan(status); return; }
        const [s, m, friendsChanged, groupsChanged, modes, globalMode] = await Promise.all([unwrap(db.from('nx_servers').select('*').order('created_at').order('id')), unwrap(db.from('nx_members').select('server_id,role').eq('user_id', user.id).order('server_id')), refreshFriends(token), nxRefreshGroups(token),isPlatform()?rpc('nx_ceo_modes_list',{}).catch(()=>[]):Promise.resolve([]),rpc('nx_ceo_global_status',{}).catch(()=>false)]);
        // Counters need not delay navigation or conversation rendering.
        if(token===epoch) Promise.all([refreshChatCounts(token),refreshMentionCount(token)]).catch(()=>{});
        if (token !== epoch)
            return;
        const nextModes=new Set(Array.isArray(modes)?modes:[]);const modeChanged=(globalMode===true)!==nxCeoGlobal||nextModes.size!==nxCeoModeIds.size||[...nextModes].some(x=>!nxCeoModeIds.has(x));nxCeoModeIds=nextModes;nxCeoGlobal=globalMode===true;if(modeChanged){nxPaintIdentityName();nxRefreshBadgeVisibility();}
        const changed = modeChanged||JSON.stringify(s) !== JSON.stringify(servers) || JSON.stringify(m) !== JSON.stringify(memberships);
        servers = s;
        memberships = m;
        if (token !== epoch)
            return;
        if (server && (!memberships.some(x => x.server_id === server) || !servers.some(x => x.id === server && !x.suspended))) {
            await setView('home');
            return;
        }
        if (changed || force) drawRail();
        if (view === 'server')
            await loadServer(force);
        else {
            if (friendsChanged || groupsChanged || modeChanged || force) drawSidebar();
            if (view === 'group') {
                if (!nxCurrentGroup()) { if ($('dialog').open) $('dialog').close(); await setView('home'); notice('Group access ended.'); }
                else { $('title').textContent=nxCurrentGroup().name; await nxLoadGroup(false); }
            }
            else if (view === 'dm') {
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
            nxSetConnection(navigator.onLine===false?'Offline':'Connected');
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
        const mark=el('span','server-mark',initials); b.append(mark,el('span', 'nav-label server-label', featured ? 'Official' : s.name)); nxPaintServerArt(s,mark);
        b.classList.add('server-nav');
        b.dataset.nxServerId=s.id;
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
    for (const [id, active] of [['homeBtn', view === 'home' || view === 'dm' || view === 'group'], ['discoverBtn', view === 'discover'], ['platformBtn', view === 'platform']]) {
        const b = $(id);
        if(id==='homeBtn'){b.querySelector(':scope > .nx-unread-count')?.remove();chatCounter(b,'home');}
        b.classList.toggle('active', active);
        if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
}
async function setView(v) {
    nxCloseBadgeTip();
    nxRosterReset();
    if (v !== 'group') { nxGroupId=null; nxGroupReply=null; nxGroupRequest++; }
    resetChatActivity();
    clearReply();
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
    nxVoiceDock(); await drawMain();
}
async function openServer(id) {
    nxCloseBadgeTip();
    nxRosterReset();
    nxGroupReply=null; nxGroupRequest++;
    if (!memberships.some(m => m.server_id === id) || !servers.some(s => s.id === id && !s.suspended))
        return;
    resetChatActivity();
    stopReportFeed();
    clearReply();
    clearPendingUpload();
    $('message').value = '';
    if (realtime) {
        db.removeChannel(realtime);
        realtime = null;
    }
    loadSeq++;
    dmId = null;
    view = 'server';
    server = id;
    channel = null;
    nxVoiceDock();
    channels = [];
    people = [];
    resetCustomRoles();
    closeSidebar();
    drawRail();drawSidebar();
    $('main').hidden=true;$('chat').hidden=false;$('composer').hidden=true;$('history').replaceChildren(el('p','muted nx-loading-chat','Loading channels…'));$('title').textContent=selectedServer()?.name||'Server';
    await loadServer(true);
}
let nxServerSideStamp='';
let nxTimeoutData = null;
const nxArtCache = new Map();
function nxCurrentTimeout() { return nxTimeoutData?.server===server ? nxTimeoutData.status : null; }
function nxResetServerExtras() { nxTimeoutData=null; nxArtCache.clear(); }
function nxArtValid(value) {return typeof value==='string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value) && value.length<=240000;}
function nxArtImage(value,cls) {
    const image=el('img',cls); image.alt=''; image.decoding='async'; image.draggable=false; image.src=value; return image;
}
function nxGetServerArt(s) {
    const old=nxArtCache.get(s.id); if(old&&old.revision===s.nx_brand_rev) return old.promise;
    const revision=s.nx_brand_rev, token=epoch;
    const entry={revision,promise:null};
    entry.promise=rpc('nx_server_art_get',{p_server:s.id}).then(data=>{
        if(token!==epoch || nxArtCache.get(s.id)!==entry) return null;
        if(data?.revision!==revision) { nxArtCache.delete(s.id); return null; }
        return data;
    }).catch(()=>{if(nxArtCache.get(s.id)===entry)nxArtCache.delete(s.id);return null;});
    if(nxArtCache.size>=32)nxArtCache.delete(nxArtCache.keys().next().value);
    nxArtCache.set(s.id,entry);return entry.promise;
}
function nxPaintServerArt(s,mark,cover=null) {
    if(!s.nx_brand_rev)return;
    const token=epoch;
    nxGetServerArt(s).then(data=>{
        if(!data||token!==epoch||!mark.isConnected||servers.find(x=>x.id===s.id)?.nx_brand_rev!==s.nx_brand_rev)return;
        if(nxArtValid(data.icon))mark.replaceChildren(nxArtImage(data.icon,'nx-server-icon-image'));
        if(cover&&cover.isConnected&&nxArtValid(data.banner))cover.prepend(nxArtImage(data.banner,'nx-server-banner-image'));
    });
}
async function nxServerArtFile(file,banner) {
    if(!file || !['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error('Choose a JPEG, PNG or WebP image under 10 MB.');
    const img=await createImageBitmap(file);
    try {
        if(!img.width||!img.height)throw Error('Invalid image');
        const w=banner?960:192,h=banner?320:192,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
        const ctx=canvas.getContext('2d'),scale=Math.max(w/img.width,h/img.height);
        ctx.fillStyle='#20222c';ctx.fillRect(0,0,w,h);
        ctx.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale);
        const cap=banner?240000:80000;
        for(const q of [.84,.72,.58,.42,.28]){const data=canvas.toDataURL('image/jpeg',q);if(nxArtValid(data)&&data.length<=cap)return data;}
        throw Error('Image is too detailed. Choose a smaller image.');
    } finally {img.close();}
}
async function nxOpenServerArt(id) {
    if(!ownsCurrentServer(id))return;
    const d=modal('Server appearance'),panel=el('div','nx-server-art-panel');d.append(panel);
    panel.append(el('p','muted','Loading artwork…'));
    const initial=await rpc('nx_server_art_get',{p_server:id});
    if(!panel.isConnected||!ownsCurrentServer(id))return;
    panel.replaceChildren();
    const draft={icon:initial.icon||null,banner:initial.banner||null};
    let busy=0;
    const preview=el('div','nx-art-preview'), cover=el('div','nx-art-cover'), mark=el('div','nx-art-mark');
    const redraw=()=>{cover.replaceChildren();if(nxArtValid(draft.banner))cover.append(nxArtImage(draft.banner,'nx-server-banner-image'));mark.replaceChildren();if(nxArtValid(draft.icon))mark.append(nxArtImage(draft.icon,'nx-server-icon-image'));else mark.textContent=selectedServer()?.name?.slice(0,2).toUpperCase()||'N';cover.append(mark);};
    preview.append(cover,el('strong','',selectedServer()?.name||'Server'));panel.append(preview);redraw();
    const save=action(panel,'Save artwork',async()=>{
        if(busy||!ownsCurrentServer(id))throw Error('Finish loading the image first.');
        await rpc('nx_server_art_set',{p_server:id,p_icon:draft.icon,p_banner:draft.banner});
        nxArtCache.delete(id);$('dialog').close();await refresh(true);notice('Server artwork saved.');
    });
    for(const key of ['icon','banner']) {
        const row=el('div','nx-art-row'), input=el('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true;
        const name=key==='icon'?'server icon':'server banner';
        const pick=nxIconButton(btn('Choose '+name,()=>input.click(),'ghost'),'upload','Choose '+name);
        const remove=nxIconButton(btn('Remove '+name,()=>{draft[key]=null;redraw();},'ghost'),'trash','Remove '+name,true);
        input.onchange=async()=>{const file=input.files?.[0];if(!file)return;busy++;save.disabled=true;pick.disabled=true;remove.disabled=true;
            try{const value=await nxServerArtFile(file,key==='banner');if(panel.isConnected){draft[key]=value;redraw();}}
            catch(e){if(panel.isConnected)dialogError(e);}finally{busy--;save.disabled=busy>0;pick.disabled=false;remove.disabled=false;input.value='';}
        };
        row.append(pick,remove,input);panel.insertBefore(row,save);
    }
    panel.insertBefore(el('small','muted','Images are cropped to fit. Icon 192 × 192; banner 960 × 320.'),save);
}
function nxOpenTimeout(id,member) {
    if(server!==id||!manager())return;
    const d=modal('Timeout · '+(member.profiles?.username||member.username||'Member'));
    d.append(el('p','muted','Restricts sending and editing server messages and joining server voice. Direct messages and reading remain available.'));
    const select=el('select');select.setAttribute('aria-label','Timeout duration');
    for(const [value,label] of [[1,'1 minute'],[5,'5 minutes'],[10,'10 minutes'],[60,'1 hour'],[1440,'1 day'],[10080,'1 week'],[40320,'4 weeks'],[0,'Remove timeout']]){const opt=el('option','',label);opt.value=String(value);select.append(opt);}select.value='10';d.append(el('label','','Duration'),select);
    const reason=field(d,'Moderation reason','',300);
    action(d,'Apply timeout',async()=>{
        if(server!==id||!manager())throw Error('Server access changed.');
        if(reason.value.trim().length<3)throw Error('Enter a reason (at least 3 characters).');
        await rpc(nxCeoMode(id)?'nx_ceo_member_action':'nx_timeout_set',{p_server:id,p_user:member.user_id,p_minutes:Number(select.value),p_reason:reason.value.trim(),...(nxCeoMode(id)?{p_action:'timeout'}:{})});
        if(server===id&&manager()){await nxOpenTimeoutList(id);}else $('dialog').close();
    });
}
async function nxOpenTimeoutList(id) {
    if(server!==id||!manager())return;
    const d=modal('Active timeouts'), panel=el('div','nx-staff-list');d.append(panel);panel.append(el('p','muted','Loading…'));
    const rows=await rpc('nx_timeout_list',{p_server:id});
    if(!panel.isConnected||server!==id||!manager())return;
    panel.replaceChildren();if(!rows.length)panel.append(el('p','muted','No active timeouts.'));
    for(const r of rows){const card=el('article','nx-staff-entry');card.append(el('strong','',r.username),el('small','muted','Until '+new Date(r.until_at).toLocaleString()),el('p','',r.reason));
        card.append(nxIconButton(btn('Manage timeout',()=>nxOpenTimeout(id,r),'ghost'),'clock','Manage timeout'));panel.append(card);}
}
async function nxOpenServerAudit(id) {
    if(server!==id||!manager())return;
    const d=modal('Server audit log'),panel=el('div','nx-staff-list');d.append(el('p','muted','Recent moderation, role, channel access and server settings events.'),panel);
    let before=null,beforeId=null;const next=action(d,'Load older events',async()=>load());
    async function load(){
        const rows=await rpc('nx_server_audit',{p_server:id,p_before:before,p_before_id:beforeId});
        if(!panel.isConnected||server!==id||!manager())return;
        if(!rows.length&&!panel.children.length)panel.append(el('p','muted','No logged events.'));
        for(const r of rows){const card=el('article','nx-staff-entry');const description=String(r.action).replace('server '+id+' ','').replace(': '+id,'');
            card.append(el('strong','',description),el('small','muted',r.actor_name+' · '+new Date(r.created_at).toLocaleString()),el('small','muted','Target: '+r.target));panel.append(card);}
        if(rows.length){before=rows.at(-1).created_at;beforeId=rows.at(-1).id;}next.hidden=rows.length<50;
    }
    await load();
}

async function loadServer(force) {
    const id = server, token = epoch;
    const [c, p, custom, timeoutStatus, metadata] = await Promise.all([unwrap(db.from('nx_channels').select('*').eq('server_id', id).order('position').order('name')), unwrap(db.from('nx_members').select('user_id,role,profiles(' + PROFILE_FIELDS + ')').eq('server_id', id)), getCustomRoles(id), rpc('nx_timeout_status',{p_server:id}).catch(()=>null),rpc('nx_server_member_metadata',{p_server:id}).catch(()=>[])]);
    if (token !== epoch || view !== 'server' || id !== server)
        return;
    await nxApplyPresence(p.map(x => x.profiles).filter(Boolean), token);
    if (token !== epoch || view !== 'server' || id !== server) return;
    const previousCanPost = canPost(selectedChannel()), oldTimeout=nxCurrentTimeout();
    if(timeoutStatus!==null)nxTimeoutData={server:id,status:timeoutStatus?.until_at?timeoutStatus:null};
    const timeoutChanged=JSON.stringify(oldTimeout)!==JSON.stringify(nxCurrentTimeout());
    if(nxCurrentTimeout()&&voice?.kind==='server'&&voice.server===id)leaveVoice();
    channels = c;
    customRoleState = custom;
    const meta=new Map((Array.isArray(metadata)?metadata:[]).map(x=>[x.user_id,x]));people=p.map(person=>({...person,nickname:meta.get(person.user_id)?.nickname||'',moderating:meta.get(person.user_id)?.moderating===true,customRoles:customRolesFor(person.user_id)}));
    nxRefreshBadgeVisibility();
    nxRosterRefresh(force);
    const nextChannel = channels.some(x => x.id === channel) ? channel :
        (channels.find(x => x.name === 'general' && !x.archived) || channels.find(x => !x.archived))?.id || null;
    if (channel && channel !== nextChannel) {
        if(voice?.kind==='server'&&voice.server===server&&!channels.some(x=>x.id===voice.scope&&!x.archived))leaveVoice();
        if ($('dialog').open) $('dialog').close();
        notice('The previous channel is no longer available.');
    }
    const sideStamp=JSON.stringify([epoch,id,nextChannel,role(),selectedServer(),channels,people,customRoleState,nxCurrentTimeout()]);
    if(force||nxServerSideStamp!==sideStamp){nxServerSideStamp=sideStamp;drawSidebar();}
    if (force || channel !== nextChannel || timeoutChanged || previousCanPost !== canPost(selectedChannel()))
        await activateChannel(nextChannel);
    else if (selectedChannel()?.kind !== 'voice')
        await loadMessages(false);
    else if (selectedChannel()?.archived && nxVoiceMatches(voice,{kind:'server',scope:channel}))
        leaveVoice();
}
let nxRosterServer=null,nxRosterRows=[],nxRosterPending=null,nxRosterAt=0,nxRosterEpoch=-1,nxRosterError=false;
function nxRosterReset(){nxRosterServer=null;nxRosterRows=[];nxRosterPending=null;nxRosterAt=0;nxRosterEpoch=-1;nxRosterError=false;}
function nxRosterPaint(){
    if(view!=='server'||!server)return;
    const valid=nxRosterServer===server&&nxRosterEpoch===epoch;
    for(const host of document.querySelectorAll('[data-nx-voice-roster]')){
        const id=host.dataset.nxVoiceRoster;
        const rows=valid?nxRosterRows.filter(r=>r.channel_id===id):[];
        const preview=host.classList.contains('nx-roster-preview');
        const stamp=JSON.stringify([valid,rows,preview,nxRosterError]);if(host.dataset.stamp===stamp)continue;host.dataset.stamp=stamp;
        host.replaceChildren();
        if(preview)host.append(el('p','nx-roster-heading',!valid?(nxRosterError?'Voice activity unavailable':'Checking voice activity…'):rows.length?rows.length+' in voice':'Nobody in voice yet'));
        for(const r of rows){const profile=people.find(p=>p.user_id===r.user_id)?.profiles||{id:r.user_id,username:r.username||'Member'};const item=el('div','nx-roster-person');item.append(avatarNode(profile),el('span','',r.username||profile.username||'Member'));nxWearIdentity(item,r.user_id);host.append(item);}
        host.hidden=!preview&&!rows.length;
    }
}
async function nxRosterRefresh(force=false){
    if(!user||!db||view!=='server'||!server)return;
    const id=server,token=epoch;
    if(nxRosterPending?.id===id&&nxRosterPending.token===token)return;
    if(!force&&nxRosterServer===id&&nxRosterEpoch===token&&Date.now()-nxRosterAt<4000)return;
    const job={id,token};nxRosterPending=job;
    try{const data=await rpc('nx_voice_roster',{p_server:id});if(nxRosterPending!==job||epoch!==token||view!=='server'||server!==id)return;nxRosterError=false;nxRosterServer=id;nxRosterEpoch=token;nxRosterAt=Date.now();nxRosterRows=Array.isArray(data)?data.filter(r=>channels.some(c=>c.id===r.channel_id&&c.kind==='voice'&&!c.archived)):[];nxRosterPaint();}
    catch{if(nxRosterPending===job&&epoch===token&&view==='server'&&server===id){nxRosterError=true;nxRosterServer=null;nxRosterRows=[];nxRosterPaint();}}
    finally{if(nxRosterPending===job)nxRosterPending=null;}
}
function drawSidebar() {
    const label = view === 'server' ? 'Channels' : 'Messages';
    $('sidebarBtn').querySelector('.nav-label').textContent = label;
    $('sidebarBtn').setAttribute('aria-label', 'Open ' + label.toLowerCase());
    $('sidebarBtn').title = 'Open ' + label.toLowerCase();
    const b = $('sideBody');
    b.replaceChildren();
    nxPaintIdentityName();nxRefreshBadgeVisibility();
    $('sideSettings').hidden = view !== 'server' || role() !== 'owner';
    $('meRole').textContent = presenceLabel(displayPresence(me)) + (view==='server'&&role()?' · '+(nxCeoMode()?'CEO on duty':role()):'');
    if (view !== 'server') {
        drawFriendsSidebar(b);
        return;
    }
    $('sideTitle').textContent = selectedServer()?.name || 'Server';
    if(nxCeoMode()){const duty=el('section','nx-ceo-duty');duty.append(el('strong','',nxCeoGlobal?'CEO · Global moderation mode':'CEO · Server moderation mode'),el('small','muted','Actions audited'));if(nxCeoGlobal)duty.append(btn('Turn off global mode',nxCeoGlobalDialog,'ghost'));if(nxCeoModeIds.has(server))duty.append(btn('End server moderation',()=>nxCeoDutyDialog(server,false),'ghost'));b.append(duty);}
    const artServer=selectedServer();
    if(artServer?.nx_brand_rev){const cover=el('div','nx-side-art nx-art-cover'),mark=el('div','nx-art-mark',artServer.name.slice(0,2).toUpperCase());cover.append(mark);b.append(cover);nxPaintServerArt(artServer,mark,cover);}
    if(role()) b.append(nxIconButton(btn('Server tools',nxServerTools,'nav'),'gear','Server tools'));
    b.append(btn('◎  Members · ' + people.length, openMembers, 'nav'));if(role())b.append(nxIconButton(btn('Invite members',openInvite,'nav'),'invite','Invite members'));
    if(nxCurrentTimeout()) b.append(el('p','nx-timeout-note','Timed out until '+new Date(nxCurrentTimeout().until_at).toLocaleString()));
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
            row.dataset.nxChannelId=c.id;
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
            if(c.kind==='voice'&&!c.archived){const roster=el('div','nx-roster-list');roster.dataset.nxVoiceRoster=c.id;roster.hidden=true;b.append(roster);}
        }
    }
    nxRosterPaint();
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
    cover.append(ic); nxPaintServerArt(s,ic,cover);
    const body = el('div', 'nx-community-body');
    body.append(el('span', 'nx-community-meta', s.id === OFFICIAL_COMMUNITY ? 'Official Nexus community' : s.is_public ? 'Public server' : 'Private server'), el('h3', '', s.name), el('p', 'muted', s.description || 'A Nexus community'));
    d.append(cover, body);
    const joined = memberships.some(m => m.server_id === s.id);
    const actions=el('div','nx-community-actions');
    if(join&&!joined)actions.append(btn('Preview',()=>nxDiscoveryPreview(s.id),'ghost nx-discovery-preview'));
    const open=btn(joined?'Open server':'Join server',()=>guarded(async()=>{
        if(open.disabled||!user)return;
        const token=epoch, member=memberships.some(m=>m.server_id===s.id), dialogBody=$('dialogBody');
        const fromPreview=dialogBody.contains(open);
        open.disabled=true;
        try {
            if(!member){
                await rpc('nx_join_server',{p_server:s.id});
                if(token!==epoch)return;
                await refresh(true);
            }
            if(token!==epoch||!user)return;
            if(fromPreview){
                if(!open.isConnected||!$('dialog').open)return;
                $('dialog').close();
            }
            await openServer(s.id);
            if(!member&&token===epoch&&server===s.id)await nxOpenWelcome(s.id,{automatic:true}).catch(()=>{});
        }finally{open.disabled=false;}
    }),'primary');
    actions.append(open);
    body.append(actions);
    return d;
}

function nxDiscoveryPreview(id){
 const s=servers.find(x=>x.id===id&&x.is_public&&!x.suspended);if(!s)return;
 const d=modal('Community preview');d.append(tile(s,false));d.append(el('p','muted','Join this community to see its channels and members.'));
}
function nxDiscoveryCreatePanel(){
 const panel=el('section','nx-discover-create');panel.append(el('h2','','Join or create a server'));
 const cards=el('div','nx-discover-create-cards');
 for(const [title,detail,icon,fn] of [['Create a server','Set up channels for your community','plus',openCreate],['Join with an invite','Open a server with an invite link or code','invite',openJoin],['Import a server template','Bring channels and roles over from Discord','folder',nxOpenDiscordImport]]){
  const b=btn('',fn,'nx-discover-create-card');b.append(nxUiIcon(icon),el('strong','',title),el('small','muted',detail));cards.append(b);
 }
 panel.append(cards);return panel;
}
async function drawMain() {
    const m = $('main');
    $('chat').hidden = true;
    m.hidden = false;
    m.replaceChildren();
    $('title').textContent = view === 'discover' ? 'Discover communities' : view === 'platform' ? 'Platform moderation' : 'Home';
    if (view === 'group') { await nxDrawGroup(m); return; }
    if (view === 'home') {
        drawFriendsHome(m);
        return;
    }
    if (view === 'discover') {
        const hero=el('section','nx-discovery-hero');hero.append(el('h1','','Find your community'),el('p','muted','Explore public Nexus servers by name or interest.'));m.append(hero,nxDiscoveryCreatePanel());
        const controls=el('div','nx-discover-controls');
        const search = el('input');
        search.id='discoverSearch';search.type='search';search.placeholder='Search public servers';search.value=nxDiscoverQuery;search.setAttribute('aria-label','Search public servers');
        const filter=el('select'),sort=el('select');filter.setAttribute('aria-label','Filter communities');sort.setAttribute('aria-label','Sort communities');
        for(const [value,label] of [['all','All communities'],['joined','Joined'],['new','Not joined']]){const o=el('option','',label);o.value=value;filter.append(o);}
        for(const [value,label] of [['default','Default order'],['az','Name A–Z'],['za','Name Z–A'],['newest','Newest communities']]){const o=el('option','',label);o.value=value;sort.append(o);}
        filter.value=nxDiscoverFilter;sort.value=nxDiscoverSort;
        controls.append(search,filter,sort);m.append(controls);
        const count=el('p','muted nx-discover-count');count.setAttribute('role','status');
        const clearFilters=btn('Clear filters',()=>{
            search.value='';filter.value='all';sort.value='default';
            search.focus();render();
        },'ghost');
        const summary=el('div','nx-discover-summary');summary.append(count,clearFilters);m.append(summary);
        const g=el('div','grid nx-discover-grid');m.append(g);
        const render=()=>{
            nxDiscoverQuery=search.value;nxDiscoverFilter=filter.value;nxDiscoverSort=sort.value;
            const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
            const joined=new Set(memberships.map(x=>x.server_id));
            const rows=servers.filter(s=>{
                const text=(s.name+' '+(s.description||'')).toLowerCase();
                return s.is_public&&!s.suspended&&terms.every(term=>text.includes(term))&&
                    (filter.value==='all'||joined.has(s.id)===(filter.value==='joined'));
            });
            if(sort.value!=='default')rows.sort((a,b)=>sort.value==='newest'?String(b.created_at||'').localeCompare(String(a.created_at||''))||a.name.localeCompare(b.name):sort.value==='az'?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
            const filtersOn=!!terms.length||filter.value!=='all'||sort.value!=='default';
            clearFilters.hidden=!filtersOn;
            const stamp=JSON.stringify([filtersOn,rows.map(s=>[s.id,s.name,s.description,s.nx_brand_rev,joined.has(s.id)])]);
            const label=rows.length+' '+(rows.length===1?'community':'communities');
            if(count.textContent!==label)count.textContent=label;
            if(g.dataset.stamp===stamp)return;g.dataset.stamp=stamp;g.replaceChildren();
            for(const s of rows)g.append(tile(s,true));
            if(!rows.length){const empty=el('div','nx-discover-empty');empty.append(nxUiIcon('eye'),el('h2','',filtersOn?'No matching communities':'No public communities yet'),el('p','muted',filtersOn?'Try another search or clear your filters.':'You can create a server or join one with an invite above.'));g.append(empty);}
        };
        search.oninput=render;filter.onchange=render;sort.onchange=render;render();
        return;
    }
    if (view === 'platform' && isPlatform()) {
        const title = el('div','nx-admin-heading');
        title.append(el('div','nx-admin-kicker','NEXUS / TRUST & SAFETY'),el('h1','','CEO dashboard'),el('p','muted','Manage accounts, communities and reported content. Moderation joins are visible to server members.'));
        const ceo=el('div','nx-ceo-console');ceo.append(avatarNode(me,true),el('strong','',me.username || 'Member'),el('span','nx-ceo-badge','CEO'),btn('Exclusive styles',nxOpenCosmetics,'ghost'),btn('Account security',nxAccountSecurity,'ghost'),btn('Deletion requests',()=>guarded(nxOpenDeletionQueue),'ghost'),btn('Social reports',nxSocialReports,'ghost'));title.append(ceo);const global=el('section','nx-ceo-duty'),globalStatus=el('strong','','Global CEO mode'),globalButton=btn('Enable global CEO mode',nxCeoGlobalDialog,'primary');globalStatus.id='nxGlobalCeoStatus';globalButton.id='nxGlobalCeoButton';global.append(globalStatus,el('p','muted','Enable moderation across your existing memberships without joining servers or clearing existing restrictions. Force Join remains a separate audited action.'),globalButton);title.append(global);
        const head = el('div', 'platform-head');
        const chip = el('span', 'live-chip', 'Connecting report feed'); chip.id = 'reportConnection';
        head.append(chip);
        const overview=el('div','nx-admin-stats');
        for(const [label,value] of [['Communities',servers.length],['Public',servers.filter(s=>s.is_public&&!s.suspended).length],['Suspended',servers.filter(s=>s.suspended).length]]){
            const card=el('div','nx-admin-stat'), count=el('strong','',String(value));count.dataset.adminCount=label;card.append(el('small','muted',label),count);overview.append(card);
        }
        const tabs=el('div','nx-admin-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Administration views');
        const directory=el('section','nx-admin-pane'), reports=el('section','nx-admin-pane');
        const dirHead=el('div','nx-admin-pane-head');dirHead.append(el('h2','','Server directory'),nxIconButton(btn('Join by server ID',openPlatformJoin,'ghost'),'plus','Join by server ID'));
        const search=el('input');search.id='nxPlatformSearch';search.placeholder='Search name or server ID';search.setAttribute('aria-label','Search server directory');search.oninput=renderPlatformDirectory;
        const filter=el('select');filter.id='nxPlatformFilter';filter.setAttribute('aria-label','Filter server directory');for(const [value,label] of [['active','Active servers'],['suspended','Suspended servers'],['all','All servers'],['public','Public servers'],['private','Private servers']]){const o=el('option','',label);o.value=value;filter.append(o);}filter.onchange=renderPlatformDirectory;
        const sort=el('select');sort.id='nxPlatformSort';sort.setAttribute('aria-label','Sort server directory');for(const [value,label] of [['new','Newest first'],['az','Name A–Z'],['za','Name Z–A']]){const o=el('option','',label);o.value=value;sort.append(o);}sort.onchange=renderPlatformDirectory;
        const tools=el('div','nx-ceo-directory-controls');tools.append(search,filter,sort);const result=el('p','muted');result.id='nxPlatformResult';result.setAttribute('role','status');
        const g=el('div','grid');g.id='platformDirectory';directory.append(dirHead,tools,result,g);
        const list=el('div');list.id='platformReports';reports.append(el('h2','','Message and user reports'),list);
        const show=(key)=>{directory.hidden=key!=='servers';reports.hidden=key!=='reports';for(const b of tabs.querySelectorAll('[data-pane]')){const on=b.dataset.pane===key;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}};
        for(const [key,label,icon] of [['servers','Servers','people'],['reports','Guardian','report']]){const b=nxIconButton(btn(label,()=>show(key),'nx-admin-tab'),icon,label);b.dataset.pane=key;tabs.append(b);}
        tabs.append(nxIconButton(btn('Developer reviews',()=>nxDeveloperStudio('review'),'nx-admin-tab'),'folder','Review bot submissions'),nxIconButton(btn('Staff management',()=>guarded(nxOpenStaffManagement,dialogError),'nx-admin-tab'),'people','Manage support staff'),nxIconButton(btn('Case review',()=>guarded(()=>nxOpenSafetyQueue(),dialogError),'nx-admin-tab'),'report','Review and revoke moderation cases'),nxIconButton(btn('Accounts',()=>openPlatformUsers(),'nx-admin-tab'),'people','Manage platform accounts'),nxIconButton(btn('Support queue',()=>guarded(()=>nxOpenSupport(true),dialogError),'nx-admin-tab'),'report','Support queue'),nxIconButton(btn('Platform audit',()=>guarded(()=>nxOpenPlatformAudit(),dialogError),'nx-admin-tab'),'clock','Platform audit'));
        m.append(title,head,overview,tabs,directory,reports);show('servers');renderPlatformDirectory();
        bindPlatformReports();
        await renderPlatformReports(list);
        return;
    }
}
function renderPlatformDirectory() {
    const g = $('platformDirectory');
    if (!g || !isPlatform())
        return;
    g.replaceChildren();const gs=$('nxGlobalCeoStatus'),gb=$('nxGlobalCeoButton');if(gs)gs.textContent='Global CEO mode · '+(nxCeoGlobal?'ON':'OFF');if(gb){gb.textContent=nxCeoGlobal?'Disable global CEO mode':'Enable global CEO mode';gb.setAttribute('aria-pressed',String(nxCeoGlobal));}
    const counts={Communities:servers.length,Public:servers.filter(s=>s.is_public&&!s.suspended).length,Suspended:servers.filter(s=>s.suspended).length};
    for(const count of document.querySelectorAll('#main [data-admin-count]'))count.textContent=String(counts[count.dataset.adminCount]??0);
    const query=($('nxPlatformSearch')?.value||'').trim().toLowerCase();
    const filter=$('nxPlatformFilter')?.value||'active',sort=$('nxPlatformSort')?.value||'new';
    const rows=servers.filter(s=>(filter==='all'||(filter==='active'&&!s.suspended)||(filter==='suspended'&&s.suspended)||(filter==='public'&&!s.suspended&&s.is_public)||(filter==='private'&&!s.suspended&&!s.is_public))&&(!query||[s.name,s.description,s.id].some(v=>String(v||'').toLowerCase().includes(query))));
    rows.sort((a,b)=>sort==='az'?a.name.localeCompare(b.name):sort==='za'?b.name.localeCompare(a.name):String(b.created_at||'').localeCompare(String(a.created_at||''))||a.name.localeCompare(b.name));
    const result=$('nxPlatformResult');if(result)result.textContent=rows.length+' shown · '+servers.filter(s=>s.suspended).length+' suspended in total';
    for (const s of rows) {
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
            const joined=memberships.some(m=>m.server_id===s.id),duty=nxCeoMode(s.id);
            if(joined)actions.append(btn('Open server',()=>guarded(()=>openServer(s.id)),'ghost'));
            if(duty)head.append(el('span','nx-ceo-duty-badge',nxCeoModeIds.has(s.id)?'Server moderation duty':'Global CEO duty'));
            if(nxCeoModeIds.has(s.id))actions.append(btn('End server moderation',()=>nxCeoDutyDialog(s.id,false),'ghost'));
            actions.append(btn('Force join for moderation',()=>nxCeoDutyDialog(s.id,true),'primary'));
        }
        actions.append(btn(s.suspended ? 'Restore server' : 'Suspend server', () => openServerAction(s), 'danger'));
        if(s.id!==OFFICIAL_COMMUNITY)actions.append(btn('Permanently delete',()=>nxCeoDeleteDialog(s),'danger nx-ceo-delete-button'));
        else d.append(el('small','muted','Official community · protected from permanent deletion'));
        d.append(actions);
        g.append(d);
    }
    if (!g.children.length)
        g.append(el('p', 'muted', 'No matching servers.'));
}
function nxCeoGlobalDialog(){
    if(!isPlatform())return;
    const uid=user.id,token=epoch,enabled=!nxCeoGlobal,d=modal(enabled?'Enable global CEO mode':'Disable global CEO mode');
    d.append(el('p','muted',enabled?'Activate CEO moderation for existing server memberships and display official badges globally. No server is joined, and existing bans or timeouts are not removed.':'Return to ordinary member permissions except in separately activated server moderation sessions.'));
    const reason=field(d,'Moderation reason','',300);
    action(d,enabled?'Enable global CEO mode':'Disable global CEO mode',async()=>{
        if(uid!==user?.id||token!==epoch||!isPlatform()||!reason.isConnected)return;
        const why=reason.value.trim();if(why.length<3)throw Error('Enter a reason (at least 3 characters).');
        if(nxHubHasDraft())throw Error('Finish or save your current draft before switching.');
        await rpc('nx_ceo_global_set',{p_enabled:enabled,p_reason:why});
        if(uid!==user?.id||token!==epoch)return;$('dialog').close();await refresh(true);notice(enabled?'Global CEO mode enabled.':'Global CEO mode disabled.');
    });
}
function nxCeoDutyDialog(id,enabled){
    if(!isPlatform())return;
    const uid=user.id,token=epoch,d=modal(enabled?'Force join for moderation':'End server moderation mode'),root=el('section','nx-ceo-duty');d.append(root);
    const valid=()=>root.isConnected&&$('dialog').open&&uid===user?.id&&epoch===token&&isPlatform();
    root.append(el('strong','',servers.find(s=>s.id===id)?.name||'Server'),el('p','muted',enabled?'Your visible CEO account will have server moderation authority. Existing server bans and timeouts on your account are cleared. The server owner retains ownership.':'Your previous membership role stays unchanged. Local staff can moderate your account again under the usual rules. Previous bans and timeouts are not reinstated. Global CEO mode, if enabled, remains active.'));
    const reason=field(root,'Moderation reason','',300);
    action(root,enabled?'Enter moderation mode':'Return to ordinary membership',async()=>{
        if(!valid())return;const why=reason.value.trim();if(why.length<3)throw Error('Enter a reason (at least 3 characters).');
        if(nxHubHasDraft())throw Error('Finish or save your current draft before switching.');
        await rpc('nx_ceo_mode_set',{p_server:id,p_enabled:enabled,p_reason:why});
        if(!valid())return;$('dialog').close();await refresh(true);if(user?.id===uid&&epoch===token){if(enabled)await openServer(id);notice(enabled?'CEO moderation mode enabled.':'Moderation mode ended.');}
    });
}
function openPlatformJoin() {
    if (!isPlatform())
        return;
    const d = modal('Join by server ID');
    d.append(el('p','muted','Enter an explicit, visible CEO moderation session. Your original membership role is retained. Existing bans and timeouts on your account will be cleared.'));
    const id=field(d,'Server ID','',36),reason=field(d,'Moderation reason','',300);
    action(d,'Join for moderation',async()=>{if(!isPlatform())return;const why=reason.value.trim();if(why.length<3)throw Error('Enter a reason.');if(nxHubHasDraft())throw Error('Finish your current draft first.');const sid=await rpc('nx_ceo_mode_set',{p_server:id.value.trim(),p_enabled:true,p_reason:why});$('dialog').close();await refresh(true);if(isPlatform())await openServer(sid);});
}
function nxOwnDeleteDialog(){
    const s=selectedServer();if(!s||!ownsCurrentServer(s.id)||s.id===OFFICIAL_COMMUNITY)return;
    const uid=user.id,token=epoch,d=modal('Delete your server'),root=el('section','nx-ceo-delete-confirm');d.append(root);
    const valid=()=>root.isConnected&&$('dialog').open&&epoch===token&&user?.id===uid&&ownsCurrentServer(s.id);
    root.append(el('h3','',s.name),el('p','muted','Permanently remove this server, its channels, messages, memberships and related community data. This cannot be undone in Nexus. Servers with retained moderation reports are protected; contact Nexus support if deletion is blocked.'));
    const id=el('input');id.value=s.id;id.readOnly=true;id.setAttribute('aria-label','Server ID to confirm');root.append(id);
    action(root,'Copy server ID',async()=>{if(!valid())return;try{await navigator.clipboard.writeText(s.id);dialogError('Server ID copied.');}catch{id.select();dialogError('Select and copy the ID manually.');}});
    const confirmation=field(root,'Type or paste the exact server ID','',36);
    const remove=action(root,'Delete permanently',async()=>{
        if(!valid()||confirmation.value!==s.id)return;
        if(!confirm('Permanently delete '+s.name+'? This cannot be undone.'))return;
        await rpc('nx_delete_own_server',{p_server:s.id,p_confirmation:confirmation.value,p_reason:'Owner requested deletion'});
        if(user?.id!==uid||epoch!==token)return;
        if(voice?.server===s.id)leaveVoice();
        if(valid())$('dialog').close();
        servers=servers.filter(x=>x.id!==s.id);memberships=memberships.filter(x=>x.server_id!==s.id);
        if(view==='server'&&server===s.id)await setView('home');else drawRail();
        notice('Your server has been permanently deleted.');await refresh(true);
    });
    remove.classList.add('danger','nx-destructive','nx-ceo-delete-button');
    const sync=()=>remove.disabled=confirmation.value!==s.id;confirmation.addEventListener('input',sync);sync();
}
function nxCeoDeleteDialog(s){
    if(!isPlatform()||s.id===OFFICIAL_COMMUNITY)return;
    const uid=user.id,token=epoch,d=modal('Permanently delete server'),root=el('section','nx-ceo-delete-confirm');d.append(root);
    const valid=()=>root.isConnected&&$('dialog').open&&epoch===token&&user?.id===uid&&isPlatform();
    root.append(el('h3','',s.name),el('p','muted','This cannot be undone in Nexus. The server, channels, messages, memberships and related community data will be removed. Servers with retained moderation reports cannot be deleted. A deletion audit entry is retained.'));
    const id=el('input');id.value=s.id;id.readOnly=true;id.setAttribute('aria-label','Server ID to confirm');root.append(id);
    action(root,'Copy server ID',async()=>{if(!valid())return;try{await navigator.clipboard.writeText(s.id);dialogError('Server ID copied.');}catch{id.select();dialogError('Select and copy the ID manually.');}});
    const confirmation=field(root,'Type or paste the exact server ID','',36),reason=field(root,'Deletion reason','',300);
    const remove=action(root,'Delete permanently',async()=>{
        if(!valid()||confirmation.value!==s.id||reason.value.trim().length<3)return;
        if(!confirm('Permanently delete '+s.name+'? This cannot be undone.'))return;
        await rpc('nx_platform_delete_server',{p_server:s.id,p_confirmation:confirmation.value,p_reason:reason.value.trim()});
        if(!valid())return;
        $('dialog').close();servers=servers.filter(x=>x.id!==s.id);memberships=memberships.filter(x=>x.server_id!==s.id);drawRail();renderPlatformDirectory();notice('Server permanently deleted.');
        await refresh(true);
    });
    remove.classList.add('danger','nx-destructive','nx-ceo-delete-button');
    const sync=()=>remove.disabled=confirmation.value!==s.id||reason.value.trim().length<3;confirmation.addEventListener('input',sync);reason.addEventListener('input',sync);sync();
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
    const rows = [...messages.map(r => ({ ...r, type: 'server' })), ...users.map(r => ({ ...r, type: 'user' }))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
    nxGuardianRenderReportQueue(list,rows,()=>renderPlatformReports(list));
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
    return !nxCurrentTimeout() && nxCanPostFor(c, role(), customRolesFor(user?.id).map(r => r.id));
}
// Coalesce bursts while guaranteeing an extra read after an in-flight history request.
function nxRealtimeCatchup(current,load,getPending){
    let dirty=false,running=false,timer=null;
    async function drain(){
        timer=null;
        if(!current()||running||!dirty)return;
        running=true;dirty=false;
        try{
            const pending=getPending();
            if(pending)await pending.catch(()=>{});
            if(current())await load();
        }catch(e){if(current())nxSetConnection(navigator.onLine===false?'Offline':'Reconnecting…');}
        finally{running=false;if(dirty&&current())schedule();}
    }
    function schedule(){
        if(!current())return;
        dirty=true;
        if(!running&&timer===null)timer=setTimeout(drain,120);
    }
    return schedule;
}
async function activateChannel(id) {
    if (view !== 'server')
        return;
    const navigation = ++nxChatNavigation, token = epoch;
    const current = () => token === epoch && navigation === nxChatNavigation && chatMatches(false, id);
    resetChatActivity();
    const switching=channel!==id;
    if(switching){clearPendingUpload();clearMentionDraft();$('message').value='';}
    channel = id;
    nxVoiceDock();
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
    if(switching&&allowed)nxRestoreAutoDraft({kind:'server',scope:id},$('message'));
    $('nxMention').disabled = !allowed;
    $('sendBtn').disabled = !allowed;
    $('attachBtn').disabled = !allowed;
    if(!allowed && (nxFileDraft||nxRecording))clearPendingUpload();
    $('message').placeholder = allowed ? 'Message #' + c.name : nxCurrentTimeout() ? 'You are timed out in this server' : c?.kind === 'rules' ? 'Only staff can post rules' : c?.nx_read_only ? 'Posting restricted to selected roles' : 'Channel unavailable';
    if (!c) {
        $('history').append(el('p', 'muted', 'No available channels.'));
        return;
    }
    if (c.kind === 'voice') {
        drawVoice();
        return;
    }
    $('history').append(el('p','muted nx-loading-chat','Loading messages…'));
    const catchup=nxRealtimeCatchup(current,()=>loadMessages(false),()=>nxChatLoading?.promise);
    realtime = db.channel('nx-' + id + '-' + crypto.randomUUID()).on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'nx_messages', filter: 'channel_id=eq.' + id
    },catchup).subscribe(status=>{if(status==='SUBSCRIBED')catchup();});
    await loadMessages(true);
}
function messageTimestamp(r) {
    const date = new Date(r.created_at);
    const t = el('small', 'nx-message-time', date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + (r.edited_at ? ' · edited' : ''));
    t.title = date.toLocaleString() + (r.edited_at ? ' · edited' : '');
    t.setAttribute('aria-label', t.title);
    return t;
}
// Group only nearby plain messages by the same author. Keep each message ID and action menu.
function nxConsecutiveMessage(previous,current,authorKey){
    if(!previous||!current||previous[authorKey]!==current[authorKey]||!current[authorKey])return false;
    if(current.reply_to||current.reply_body||previous.reply_to||previous.reply_body||current.forwarded||previous.forwarded||current.attachment||current.image_data||previous.attachment||previous.image_data)return false;
    const before=new Date(previous.created_at),after=new Date(current.created_at),delta=after-before;
    return before.toDateString()===after.toDateString()&&delta>=0&&delta<=5*60*1000;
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
// Render text as soon as the history request resolves; decorate independently.
function nxChatPaintPlan(rows,dm,id,force) {
    const profiles=dm?[me,friendProfile(friends.find(f=>f.id===id))]:people.map(p=>[p.user_id,p.role,p.profiles,p.nickname,p.moderating]);
    const stamp=JSON.stringify([epoch,dm,id,nxHistoryPages,rows,profiles,dm?null:selectedChannel()]);
    const same=!force&&nxChatRender?.stamp===stamp;
    if(!same)nxChatRender={stamp,activity:null,quotes:null};
    return !same;
}
function nxLocalQuotes(rows){const items=new Map(rows.map(r=>[r.id,r]));return {items,loaded:new Set(items.keys())};}
function nxPatchChatDecorations(rows,dm,id,quotes,activity,latest){
    const state=nxChatRender;if(!state)return;
    const h=$('history'),near=nxHistoryPages.length===1&&h.scrollHeight-h.scrollTop-h.clientHeight<100;
    const quoteStamp=JSON.stringify([...quotes.items].filter(([key])=>!quotes.loaded.has(key)));
    const activityStamp=JSON.stringify([activity?.pins||[],activity?.reactions||[]]);
    const patchQuotes=state.quotes!==quoteStamp,patchActivity=state.activity!==activityStamp;
    if(patchQuotes||patchActivity)for(const r of rows){
        const body=$('nx-message-'+r.id)?.querySelector('.body');if(!body)continue;
        if(patchQuotes&&r.reply_to&&!quotes.loaded.has(r.reply_to)){
            const old=body.querySelector(':scope > .nx-reply-quote');
            if(old){const temp=el('div');appendReplyQuote(temp,r,quotes,dm);if(temp.firstChild)old.replaceWith(temp.firstChild);}
        }
        if(patchActivity){for(const n of body.querySelectorAll(':scope > .nx-pinned-label, :scope > .nx-reactions'))n.remove();appendChatExtras(body,r,dm,id,activity);}
    }
    if(near&&(patchQuotes||patchActivity))h.scrollTop=h.scrollHeight;
    nxUpdateChatJump();
    state.quotes=quoteStamp;state.activity=activityStamp;showChatActivity(dm,id,activity,latest);
}
async function loadMessages(force) {
    const id = channel, token = epoch;
    if (!id || view !== 'server' || selectedChannel()?.kind === 'voice')
        return;
    const key=epoch+':server:'+id+':'+JSON.stringify(nxHistoryPages);
    if(!force&&nxChatLoading?.key===key)return nxChatLoading.promise;
    const seq=++loadSeq, job={key,promise:null};
    const run=async()=>{
    const rows = await unwrap(nxHistoryQuery(db.from('nx_messages').select('id,user_id,body,image_data,created_at,edited_at,reply_to,forwarded,attachment').eq('channel_id', id)));
    if (token !== epoch || seq !== loadSeq || id !== channel || view !== 'server')
        return;
    const decorations=Promise.all([replyQuotes(rows,false,id),readChatActivity(false,id,rows)]);
    const quotes=nxLocalQuotes(rows),activity=null;
    const latest=nxHistoryPages.length===1?rows[0]:null;
    if (token !== epoch || seq !== loadSeq || id !== channel || view !== 'server') return;
    if(nxChatPaintPlan(rows,false,id,force)){
    const h = $('history'), near = h.scrollHeight - h.scrollTop - h.clientHeight < 100;
    h.replaceChildren();
    if (selectedChannel()?.kind === 'rules')
        h.append(el('div', 'rules-banner', 'Rules channel · Only server owners and administrators can post.'));
    if (selectedChannel()?.nx_private) h.append(el('div', 'rules-banner', 'Private channel · Access restricted by server roles. Server owners and administrators can view it.'));
    if (selectedChannel()?.nx_read_only) h.append(el('div', 'rules-banner', 'Restricted posting · Only staff and selected posting roles can send messages.'));
    if (!rows.length)
        h.append(el('p', 'muted', 'This is the beginning of #' + (selectedChannel()?.name || 'chat') + '. Say hello!'));
    nxHistoryNavigation(h,rows,false,id);
    let previousDay = null, previousMessage = null;
    for (const r of rows.slice().reverse()) {
        previousDay = appendMessageDay(h, r.created_at, previousDay);
        const person = people.find(p => p.user_id === r.user_id), profile = person?.profiles;
        const n=nxServerDisplayName(r.user_id,profile?.username||'Former member');
        const d = el('article', 'message'), body = el('div', 'body'), head = el('div');
        head.append(btn(n, () => profile && openProfile(profile, person.role), 'profile-link'));
        if(r.user_id===PLATFORM_OWNER)head.append(nxCeoMarker(r.user_id,server));
        if(profile?.id)head.append(nxCompactBadges(profile.id,server));
        head.append(messageTimestamp(r));
        d.id = 'nx-message-' + r.id;
        d.classList.toggle('nx-message-own',r.user_id===user.id);
        d.classList.toggle('nx-message-continuation',nxConsecutiveMessage(previousMessage,r,'user_id'));previousMessage=r;head.classList.add('nx-message-authorline');
        body.append(head);
        if(r.forwarded)body.append(el('div','nx-forward-label','↪ Forwarded message'));
        appendReplyQuote(body, r, quotes, false);
        if (r.body && r.body !== '[image]' && !(r.attachment && r.body === '[attachment]'))
            body.append(nxHubParse(r.body)?nxHubMessageCard(nxHubParse(r.body)):richMessage(r.body, false, r.image_data ? 'message-caption' : ''));
        if (r.image_data) {
            const img = el('img', 'message-image');
            img.src = r.image_data;
            img.alt = r.image_data.startsWith('data:image/gif;') ? 'Animated GIF' : 'Uploaded image';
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
        if (profile) nxInteractiveAvatar(av,()=>openProfile(profile,person.role),n);
        nxAppendFile(body,r,false,id);
        appendChatExtras(body,r,false,id,activity);
        d.append(av, body, messageMenu(r, false));
        h.append(d);
    }
    if (force || near) h.scrollTop = h.scrollHeight;
    nxUpdateChatJump();
    }
    const stillCurrent=()=>token===epoch&&seq===loadSeq&&chatMatches(false,id);
    const extras=nxMEnhanceRows(rows,'server',id,stillCurrent);
    const [resolvedQuotes,resolvedActivity]=await decorations;
    if(stillCurrent())nxPatchChatDecorations(rows,false,id,resolvedQuotes,resolvedActivity,latest);
    await extras;
    };
    nxChatLoading=job;job.promise=run();
    try{await job.promise;}finally{if(nxChatLoading===job)nxChatLoading=null;}
}
$('composer').onsubmit = e => {
    e.preventDefault();
    if (uploadProcessing || nxFileSending || nxRecording) {
        notice('Attachment or recording is still processing.');
        return;
    }
    if (view === 'dm') {
        sendDM();
        return;
    }
    if (!channel || !canPost(selectedChannel()) || $('sendBtn').disabled)
        return;
    const uid=user?.id,token=epoch,submitted=$('message').value;
    const id = channel, raw = encodeMentionDraft($('message').value.trim()), image_data = pendingImageData, draft = nxFileDraft, body = raw || (draft ? '[attachment]' : image_data ? '[image]' : '');
    if (!body && !image_data && !draft)
        return;
    if(body.length>nxMessageLimit()){notice('Message is too long after adding mentions (maximum '+nxMessageLimit().toLocaleString()+' characters).');return;}
    $('sendBtn').disabled = true;
    guarded(async () => {
        try {
            if(draft) await nxSendAttachment(draft,false,id,raw,selectedReply(false,id));
            else await unwrap(db.from('nx_messages').insert({ channel_id: id, body, image_data, reply_to: selectedReply(false, id) }));
            nxForgetAutoDraft(uid,{kind:'server',scope:id},submitted);
            if (token===epoch&&uid===user?.id&&view==='server'&&channel === id) {
                if($('message').value===submitted)$('message').value = '';
                clearMentionDraft();
                sendChatTyping();
                clearReply();
                clearPendingUpload();
                nxHistoryPages=[null];
                await loadMessages(true);
            }
        }
        finally {
            if(token===epoch&&uid===user?.id&&view==='server'&&channel===id)$('sendBtn').disabled = !canPost(selectedChannel());
        }
    });
};
function modal(title) {
    if(typeof nxCancelDictation==='function')nxCancelDictation();
    nxCloseBadgeTip();
    nxCancelRecording(); nxReleasePreview();
    $('dialog').classList.toggle('nx-action-dialog', ['Message actions','Group message','Add attachment'].includes(title));
    $('dialogTitle').textContent = title;
    $('dialogBody').classList.remove('nx-call-dialog'); $('dialogBody').replaceChildren();
    dialogError('');
    if (!$('dialog').open)
        $('dialog').showModal();
    return $('dialogBody');
}
$('closeDialog').onclick = () => $('dialog').close();
let nxFieldSeq=0;
function field(parent, label, value = '', max = 60) {
    const caption=el('label','',label);parent.append(caption);
    const x = el('input');x.id='nx-field-'+(++nxFieldSeq);caption.htmlFor=x.id;x.setAttribute('aria-label',label);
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
    // Keep confirmations as ordinary checkboxes; persistent settings use real native switches.
    if ($('dialog').classList.contains('nx-full-settings') && !/^(I (understand|agree|have)|confirm|select all)/i.test(label)) {
        l.classList.add('nx-toggle-row');c.classList.add('nx-toggle-input');c.setAttribute('role','switch');
    }
    parent.append(l);
    return c;
}
function action(parent, label, fn) {
    const b = btn(label, async () => {
        if(b.disabled)return;
        const token=epoch,dialog=$('dialog'),inside=dialog.contains(b);
        b.disabled = true;
        try{
            await guarded(fn,e=>{if(b.isConnected&&token===epoch&&(!inside||dialog.open))dialogError(e);});
        }finally{b.disabled=false;}
    }, 'primary');
    nxIconButton(b,nxActionIcon(label),label);
    b.classList.add('nx-dialog-action');
    if (/^(delete|remove|kick|ban|block|suspend|report|leave)/i.test(label)) b.classList.add('nx-destructive');
    parent.append(b);
    return b;
}

// Server and channel management
function openCreate() {
    const d = modal('Create a server'), name = field(d, 'Server name'), desc = field(d, 'Description', '', 300), pub = check(d, 'Public server — anyone can find and join', true);
    d.append(el('p', 'settings-note', 'Public is selected by default. Uncheck this for an invite-only private server. The platform owner can see the server directory record, but cannot read its private conversations through the dashboard.'));
    const uid=user?.id,token=epoch;
    const valid=()=>!!uid&&uid===user?.id&&token===epoch&&name.isConnected&&$('dialog').open;
    action(d, 'Create server', async () => {
        if(!valid())return;
        const id = await rpc('nx_create_server', { p_name: name.value, p_description: desc.value, p_public: pub.checked });
        if(!valid())return;
        $('dialog').close();
        await refresh(true);
        if(uid===user?.id&&token===epoch&&!$('dialog').open)await openServer(id);
    });
    d.append(el('hr','nx-import-divider'));
    const importButton=btn('Import a Discord server',nxOpenDiscordImport,'nx-dialog-action');
    nxIconButton(importButton,'folder','Import a Discord server');d.append(importButton);action(d,'Restore Nexus configuration',nxOpenConfigRestore);
}
function openJoin() { nxOpenJoinInput(); }
function openChannel(c, initialKind = 'text', initialCategory = null) {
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
    const name = field(d, 'Channel name', c?.name || ''), cat = field(d, 'Category', c?.category || initialCategory || (initialKind === 'voice' ? 'Voice channels' : 'Text channels')), pos = field(d, 'Position', String(c?.position || 0));
    pos.type = 'number';
    kind.onchange = () => {
        if(!initialCategory)cat.value = kind.value === 'voice' ? 'Voice channels' : kind.value === 'rules' ? 'Information' : 'Text channels';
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
function openServerSettings() { return nxUiServerHub(); }
function nxUiServerOverview() {
    if (role() !== 'owner')
        return;
    const s = selectedServer(), d = modal('Server overview'), name = field(d, 'Server name', s.name), desc = field(d, 'Description', s.description, 300), pub = check(d, 'Public server — anyone can find and join', s.is_public);
    d.append(el('p', 'settings-note', 'Enable this to show the server in Discover. Disable it for invite-only access. Existing members keep their membership.'));
    action(d, 'Save settings', async () => {
        const saved = await unwrap(db.from('nx_servers').update({ name: name.value.trim(), description: desc.value.trim(), is_public: pub.checked }).eq('id', s.id).select('id,is_public').single());
        $('dialog').close();
        await refresh(true);
        notice(saved.is_public ? 'Server is public and listed in Discover.' : 'Server is private and requires an invitation.');
    });
}
function openInvite() {
    if (!role()) return;
    const id = server, d = modal('Invite members');
    const uid=user.id,token=epoch,valid=()=>uid===user?.id&&token===epoch&&server===id&&!!role()&&$('dialog').open&&link.isConnected;
    d.append(el('p','muted','Every member can create a single-use invitation valid for 24 hours. The recipient chooses whether to join. Existing bans and server join restrictions still apply.'));
    const link=field(d,'Member invitation link','',500);link.readOnly=true;
    const create=async()=>{if(!valid())throw Error('Server access changed.');const code=await rpc('nx_limited_invite_create',{p_server:id,p_hours:24,p_uses:1});if(!valid())throw Error('Server access changed.');return nxLimitedInviteURL(code);};
    action(d,'Create invitation link',async()=>{link.value=await create();dialogError('Invitation created.');});
    action(d,'Copy invitation link',async()=>{if(!link.value)throw Error('Create an invitation first.');if(navigator.clipboard)await navigator.clipboard.writeText(link.value);else{link.select();if(!document.execCommand('copy'))throw Error('Select and copy the link manually.');}dialogError('Copied');});
    const accepted=friends.filter(f=>f.state==='accepted'&&!people.some(p=>p.user_id===friendProfile(f)?.id));
    if(accepted.length){const pick=el('select');pick.setAttribute('aria-label','Friend to invite');for(const f of accepted){const o=el('option','',friendProfile(f)?.username||'Friend');o.value=f.id;pick.append(o);}d.append(el('p','muted','Send a new invitation directly to a friend:'),pick);action(d,'Send invitation to selected friend',async()=>{if(!valid()||!friends.some(f=>f.id===pick.value&&f.state==='accepted'))throw Error('Friend or server access changed.');const fid=pick.value,name=selectedServer()?.name||'a Nexus server',invite=await create();if(!valid()||!friends.some(f=>f.id===fid&&f.state==='accepted'))throw Error('Friend or server access changed.');await unwrap(db.from('nx_dm_messages').insert({friendship_id:fid,body:'You are invited to '+name+': '+invite}));if(valid())dialogError('Invitation sent.');});}
    if(!manager())return;
    nxCommunityButton(d,'Expiring invitations','invite',()=>nxOpenLimitedInvites(id));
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
    const d=modal('Server members'),id=server;
    const search=el('input');search.type='search';search.placeholder='Search names, nicknames or roles';search.setAttribute('aria-label','Search server members');const count=el('p','muted');count.setAttribute('role','status');d.append(search,count);const list=el('div','nx-member-search-list');
    if(role())action(d,'Invite members',openInvite);
    if(role()==='owner')action(d,'Manage custom roles',()=>openCustomRoles(id));
    if(role()==='owner'||nxCeoMode(id))action(d,'Server ban list',()=>openServerBans(id));
    d.append(list);const entries=[];
    for (const p of people) {
        const row = el('div', 'listrow'), info = el('div');
        const nameLine=el('div','nx-member-badge-line');nameLine.append(btn(nxServerDisplayName(p.user_id,p.profiles?.username||'Member'),()=>p.profiles&&openProfile(p.profiles,p.role),'ghost'));if(p.user_id===PLATFORM_OWNER)nameLine.append(nxCeoMarker(p.user_id,id));nameLine.append(nxCompactBadges(p.user_id,id));info.append(nameLine,el('div','muted',p.role+(p.nickname?' · @'+(p.profiles?.username||'Member'):'')));
        if (p.customRoles?.length) info.append(roleChips(p.customRoles));
        row.append(avatarNode(p.profiles || { username: 'Member' }), info);nxWearIdentity(row,p.user_id);
        if (role() === 'owner' && p.user_id === user.id) row.append(btn('Custom roles', () => openCustomRoleAssignment(id, p), 'ghost'));
        if(nxCanManageMember(p))row.append(btn('Manage',()=>openServerMember(id,p),'ghost'));
        list.append(row);entries.push({row,terms:[p.profiles?.username,p.nickname,p.role,...(p.customRoles||[]).map(r=>r.name)].filter(Boolean).join(' ').toLowerCase()});
    }
    const filter=()=>{const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let visible=0;for(const e of entries){e.row.hidden=!q.every(word=>e.terms.includes(word));if(!e.row.hidden)visible++;}count.textContent=visible+' of '+entries.length+' members';};search.oninput=filter;filter();
}
function openServerMember(id, member) {
    if(server!==id||!nxCanManageMember(member))return;
    const name=nxServerDisplayName(member.user_id,member.profiles?.username||'Member'),d=modal('Manage '+name),ceo=nxCeoMode(id);
    d.append(el('p','muted','Server role: '+member.role+(ceo?' · CEO moderation authority':'')));
    action(d,'Rename in this server',()=>nxNicknameDialog(id,member));
    if (member.role!=='owner'&&(role()==='owner'||ceo)) {
        const sel = el('select');
        for (const r of ['member', 'admin']) {
            const o = el('option', '', r); o.value = r; o.selected = member.role === r; sel.append(o);
        }
        d.append(el('label', '', 'Assign role'), sel);
        action(d, 'Save role', async () => {
            if(ceo){const why=prompt('Reason for changing this member’s role','');if(!why||why.trim().length<3)return;await rpc('nx_ceo_member_action',{p_server:id,p_user:member.user_id,p_action:sel.value,p_minutes:0,p_reason:why.trim()});}else await rpc('nx_server_member_action',{p_server:id,p_user:member.user_id,p_action:sel.value});
            await refresh(true); if (server === id) openMembers();
        });
        if(role()==='owner')action(d,'Assign custom roles',()=>openCustomRoleAssignment(id,member));
    }
    action(d, 'Timeout member', () => nxOpenTimeout(id,member));
    const reason = field(d, 'Moderation reason', '', 300);
    for(const [key,label,warning] of member.role==='owner'?[]:[['kick','Kick from server','They can rejoin later.'],['ban','Ban from server','They cannot rejoin until unbanned.']]){
        const b = action(d, label, async () => {
            if (reason.value.trim().length < 3) throw Error('Enter a reason first.');
            if (!confirm(label + '? ' + warning)) return;
            await rpc(ceo?'nx_ceo_member_action':'nx_server_member_action',{p_server:id,p_user:member.user_id,p_action:key,p_reason:reason.value.trim(),...(ceo?{p_minutes:0}:{})});
            await refresh(true); if (server === id) openMembers();
        });
        b.classList.add('danger');
    }
    action(d, 'Back to members', openMembers);
}
function nxNicknameDialog(id,member){
    if(server!==id||!nxCanManageMember(member))return;
    const uid=user.id,token=epoch,d=modal('Rename server member');
    d.append(el('p','muted','Changes the displayed nickname in this server only. The original account username is unchanged. Leave blank to remove the nickname.'));
    const n=field(d,'Server nickname',member.nickname||'',32),reason=field(d,'Moderation reason','',300);
    action(d,'Save nickname',async()=>{
        if(user?.id!==uid||epoch!==token||server!==id||!nxCanManageMember(people.find(p=>p.user_id===member.user_id)))throw Error('Member or permission changed.');
        await rpc('nx_server_nickname_set',{p_server:id,p_user:member.user_id,p_name:n.value.trim(),p_reason:reason.value.trim()});
        await refresh(true);if(user?.id===uid&&epoch===token&&server===id)openMembers();
    });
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
    if(server!==id||!(role()==='owner'||nxCeoMode(id)))return;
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
                if(nxCeoMode(id)){const why=prompt('Reason for unbanning this member','');if(!why||why.trim().length<3)return;await rpc('nx_ceo_member_action',{p_server:id,p_user:row.id,p_action:'unban',p_minutes:0,p_reason:why.trim()});}else await rpc('nx_server_member_action',{p_server:id,p_user:row.id,p_action:'unban'});
                await openServerBans(id);
            }); result.append(card);
        }
    } catch (e) { if (result.isConnected) dialogError(e); }
}
function openPlatformUsers(initial = '') {
    if (!isPlatform()) return;
    const d = modal('CEO · Platform accounts');
    d.append(el('p', 'muted', 'Manage platform accounts, profile policy violations, warnings, bans and access restoration.'));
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
                if (row.id !== user.id) {action(card, row.banned ? 'Restore account' : 'Ban from Nexus', () => openPlatformBan(row));action(card,'Trust & Safety actions',()=>nxOpenSafetyAccount(row));action(card,'Manage support access',()=>nxOpenStaffGrant(row));}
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
    const duration=row.banned?null:nxSafetySelect(d,'Restriction duration',[['60','1 hour'],['1440','24 hours'],['10080','7 days'],['43200','30 days'],['-1','Indefinite']]);
    if(duration)duration.value='-1';
    const b = action(d, row.banned ? 'Restore access' : 'Apply platform restriction', async () => {
        if (reason.value.trim().length < 3) throw Error('Enter a reason first.');
        if (!confirm(row.banned ? 'Restore this account?' : 'Restrict this account across Nexus for the selected duration?')) return;
        await rpc('nx_platform_restrict', { p_user: row.id, p_minutes:row.banned?0:Number(duration.value), p_reason: reason.value.trim() });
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
    return nxServerDisplayName(uid,people.find(p=>p.user_id===uid)?.profiles?.username||'Former member');
}
function replySnippet(row) {
    if (!row) return 'Original message unavailable';
    return row.body === '[image]' ? 'Image attachment' : row.body === '[attachment]' ? (row.attachment?.voice?'Voice message':'File attachment') : readableMessage(row.body,view==='dm').slice(0,160);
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
                .select('id,body,attachment,' + (dm ? 'sender_id' : 'user_id'))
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
// Read only on request, using explicitly local speech voices. Never send text to a remote voice.
function nxLocalSpeechVoices(){
    try{return (window.speechSynthesis?.getVoices()||[]).filter(v=>v.localService===true);}
    catch{return [];}
}
function nxStopReading(){try{if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)window.speechSynthesis.cancel();}catch{}}
function nxReadMessageAloud(text){
    const voices=nxLocalSpeechVoices();
    if(!voices.length||typeof SpeechSynthesisUtterance!=='function')throw Error('No on-device speech voice is available in this browser. Enable or install a local system voice and try again.');
    const lang=(navigator.language||'en').toLowerCase();
    const voice=voices.find(v=>v.lang.toLowerCase()===lang)||voices.find(v=>v.lang.toLowerCase().split('-')[0]===lang.split('-')[0])||voices[0];
    const message=String(text||'').trim();if(!message)return;
    nxStopReading();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.voice=voice;utterance.lang=voice.lang;
    const token=epoch;
    utterance.onerror=e=>{if(token===epoch&&!['canceled','interrupted'].includes(e.error))notice('On-device speech could not read this message.');};
    window.speechSynthesis.speak(utterance);
}
function nxAddReadingActions(d,text){
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=='function')return;
    if(text&&String(text).trim()&&!['[image]','[attachment]'].includes(text))action(d,'Read aloud (on-device)',()=>nxReadMessageAloud(text));
    action(d,'Stop reading',nxStopReading);
}
function messageMenu(r, dm) {
    const b = btn('More', () => openMessageMenu(r, dm), 'ghost message-menu');
    navDecor(b, 'more', 'More', 'Message actions');
    return b;
}
function openMessageMenu(r, dm) {
    const mine = (dm ? r.sender_id : r.user_id) === user.id, d = modal('Message actions'), table = dm ? 'nx_dm_messages' : 'nx_messages';
    const scope=dm?dmId:channel;
    const summary=richMessage(r.body === '[image]' ? 'Image attachment' : r.body === '[attachment]' ? (r.attachment?.name||'File attachment') : r.body,dm,'muted');
    summary.classList.add('nx-action-summary');d.append(summary);
    if(chatActivity?.data && chatMatches(dm,scope))nxQuickReactions(d,r,dm,scope);
    if (dm || canPost(selectedChannel())) action(d, 'Reply', () => { $('dialog').close(); beginReply(r, dm); });
    if(chatActivity?.data && chatMatches(dm,scope)){
        action(d,'Add reaction',()=>openReactionPicker(r,dm,scope));
        if(canManagePins(dm)){const pinned=chatActivity.data.pins?.includes(r.id);action(d,pinned?'Unpin message':'Pin message',async()=>{await setChatPin(dm,scope,r,!pinned);$('dialog').close();});}
    }
    if (r.body !== '[image]' && r.body !== '[attachment]') action(d, 'Copy text', async () => { await navigator.clipboard.writeText(readableMessage(r.body,dm)); dialogError('Copied'); });
    nxAddReadingActions(d,readableMessage(r.body,dm));
    if (mine)
        action(d, 'Edit message', () => {
            const e = modal('Edit message'), input = el('textarea');
            input.maxLength = nxMessageLimit();
            input.value = ['[image]','[attachment]'].includes(r.body) ? '' : r.body;
            e.append(input);
            action(e, 'Save edit', async () => {
                const body = input.value.trim() || (r.attachment ? '[attachment]' : r.image_data ? '[image]' : '');
                if (!body)
                    throw Error('Enter a message.');
                const rows = await unwrap(db.from(table).update({ body }).eq('id', r.id).select('id'));
                if (!rows.length)
                    throw Error('Message no longer editable.');
                $('dialog').close();
                await (dm ? loadDM(true) : loadMessages(true));
            });
        });
    if(r.body && r.body!=='[image]' && r.body!=='[attachment]')action(d,'Forward text',()=>nxMForward({kind:dm?'dm':'server',scope},r));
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
    nxMMenu(d,{kind:dm?'dm':'server',scope},r);
}
function openUserReport(p,r=null){
    return nxGuardianReportForm(r?'Report direct message':'Report account',r?'The moderator receives the selected message, its submitted attachment (if any), and your reason. Other messages are not submitted.':'Report '+p.username+' to platform moderation.',reason=>rpc('nx_report_user',{p_target:p.id,p_reason:reason,p_dm:r?.id||null}));
}
function openReport(r){
    return nxGuardianReportForm('Report a message','The moderator receives the selected server message, its submitted attachment (if any), and your reason.',reason=>rpc('nx_report',{p_message:r.id,p_reason:reason}));
}
const PROFILE_FIELDS = 'id,username,created_at,bio,avatar_data,avatar_style,accent,status_text,presence';
let friends = [], friendProfiles = new Map(), dmId = null, friendTab = 'all', friendQuery = '', friendStamp = '', dmSending = false;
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
    node.classList.toggle('nx-ceo-avatar',p.id===PLATFORM_OWNER);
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

function nxInteractiveAvatar(node,open,name){
 node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label','Open profile of '+(name||'member'));
 node.onclick=open;node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
 return node;
}
function avatarNode(p, withStatus = false) {
    return nxWearIdentity(paintAvatar(el('div', 'avatar'), p, withStatus),p?.id,'avatar');
}
function nxPaintIdentityName() {
    const name=me?.username || 'Member';
    $('meName').textContent=name;
    $('meName').title=name;
    const onDuty=nxCeoOfficialVisible(user?.id,view==='server'?server:null);
    $('nxCeoLabel').hidden=!onDuty;
    $('myProfileBtn').title=name+(onDuty?' · Nexus CEO':'')+' · Your profile';
}
function updateIdentity() {
    if (!me)
        return;
    paintAvatar($('avatar'), me, true);
    nxWearIdentity($('avatar'),me.id,'avatar');nxWearIdentity($('myProfileBtn'),me.id);
    nxPaintIdentityName();
    $('meRole').textContent = presenceLabel(displayPresence(me)) + (view==='server'&&role()?' · '+(nxCeoMode()?'CEO on duty':role()):'');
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
// Official identity is a presentation choice, never a source of permission.
const NX_CEO_OFFICIAL_BADGES=new Set(['founder','staff','developer']);
function nxBadgeAllowed(code,isCeo,onDuty){
    return !isCeo||onDuty||!NX_CEO_OFFICIAL_BADGES.has(code);
}
function nxCeoOfficialVisible(uid,scope){
    if(uid!==PLATFORM_OWNER)return false;
    if(nxCeoGlobal)return true;
    if(!scope||view!=='server'||server!==scope)return false;
    return uid===user?.id?nxCeoMode(scope):people.some(p=>p.user_id===uid&&p.moderating===true);
}
function nxOfficialMarker(node,uid,scope){
    node.dataset.nxBadgeUser=uid;node.dataset.nxBadgeScope=scope||'';
    node.classList.add('nx-official-marker');node.hidden=!nxCeoOfficialVisible(uid,scope);return node;
}
function nxCeoMarker(uid,scope){
    const n=el('span','nx-ceo-badge nx-chat-ceo','CEO');n.title='Nexus CEO · Active platform moderation';return nxOfficialMarker(n,uid,scope);
}
function nxRefreshBadgeVisibility(){
    for(const n of document.querySelectorAll('.nx-official-marker')){
        const hidden=!nxCeoOfficialVisible(n.dataset.nxBadgeUser,n.dataset.nxBadgeScope||null);
        if(hidden&&!n.hidden)nxCloseBadgeTip();
        n.hidden=hidden;
    }
}
const badgeRequests=new Map(),nxInlineBadgeCache=new Map(),nxInlineBadgePending=new Map(),nxInlineBadgeQueue=[];
let nxInlineBadgeActive=0,nxBadgeTip=null;
function badgeArt(code){
    const [light,dark,shape,detail]=badgeDesigns[code]||badgeDesigns.member,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    const path=(d,fill,stroke,width)=>{const n=document.createElementNS(ns,'path');for(const [k,v] of Object.entries({d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'}))n.setAttribute(k,v);svg.append(n);};
    // Individual silhouettes, no oversized common medallion or gradients.
    path(shape,light,dark,'1.25');path(detail,'none',dark,'1.8');return svg;
}
function nxCloseBadgeTip(){
    if(!nxBadgeTip)return;const {tip,abort,button}=nxBadgeTip;nxBadgeTip=null;abort.abort();button.setAttribute('aria-expanded','false');try{tip.hidePopover?.();}catch{}tip.remove();
}
function nxShowBadgeTip(b,button){
    if(nxBadgeTip?.button===button){nxCloseBadgeTip();return;}nxCloseBadgeTip();
    const tip=el('div','nx-badge-tooltip'),abort=new AbortController();tip.setAttribute('role','status');
    tip.append(el('strong','',b.title),el('span','',b.description||'Nexus badge'));
    const parent=button.closest('dialog[open]')||document.body;parent.append(tip);
    if(typeof tip.showPopover==='function'){tip.setAttribute('popover','manual');try{tip.showPopover();}catch{tip.removeAttribute('popover');}}
    const r=button.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(8,Math.min(r.left+r.width/2-w/2,window.innerWidth-w-8))+'px';
    tip.style.top=Math.max(8,r.bottom+h+8<window.innerHeight?r.bottom+5:r.top-h-5)+'px';
    button.setAttribute('aria-expanded','true');nxBadgeTip={tip,abort,button};
    const opts={capture:true,signal:abort.signal};
    document.addEventListener('pointerdown',e=>{if(!tip.contains(e.target)&&!button.contains(e.target))nxCloseBadgeTip();},opts);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){nxCloseBadgeTip();e.stopPropagation();e.preventDefault();}},opts);
    document.addEventListener('scroll',nxCloseBadgeTip,opts);window.addEventListener('resize',nxCloseBadgeTip,{signal:abort.signal});parent.addEventListener('close',nxCloseBadgeTip,{signal:abort.signal});
}
function badgeButton(b,uid,scope){
    const button=el('button','nx-emblem nx-emblem-'+b.code);button.type='button';button.title=b.title+' — '+(b.description||'Nexus badge');button.setAttribute('aria-label',button.title);button.setAttribute('aria-expanded','false');
    button.append(badgeArt(b.code));button.onclick=e=>{e.stopPropagation();nxShowBadgeTip(b,button);};
    if(!nxBadgeAllowed(b.code,uid===PLATFORM_OWNER,false))nxOfficialMarker(button,uid,scope);return button;
}
function nxValidBadges(rows){
    const seen=new Set();return (Array.isArray(rows)?rows:[]).filter(b=>b&&Object.hasOwn(badgeDesigns,b.code)&&typeof b.title==='string'&&typeof b.description==='string'&&!seen.has(b.code)&&seen.add(b.code));
}
// Coalesce profile requests; raw awards remain accessible to authorised badge management.
function fetchBadges(id){
    const key=String(epoch)+':'+user?.id+':'+id;
    if(badgeRequests.has(key))return badgeRequests.get(key);
    const request=rpc('nx_badges_get',{p_user:id}).then(rows=>{if(!Array.isArray(rows))throw Error('Invalid badge response');return rows;});
    badgeRequests.set(key,request);
    request.finally(()=>{if(badgeRequests.get(key)===request)badgeRequests.delete(key);}).catch(()=>{});
    return request;
}
function nxResetBadgePresentation(){
    nxCloseBadgeTip();nxInlineBadgeCache.clear();badgeRequests.clear();nxInlineBadgePending.clear();
    for(const job of nxInlineBadgeQueue.splice(0))job.resolve([]);
}
function nxDrainInlineBadges(){
    while(nxInlineBadgeActive<4&&nxInlineBadgeQueue.length){
        const job=nxInlineBadgeQueue.shift();if(job.epoch!==epoch||job.viewer!==user?.id){job.resolve([]);continue;}
        nxInlineBadgeActive++;
        fetchBadges(job.uid).then(rows=>{
            if(job.epoch===epoch&&job.viewer===user?.id){if(nxInlineBadgeCache.size>=128)nxInlineBadgeCache.delete(nxInlineBadgeCache.keys().next().value);nxInlineBadgeCache.set(job.key,{at:Date.now(),rows});job.resolve(rows);}else job.resolve([]);
        }).catch(()=>job.resolve([])).finally(()=>{nxInlineBadgeActive--;if(nxInlineBadgePending.get(job.key)===job.promise)nxInlineBadgePending.delete(job.key);nxDrainInlineBadges();});
    }
}
function nxInlineBadgeRows(uid){
    if(!uid||!user)return Promise.resolve([]);
    const key=epoch+':'+user.id+':'+uid,cached=nxInlineBadgeCache.get(key);
    if(cached&&Date.now()-cached.at<90000)return Promise.resolve(cached.rows);
    if(nxInlineBadgePending.has(key))return nxInlineBadgePending.get(key);
    if(nxInlineBadgeQueue.length>=48)return Promise.resolve([]);
    let resolve;const promise=new Promise(r=>resolve=r);
    nxInlineBadgePending.set(key,promise);nxInlineBadgeQueue.push({key,uid,viewer:user.id,epoch,promise,resolve});nxDrainInlineBadges();return promise;
}
function nxCompactBadges(uid,scope){
    const strip=el('span','nx-compact-badges'),token=epoch,viewer=user?.id;
    strip.setAttribute('aria-label','Member badges');
    nxInlineBadgeRows(uid).then(rows=>{
        if(token!==epoch||viewer!==user?.id||!strip.isConnected)return;
        if(scope&&(view!=='server'||server!==scope))return;
        strip.replaceChildren(...nxValidBadges(rows).map(b=>badgeButton(b,uid,scope)));
    });return strip;
}
function badgeStrip(p,serverRole,scope){
    const wrap=el('div','nx-badge-panel'),strip=el('div','badge-strip nx-emblem-strip'),status=el('small','nx-badge-status','Loading badges…');
    const context=[];
    if(serverRole==='owner')context.push({code:'server_owner',title:'Server owner',description:'Owns this server.'});
    if(serverRole==='admin')context.push({code:'server_admin',title:'Server administrator',description:'Has administrator permissions in this server.'});
    if(p.avatar_data)context.push({code:'custom_avatar',title:'Custom avatar',description:'Uses a personalised profile picture.'});
    wrap.append(strip,status);
    const paint=rows=>strip.replaceChildren(...nxValidBadges([...rows,...context]).map(b=>badgeButton(b,p.id,scope)));
    paint([]);
    const load=async()=>{
        status.hidden=false;status.textContent='Loading badges…';const token=epoch,viewer=user?.id;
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
            nxInlineBadgeCache.clear();notice('Platform badges updated.');openBadgeAwards(row);
        });
        action(panel,'Back to accounts',()=>openPlatformUsers(row.id));
    }catch(e){if(panel.isConnected){panel.replaceChildren(el('p','muted','Unable to load platform badges. Check that the V10.6 database update is installed.'));dialogError(e);action(panel,'Retry',()=>openBadgeAwards(row));}}
}
function nxProfileNameLabel(label, username) {
    label.replaceChildren();
    for(const part of (username||'Member').split(/(?<=[_.-])(?=.)/u)){
        if(label.hasChildNodes())label.append(el('wbr'));
        label.append(part);
    }
}
function profileCard(p, serverRole, loadCosmetics = true) {
    const card = el('div', 'profile-hero'), banner = el('div', 'profile-banner'), body = el('div', 'profile-content');
    banner.style.background = 'linear-gradient(125deg,' + (p.accent || '#7469ed') + ',#222638)';
    const scope=view==='server'&&server&&(serverRole||people.some(x=>x.user_id===p.id)||p.id===user?.id)?server:null;
    const heading=el('h2','nx-profile-heading');
    const name=el('span','nx-profile-nameplate');
    const label=el('bdi');
    nxProfileNameLabel(label,p.username);
    name.append(label);
    heading.append(name);
    if(p.id===PLATFORM_OWNER)heading.append(nxCeoMarker(p.id,scope));
    body.append(avatarNode(p,true),heading,badgeStrip(p,serverRole,scope),el('p','muted nx-profile-presence',presenceLabel(displayPresence(p))));
    const custom = serverRole ? customRolesFor(p.id) : [];
    if (custom.length) body.append(el('p', 'muted', 'SERVER ROLES'), roleChips(custom));
    const status=el('p','nx-profile-status',p.status_text||'');
    status.hidden=!p.status_text||(p.id!==user?.id&&p.presence==='invisible');
    body.append(status);
    body.append(el('p', 'muted', 'ABOUT ME'), el('p', 'nx-profile-bio', p.bio || 'No bio yet.'));
    if (p.created_at)
        body.append(el('small', '', 'Nexus member since ' + new Date(p.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })));
    card.append(banner, body);
    if (loadCosmetics) nxApplyProfileCosmetics(card,p);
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
    const profile=profileCard(p,serverRole);profile.classList.add('nx-profile-v2');d.append(profile);$('dialog').classList.add('nx-profile-v2-dialog');
    if(!p.id)nxPaintProfileScene(profile,NX_COSMETIC_DEFAULTS);
    const playback=el('p','muted nx-effect-status');
    playback.setAttribute('role','status');
    profile._nxIntroStatus=message=>{playback.textContent=message;};
    const replay=nxIconButton(btn('Replay profile effects',()=>nxPremiumReplay(profile),'ghost'),'eye','Replay profile effects');
    d.append(replay,playback);
    if (p.id === user.id) {
        const edit=action(d,'Edit profile',openAccount);edit.classList.add('nx-profile-edit-main');const content=profile.querySelector('.profile-content');const about=[...content.children].find(n=>n.textContent==='ABOUT ME');if(about)about.before(edit);
        const shortcuts=el('nav','nx-profile-shortcuts');shortcuts.setAttribute('aria-label','Profile tools');
        for(const [label,icon,fn] of [['Appearance','image',nxOpenCosmetics],['Store','image',nxStyleGallery],['Friends','people',async()=>{$('dialog').close();await setView('home');}],['Settings','gear',()=> $('accountBtn').click()]])shortcuts.append(nxIconButton(btn(label,()=>guarded(fn,dialogError),'ghost'),icon,label));
        d.append(shortcuts);
        if(isPlatform()){const admin=el('details','nx-profile-admin-tools');admin.append(el('summary','','Platform tools'));action(admin,'CEO dashboard',async()=>{$('dialog').close();await setView('platform');});action(admin,'Manage badges',()=>openBadgeAwards({id:p.id,username:p.username}));d.append(admin);}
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
    if(view==='server'){const member=people.find(x=>x.user_id===p.id);if(nxCanManageMember(member))action(d,'Manage server member',()=>openServerMember(server,member));}
    action(d, 'Report user', () => openUserReport(p));
    action(d, 'Block account', () => nxConfirmBlock(p.id,p.username));
    if (isPlatform()) {
        action(d, 'Manage platform account', () => openPlatformUsers(p.id));
        action(d, 'Manage badges', () => openBadgeAwards({id:p.id,username:p.username}));
    }
}
function drawFriendsSidebar(b) {
    $('sideTitle').textContent = 'Messages';
    const official=nxIconButton(btn('Official messages',()=>guarded(nxOpenNoticeHistory,dialogError),'nav'),'report','Official messages');const officialCount=el('span','nx-group-count');officialCount.id='nxOfficialMessageCount';officialCount.hidden=true;official.append(officialCount);b.append(official);nxNoticeBadge();
    b.append(btn('◎  Friends', () => guarded(() => setView('home')), 'nav ' + (view === 'home' ? 'active' : '')));
    b.append(nxIconButton(btn('Explore Nexus',nxExploreHub,'nav'),'people','Explore Nexus'));
    const cap = el('div', 'category', 'DIRECT MESSAGES');
    cap.append(btn('+', openAddFriend, 'ghost'));
    b.append(cap);
    for (const f of friends.filter(x => x.state === 'accepted')) {
        const p = friendProfile(f), button = btn('', () => guarded(() => openDM(f.id)), 'nav dm-nav ' + (view === 'dm' && dmId === f.id ? 'active' : ''));
        button.append(avatarNode(p, true), el('span', '', p.username));nxWearIdentity(button,p.id);
        chatCounter(button,chatKey(true,f.id));
        b.append(button);
    }
    if (!friends.some(x => x.state === 'accepted'))
        b.append(el('p', 'muted', 'Add friends to start a conversation.'));
    nxGroupSidebar(b);
    b.append(el('div', 'category nx-side-community', 'COMMUNITY'), btn('⌕  Discover communities', () => guarded(() => setView('discover')), 'nav ' + (view === 'discover' ? 'active' : '')), btn('↗  Join with invite', openJoin, 'nav nx-desktop-secondary'), btn('+  Create server', openCreate, 'nav nx-desktop-secondary'));
    if (isPlatform()) b.append(el('div', 'category nx-side-community', 'PLATFORM'), btn('♢  Platform moderation', () => guarded(() => setView('platform')), 'nav'));

}
function drawFriendsHome(m) {
    $('title').textContent = 'Friends';
    const heading = el('div', 'sectiontop');
    heading.append(el('h2', '', 'Friends'), nxIconButton(btn('Add friend',openAddFriend,'primary'),'plus','Add friend'));
    m.append(heading);
    const tabs = el('div', 'subtabs'), pending = friends.filter(f => f.state === 'pending' && f.recipient === user.id).length;
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Filter friends');
    for (const [key,label] of [['all','All'],['online','Online'],['pending','Pending'+(pending?' · '+pending:'')],['outgoing','Sent']]) {
        const tab=btn(label,()=>{friendTab=key;render();});
        tab.dataset.filter=key;
        tabs.append(tab);
    }
    m.append(tabs);
    const search = el('input');
    search.type='search';search.value=friendQuery;search.placeholder='Search friends';
    search.setAttribute('aria-label', 'Search friends');
    m.append(search);
    const list = el('div');
    m.append(list);
    const render = () => {
        friendQuery=search.value;
        for(const tab of tabs.children){
            const active=tab.dataset.filter===friendTab;
            tab.classList.toggle('active',active);
            tab.setAttribute('aria-pressed',String(active));
        }
        list.replaceChildren();
        const query=friendQuery.trim().toLowerCase();
        const filtered = friends.filter(f => (friendTab === 'all' || friendTab === 'online') ? f.state === 'accepted' && (friendTab === 'all' || ['available','away','busy'].includes(displayPresence(friendProfile(f)))) : f.state === 'pending' && (friendTab === 'pending' ? f.recipient === user.id : f.requester === user.id)).filter(f => friendProfile(f).username.toLowerCase().includes(query));
        for (const f of filtered) {
            const p = friendProfile(f), r = el('div', 'friend-row'), name = btn('', () => openProfile(p), 'friend-name');
            name.append(el('strong', '', p.username), el('small', '', f.state === 'accepted' ? presenceLabel(displayPresence(p)) + (p.status_text && p.presence !== 'invisible' ? ' · ' + p.status_text : '') : friendTab === 'pending' ? 'Incoming request' : 'Request sent'));
            r.append(avatarNode(p, true), name);if(f.state==='accepted')nxWearIdentity(r,p.id);
            if (f.state === 'accepted')
                r.append(nxIconButton(btn('Message', () => guarded(() => openDM(f.id)), 'ghost'),'chat','Message '+p.username,true));
            if (f.state === 'pending' && f.recipient === user.id)
                r.append(nxIconButton(btn('Accept', () => guarded(() => friendAction(f, 'accept')), 'primary'),'check','Accept '+p.username,true));
            const more=f.state==='accepted';
            const label=more?'Friend options for '+p.username:(f.recipient===user.id?'Decline request from ':'Cancel request to ')+p.username;
            r.append(nxIconButton(btn(label,()=>more?openFriendOptions(f):guarded(()=>friendAction(f,'remove')),'ghost'),more?'more':'close',label,true));
            list.append(r);
        }
        if (!filtered.length) {
            const empty = el('div', 'empty-state');
            empty.append(el('h3','',query?'No matching friends':friendTab==='all'?'No friends yet':friendTab==='online'?'No friends online':'No friend requests'));
            if(query)empty.append(el('p','','Try another name.'));
            if (friendTab === 'all' && !query)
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
    action(d, 'Block account', () => nxConfirmBlock(otherId(f),friendProfile(f).username));
    action(d, 'Remove friend', async () => {
        if (!confirm('Remove this friend? This permanently deletes your shared DM history for both accounts.'))
            return;
        await friendAction(f, 'remove');
        $('dialog').close();
    });
}
async function openDM(id) {
    nxCloseBadgeTip();
    nxGroupReply=null; nxGroupRequest++;
    const f = friends.find(x => x.id === id && x.state === 'accepted');
    if (!f)
        return;
    const navigation = ++nxChatNavigation, token = epoch;
    const current = () => token === epoch && navigation === nxChatNavigation && chatMatches(true, id);
    resetChatActivity();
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
    nxVoiceDock();
    channels = [];
    people = [];
    closeSidebar();
    drawRail();
    drawSidebar();
    $('main').hidden = true;
    $('chat').hidden = false;
    $('history').replaceChildren(el('p','muted nx-loading-chat','Loading messages…'));
    $('title').textContent = '@ ' + friendProfile(f).username;
    $('message').placeholder = 'Message ' + friendProfile(f).username;
    $('message').value = '';
    clearMentionDraft();$('message').disabled = false;
    nxRestoreAutoDraft({kind:'dm',scope:id},$('message'));
    $('nxMention').disabled = false;
    $('sendBtn').disabled = false;
    const catchup=nxRealtimeCatchup(current,()=>loadDM(false),()=>nxChatLoading?.promise);
    realtime = db.channel('nx-dm-' + id + '-' + crypto.randomUUID()).on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'nx_dm_messages', filter: 'friendship_id=eq.' + id
    },catchup).subscribe(status=>{if(status==='SUBSCRIBED')catchup();});
    await loadDM(true);
}
async function loadDM(force) {
    const id = dmId, token = epoch;
    if (!id || view !== 'dm')
        return;
    const f = friends.find(x => x.id === id);
    if (!f || f.state !== 'accepted')
        return;
    const key=epoch+':dm:'+id+':'+JSON.stringify(nxHistoryPages);
    if(!force&&nxChatLoading?.key===key)return nxChatLoading.promise;
    const seq=++loadSeq, job={key,promise:null};
    const run=async()=>{
    const rows = await unwrap(nxHistoryQuery(db.from('nx_dm_messages').select('id,sender_id,body,image_data,created_at,edited_at,reply_to,forwarded,attachment').eq('friendship_id', id)));
    if (token !== epoch || seq !== loadSeq || view !== 'dm' || id !== dmId)
        return;
    const decorations=Promise.all([replyQuotes(rows,true,id),readChatActivity(true,id,rows)]);
    const quotes=nxLocalQuotes(rows),activity=null;
    const latest=nxHistoryPages.length===1?rows[0]:null;
    if (token !== epoch || seq !== loadSeq || id !== dmId || view !== 'dm') return;
    if(nxChatPaintPlan(rows,true,id,force)){
    const h = $('history'), near = h.scrollHeight - h.scrollTop - h.clientHeight < 100, p = friendProfile(f);
    h.replaceChildren();
    const intro = el('div', 'dm-header');
    intro.append(avatarNode(p, true), el('h3', '', p.username), el('p', 'muted', 'This is your direct conversation.'), btn('View profile', () => openProfile(p), 'ghost'));
    h.append(intro);
    nxHistoryNavigation(h,rows,true,id);
    if(!rows.length && nxHistoryPages.length>1)h.append(el('p','muted','No older messages remain. Choose Newer messages to go back.'));
    let previousDay = null, previousMessage = null;
    for (const r of rows.slice().reverse()) {
        previousDay = appendMessageDay(h, r.created_at, previousDay);
        const profile = r.sender_id === user.id ? me : p, d = el('article', 'message'), body = el('div', 'body'), head = el('div');
        head.append(btn(profile.username, () => openProfile(profile), 'profile-link'));
        if(r.sender_id===PLATFORM_OWNER)head.append(nxCeoMarker(r.sender_id,null));head.append(nxCompactBadges(r.sender_id,null));
        head.append(messageTimestamp(r));
        d.id = 'nx-message-' + r.id;
        d.classList.toggle('nx-message-own',r.sender_id===user.id);
        d.classList.toggle('nx-message-continuation',nxConsecutiveMessage(previousMessage,r,'sender_id'));previousMessage=r;head.classList.add('nx-message-authorline');
        body.append(head);
        if(r.forwarded)body.append(el('div','nx-forward-label','↪ Forwarded message'));
        appendReplyQuote(body, r, quotes, true);
        if (r.body && r.body !== '[image]' && !(r.attachment && r.body === '[attachment]'))
            body.append(richMessage(r.body, true, r.image_data ? 'message-caption' : ''));
        if (r.image_data) {
            const img = el('img', 'message-image');
            img.src = r.image_data;
            img.alt = r.image_data.startsWith('data:image/gif;') ? 'Animated GIF' : 'Uploaded image';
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
        nxInteractiveAvatar(av,()=>openProfile(profile),profile.username);
        nxAppendFile(body,r,true,id);
        appendChatExtras(body,r,true,id,activity);
        d.append(av, body, messageMenu(r, true));
        h.append(d);
    }
    if (force || near) h.scrollTop = h.scrollHeight;
    nxUpdateChatJump();
    }
    const stillCurrent=()=>token===epoch&&seq===loadSeq&&chatMatches(true,id);
    const extras=nxMEnhanceRows(rows,'dm',id,stillCurrent);
    const [resolvedQuotes,resolvedActivity]=await decorations;
    if(stillCurrent())nxPatchChatDecorations(rows,true,id,resolvedQuotes,resolvedActivity,latest);
    await extras;
    };
    nxChatLoading=job;job.promise=run();
    try{await job.promise;}finally{if(nxChatLoading===job)nxChatLoading=null;}
}
async function sendDM() {
    if (dmSending || nxFileSending || nxRecording || view !== 'dm' || !dmId)
        return;
    const uid=user?.id,token=epoch,submitted=$('message').value;
    const id = dmId, raw = encodeMentionDraft($('message').value.trim()), image_data = pendingImageData, draft = nxFileDraft, body = raw || (draft ? '[attachment]' : image_data ? '[image]' : '');
    if (!body && !image_data && !draft)
        return;
    if(body.length>nxMessageLimit()){notice('Message is too long after adding mentions (maximum '+nxMessageLimit().toLocaleString()+' characters).');return;}
    dmSending = true;
    $('sendBtn').disabled = true;
    try {
        if(draft) await nxSendAttachment(draft,true,id,raw,selectedReply(true,id));
        else await unwrap(db.from('nx_dm_messages').insert({ friendship_id: id, body, image_data, reply_to: selectedReply(true, id) }));
        nxForgetAutoDraft(uid,{kind:'dm',scope:id},submitted);
        if (token===epoch&&uid===user?.id&&view === 'dm' && dmId === id) {
            if($('message').value===submitted)$('message').value = '';
            clearMentionDraft();
            sendChatTyping();
            clearReply();
            clearPendingUpload();
            nxHistoryPages=[null];
            await loadDM(true);
        }
    }
    catch (e) {
        notice(e);
    }
    finally {
        dmSending = false;
        if (token===epoch&&uid===user?.id&&view === 'dm' && dmId === id)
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
async function nxGifFile(file) {
    if(file.size>175000)throw Error('Animated GIFs must be 175 KB or smaller.');
    const bytes=new Uint8Array(await file.arrayBuffer());
    const sig=String.fromCharCode(...bytes.slice(0,6));
    if(bytes.length<14 || !['GIF87a','GIF89a'].includes(sig))throw Error('Invalid GIF file.');
    const w=bytes[6]+256*bytes[7], h=bytes[8]+256*bytes[9];
    if(!w || !h || w>1280 || h>1280)throw Error('GIF dimensions must be at most 1280 × 1280.');
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/gif'}));
    try {const im=new Image();im.src=url;await im.decode();}catch(_){throw Error('This GIF could not be decoded.');}finally{URL.revokeObjectURL(url);}
    let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return 'data:image/gif;base64,'+btoa(binary);
}
async function imageFile(file) {
    if(file?.type==='image/gif')return nxGifFile(file);
    if (!file || file.size > 15000000)
        throw Error('Choose an image under 15 MB.');
    if (file.type && !['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type))
        throw Error('Choose a JPEG, PNG, WebP or GIF image. HEIC files need converting first.');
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

const nxMediaLibrary = [{"name":"GG!","kind":"gif","data":"data:image/gif;base64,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"},{"name":"LET’S GO","kind":"gif","data":"data:image/gif;base64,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"},{"name":"HYPE!","kind":"gif","data":"data:image/gif;base64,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"},{"name":"THANKS","kind":"gif","data":"data:image/gif;base64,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"},{"name":"BRB","kind":"gif","data":"data:image/gif;base64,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"},{"name":"WOW","kind":"gif","data":"data:image/gif;base64,R0lGODlh3ACQAIcAAPWi2/Si2vSh2vOh2fKg2fKg2PGf1/Cf1/Ce1u+e1u6d1e6d1O2c1Oyc0+yb0+ub0uqa0eiZ0OiYz+aXzuaXzeWWzeKUyuGTyeCSyN6Rx92QxtqOw9iMwdeMwNeLwNWKvtOJvdOIvNGHu8+FuM2Et8uCtcqCtMmBtMiAssZ/scN9rsN8rsJ8rcF7rMB6q795qr55qr14qLt3p7p2prh1pLVzorNxn7Jwn7FwnrFvnrBvna5tm61tm61smqtrmKpqmKdolaZnlKVmk6NlkqNlkaJkkKBjj5xfi5ldiJhch5ZbhpVahZJYgpBXgJBWgI5Vf45Vfo1UfYxTfItTfIpSe4pSeolReohReYhQeYZPd4NNdIFMc4BLcX9KcX5JcH1Jb3xIb3xIbntHbXpHbXhFa3RCZ3JAZXFAZHA/Y28+Y249YWw8YGo7Xmk6XWY3WmQ2WGM1WGM1V2I0V2E0VmAzVV8yVF4xU10wUlwwUVsvUFouUFkuT1ktTlcsTVYrTFUrS1UqS1MpSlEoSFEnR1AnR08mRk8mRU4lRU0lRE0kREwkQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACgAAACwAAAAA3ACQAAAI/wAVCRxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIsaPHjyBDihxJsqTJkyhTqlzJsqXLlzBjypxJs6bNmxcB6NzJs6fPn0CDCh1KtKjRo0iTKt25cqnTp1CjSp1K1WRPnFizDrwakqfWr2C9emQKtuxXshvRml2LU21OAGzjatWZka7cu23hWrSLt29NvhLd+h3sUrBDwIQTt0R8WK/ix4sdP2QMuXJJygoxW2YoeTNEzQdBew4terTB0gRRm1bEdTXnzplhuz7tc/brxrYTBs2tWzZp3gh3Ay+oWrXlpMNZ+6Y9/Cnw4ss3T80NnXrV2dVdU209Orvp7bW/R/9PPZ4w+J8py3f0Lv08eqvG66pX3t090Mti8eNGOV+j/fsjvUcSewPGt9d/AIIkXIDzGXigYWMhKGCEC3bVYH9vcfeRhBWmRRSD++EHIUccJrieUAWGKGKBJU5IookWqniZiC1q+KKNCl54nHDOKQfjiSNGKKN5FS5F3o838qcjZB36aBRtLo6V3pKPNYkccUj2RSCRUV55ZHiKbTkYilsp9SWYiYnp11AC9chmlVSGWWOWeKmp5ZxRrhlnmniiSeSQXPaJYVl23rmgl2/CCeiYZDpZVJlNMroooyYedSaOkjbkIKGNOlppp3JOSumPXYIaqqaDrvXhZ4kyuaerrfb/FquiqNb3aHBPtidqoAjWtyuv7on3K7DbrVYonOdp96qtUtl2bGXTObussU6Zx+qw7VnK5WTT6rZjnoY+2yaGQSYXlp+4YuuouXdFiiW24LKL1azv1tpYufLe5C556vqYr1zx8mvvZP+2m99C4ha8LbypKtzutQM7rHDCEkvbb8XUXoyxrxFvzC7FHnN8W8jygkzyjhqfTOvIKjfXbcvCdgwzdi/PrKvMNsfMcs7KpsyzwT7/HJfJQgONc9GuBt2SGjtBgAhBRex0QUE87AREQXIQQUIFBjigwQxYGFIQ0zo5DbXUVFs9dM03HcLATmwQZAJPdRD0wU5cDFTIDwQA/5WBGQS5DbfcdNuN99pKt4TCTkwMZMgCPGUxECAD7MSHQIakMJQBXxC0uE6NYw75TpILRLnlGDV8YOKBZWTETjMMlEZPOwwkxk4bDBQETyqkIYgeT0Sw0wN1C/S6TrELNDtPtQt0u065Z6gk66yqThAZO1kwkBI6gaDTBwMRsZMNAuGBwE4rPD3QGgbspMNA2OukvUDcA+A9AOALJL5O5D+4KUVEqwimHhKIvumEDgKBgU6qcD4B/EEgJdiJFASyBJ68wSA52IkDDiGQAu4EgYpQIAAYCAAHQlCC/sOXf9i2wgE6JAQ7uYJAKqATO5BAJ2NQRCESsJMLhnAnHDjI8/90ooaBwFAnMlQEDQFgQxzqkIc68eFE9vUi6r0mYAzxgfsUAQedYEARQtBJERRxhp1QYCAi2EkMDjIHnmxhIFrUyfu6CIAvhhEAYyyjTs4IQFMJ6Wg3ohNDtABERVBBJzRQBBh0cgJFIGEnLxjIBnZSg4PsgSdTGAghdRLEQwIgkYsEQCMfqZNITnFVMQJkIF3IkDzsJAB9uIFOmqAIPwgAAAswRAt2kgQ0qpGNbhyIK3UCS1kCgJa2xKUueSlAP57Iilc8GEU0sBMvTBIAbRCIB3SSBgnsBA0DecFOOiBEnhRxINTUiTV1kk1FbBMA3fxmCqWZI2hG03oEqcFObhD/AABAIBEC2YFOcLATBRRiIBUkJhwMogMNcnAg+tQJP/0JUEUIFAAE1YlBM0TPeqqSQhqBwk4OoBMVDCQLOiGpTkpAkDucTyctqKhA2KBSAOSgICJNaUlPqtOVykeFK7SnpjbiBp8cYSB28MkQCgIEnrBADYPYQxS8qRMHgHAgRe3JUQWS1J4s9afT+6hWJtCTMhAEAz0JQ0EM8bmgFKALByErT8w6ELTyRK3+mZJQU+ICnhhAEAShAU8E4AeDEKIHlfsJBuhqkL7u5K+BHWxhjbazuCSBJyMoiBN44oGExGEII6BAARqQARlYQWwIuexOMkuQze6ks3ViIXUcFkDPjgC1Z2KV1m11hjB8Iqujz5GteLCI28q6jIrF7W3JUOkybi0Xubw1bnCJG13l5ou61bXuc/+3Muf+a7e2bRh3mfRd1YEXaVk5b5nQy6e3sFdP8nkvZVM3XvlOybdQsu9Z6osr/up3Q+rlVoD/u0r4COrACE4wcBmk4AY72D4EjrCEJ0zhClv4whjOsIZhFhAAIfkEAQoAiwAsFwAUALEAawCH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypcyBChooYQI0qcSLGixYsYFWnEyLGjx48gDwKgqLFkyJMoU6oUCKClxJIwV8qcSZNhy5sQYeqsybOnzJtAc+o0SXOkz6MhgRpNGNMhUZQ4kUrtGNXpxI1Jg07danGpQawVwXJU6pKr2Y4P0VIlW/as25dpPYqdyFbr27sK44bUS7cu3r8OV/KVyLbhYMA9D++9qNTwXMQ1FZ+UbLNt3qZ/KUOe6ZXp0MyPVWpeLHho6Kk7N4M2ffqo6ZmjJ6dkndpsbdVvabdG+lSw1NhhWWfGDfk18aOW+6LGfJy0SJYVjXYmCNxi7+ZFCU5f6HV75KnesYv/91l1vPmejRHrrS5w/fnoZIu3Dzv/PfzygHcv1G9fIf7+AJ4UXoAEBjggZwW+9x93yYl3YIIQNrTgeA8uUiF0NkGWXoQDxVXhUuy9VVh/A3rYoIVtUXYhcn5x2GFBI75IYV0nYncgf4votyJ6NE6YYGs4atgjgBfSBtGOLMZIIoKqKUnkSkiCZ1eBUUpoY41EVokQlhq6OJCWMHqZJWNg5iYmisoBeF19BE4Jo4/i3ZZjkA62WKBxc655JoFG4rknn7rlSeefzRnZ3qCEFvoZdYm6KGejYuoJqZchTmrppRGWielxcG5KopueGhhfqG3aSeqnG56aZaeq1qlpq3+90ArrrLTWmqmtq+KqIKi64uZkr5vRCKyvQw6LWI+sGisVssoK+WuzriX0rEyVtiopisnuhaiqj37J5WzMDetnmD6Nq6uhtgkHrG7VaouurexuO5m6vbLrlrlbkvpuute+Kauai97Vr3a8TtrtWcBNC+nAxCrcaLsiFntsr8h+K+W/YjILG0Wp1iosbIM6fKrIcoUrrakeF+yuyQZpjGu2GdErUsUU02TvyR9DO+/NW6KsM0g846zyz2jJ7N/QRBd9cM8YJ+0Uwy07bbO8Un8HaUAAIfkEAQoAiwAsGAAVAK4AaACH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypcyLChQ4EAHkqcSLGixYsEFWGsCKDjxo8gQ4ocqKjkyIUdU55cybJlxpImXQ5MSVOmzZsVYeq0SbOnRI04g7LUCbQh0Z0Me3p8CFOoU4QRKTZdeLQqUqg1mV59+lSlVKpEEx5N6NVhVa5ds4bcanSqwahmraINqhTuRrdSY160ineuS58f+1oU/FOuX5xlMRIerDfn2MN0QTYWOXliWMiYtbqsXLho5s9iPQ8VbRm0abE4SZ9evVeoatawmbqOTbu009e1c2d8ilt37t6bM9v1bRQtcMRLiW9MTpH5acDKFeJWK5F6weN/lUrO/Hqp86RRvwv/xM6yrvjOse0OT0pw/WHziS2zjU4fvvW4l097Jk9yN2j77uHHGXdADRjaePzRZd5dBhLYYGgPzlXXdrVFeCBs0NGnoUzxbdieXwE6FWCCz6F0HlknQgTbYh7OlOJBHeqWX0EhflbjTA/dqOJqZ9H4ImQ1AvXjIkv1piNXfLV3n2khxrRkVgYeyRtfQmqHoXRVAoigQlK6RqWTSzKJZVETImgka18q2SWIYBk4H40rGvahbjp+GeGaSD624ZBJglfhm9ENaZGgkLEYKJ4OEYoZibXFOKiiLWIIKVaIRipppRBNailtYaKo6aaNZuhjp6BaCqCVpaZKKaqqturqq7DG/yrrrLTWauutuEaWK6yOLsLorv8taSiwl1o3I7GhlumrnsimZ9+yPTbL2qkRRSvttM+aaeG17y340q/cpiXqeOHSSWq5ufWKrn5QcbTulOC+9em7eQ3b0Lj0nmRtc6zmO1Kf/Crr71pUBuztwIHZaTC+CDMG8EQCN5zwvhCfK3G9gFY378UQbssexyvZC3KhI5ds8skop7yirJhuKPKeGyt3LKgMp0pxpBGr+jDOB+tc8L1I5pitzQqb2LJj2FHbappGx6yVyFq6ujOM/Y42M9U5E331qFX/KyeXXftsb9Qh/9z00TLfeWrZTBt9K3lk62v2x+/CJ9PUJ2ct99Z5Ww1M8Msgq8u2ymQFHV1AACH5BAEKAIoALBYAFQCzAGsAh/Wi2/Si2vSh2vOh2fKg2fKg2PGf1/Cf1/Ce1u+e1u6d1e6d1O2c1Oyb0+ub0uqa0eiZ0OiYz+aXzuaXzeWWzeKUyuGTyeCSyN6Rx92QxtqOw9iMwdeMwNeLwNWKvtOJvdOIvNGHu8+FuM2Et8uCtcqCtMmBtMiAssZ/scN9rsN8rsJ8rcF7rMB6q795qr55qr14qLt3p7p2prh1pLVzorNxn7Jwn7FwnrFvnrBvna5tm61tm61smqtrmKpqmKdolaZnlKVmk6NlkqNlkaJkkKBjj5xfi5ldiJhch5ZbhpVahZJYgpBXgJBWgI5Vf45Vfo1UfYxTfItTfIpSe4pSeolReohReYhQeYZPd4NNdIFMc4BLcX9KcX5JcH1Jb3xIb3xIbntHbXpHbXhFa3RCZ3JAZXFAZHA/Y28+Y249YWw8YGo7Xmk6XWY3WmQ2WGM1WGM1V2I0V2E0VmAzVV8yVF4xU10wUlwwUVsvUFouUFkuT1ktTlcsTVYrTFUrS1UqS1MpSlEoSFEnR1AnR08mRk8mRU4lRU0lRE0kREwkQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/ABUJHEiwoMGDCBMqXMgwIYCGCBNBnEixosWLGDNOBMDxYqKPGkOKHEmypEGOKCt+XGmypcuXMBWhnDlxpc2YOHPqbDjzIUSbQHcKHbozJUWgIIkqbSmRqE+VN5dKHclSJ9KqDbFO3eoxqkuvBsFG5ErW4lWmTWumLcs2ZNCSSbu2nZtRq8i1denqVQkXr8a4Tvey9UtVqVHBMpcSJrn4ZU/Eh3c2Zly059O5jyVrxmk5ctnOiPd2pomZdM7JTDmPFt0xNGTLkIWi/poz81jXuLl6Lmg3t1mps0VeDivWt/GtZ4+XbH2ROd2rgJUvbOxzOMTqCYN/hR5desXL1heC/5/Lvbj38ybLa0fP3iz09r8Hrhe4dr5spPA90tevyP7Qt/m5V5d/RPUW4IF3IajggpxtFZ53BJb2oEPOMUhfdxZmqBCAovG0kYftJSddWhMS9FSEx3HYYXYD7SYTc5OVqJyBMxYEGkEoQuibjBgSJ56G8PXYX45AsiWjfO+BWGRsDSp3pHRPYhSlhAtOSZGVRppmI3oVatQlbjea+KVxWCJU5mertagllGcKNKZroxkV5nlvmtkmWXHm6aKTe75YZ256ugkbgnESmqagfS7J3pyIKmqhbVs6+uifkj5aqaREXjqikJoqqGKnC4oIqqdJjnqgeqYGqB6nqRqHaqv5cdwH66n4zUorjbaih2uuuibIK4K7/pqiecIO+2mxvsmKrLGlLpubss66Wmu0zMZIrUPIcZrostviFOOa1ELaFqPOkqvboeWie26h6bK7bp7c6nnncvC2q66D93Y6m7tZigtqsH6Ci2a3ih5ro8D9wiqqnfPq1PCt02LbaqbelhctwGaetuqyBitE8F8WI7uweAj3NXKu0JLsL1odKxyyx/mmR+ysq37L70sYp/oqw/XGRHHBzZ4kL6XX3hUxzzcXDVPLYiat9NKsHmzu00tbNDXVEhKNNZ5ab42npgEBACH5BAEKAIsALBYAFQCzAGsAh/Wi2/Si2vSh2vOh2fKg2fKg2PGf1/Cf1/Ce1u+e1u6d1e6d1O2c1Oyc0+yb0+ub0uqa0eiZ0OiYz+aXzuaXzeWWzeKUyuGTyeCSyN6Rx92QxtqOw9iMwdeMwNeLwNWKvtOJvdOIvNGHu8+FuM2Et8uCtcqCtMmBtMiAssZ/scN9rsN8rsJ8rcF7rMB6q795qr55qr14qLt3p7p2prh1pLVzorNxn7Jwn7FwnrFvnrBvna5tm61tm61smqtrmKpqmKdolaZnlKVmk6NlkqNlkaJkkKBjj5xfi5ldiJhch5ZbhpVahZJYgpBXgJBWgI5Vf45Vfo1UfYxTfItTfIpSe4pSeolReohReYhQeYZPd4NNdIFMc4BLcX9KcX5JcH1Jb3xIb3xIbntHbXpHbXhFa3RCZ3JAZXFAZHA/Y28+Y249YWw8YGo7Xmk6XWY3WmQ2WGM1WGM1V2I0V2E0VmAzVV8yVF4xU10wUlwwUVsvUFouUFkuT1ktTlcsTVYrTFUrS1UqS1MpSlEoSFEnR1AnR08mRk8mRU4lRU0lRE0kREwkQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/ABcJHEiwoMGDCBMqXMgwoaKGECNKnEixosWLBAFUVMQRo8ePIEOKRAig5ESOKEeqXMmy5cCSMCOinOmyps2bDWHqlEkTp8+fPnVqlJjy51CgSFnGpPjQqMmkUEcehSh0p0uhUbMGXXrQqsiqU7WK/RqW4dOPYM+OXXtR7US3FsGynRsXZNmKWOnqpXo3bl+JXBs23Sv2L0bDVIl2JCxwsNGrP2c6pls0qE3EISUvptzzJma7NjVXXiua8V7RnUmnhmzZJerJqmGbnluasGylSD9jlDy79+zRvlvqVjn84u3gyJPj7r2Z6XHleOEm/dv0ucPGCYsrz3uaoHWDjr9D/18od7x5p4HPq6+Znu5U7e/Xt+09VLvA+vLzK5TOV7///6ABKKBH7ZknXksH5ubVgAMBx5CDvpXH4IT7pSWfeAliqFdaBfp3lIb3JcfhguM992FzDW5mWILoWUjhImHV9pJ5HOpnHX8F4YgdYxK++NJfOiLHnY189agQi1F1uB6STAm5439MygQdhEuyFKVWvB105Vgo7rZlVDKm+KVYYz6Z3GveraZclzyV+Fp1mi2JJJu+vWlnmWRSuYiaa77ZWJxQohZomFn6KGCYf+JpqG187rkohXo++qKikg5oX6XyKYmpgENuyqCRnv5XY6gAjngpqaaNiqqoVa1qKYmuet0YZKzqnUrrZbe+amuue3XKK42t/nqeqsKKOGKxxpqKrJDHLsssqM7OBu1NlHpqIqw4RbpspJq61ui238IIFaLOkouloNHuiS6Xfpbb7rl2ghtvnmi6Wy+75hq0q3/3xhbuj/vaCChn2t6HLaaF6lUwjMGiunBW4hEbarVJNpsuj6YGvFADdaWrbE0PZzQrrRKvlLBZB/86rUj56tuws76q1C9JLkbb7Ufz0lxysRofeWeFK1/M8p10Ghyz0Cb/TF7KSMv87tI9Ny3YujlJDVTLVvtLcdZJb821yZsGBAAh+QQBCgCLACwXABYArwBmAIf1otv0otr0odrzodnyoNnyoNjxn9fwn9fwntbvntbundXundTtnNTsnNPsm9Prm9LqmtHomdDomM/ml87ml83lls3ilMrhk8ngksjekcfdkMbajsPYjMHXjMDXi8DVir7Tib3TiLzRh7vPhbjNhLfLgrXKgrTJgbTIgLLGf7HDfa7DfK7CfK3Be6zAequ/eaq+eaq9eKi7d6e6dqa4daS1c6KzcZ+ycJ+xcJ6xb56wb52ubZutbZutbJqra5iqapinaJWmZ5SlZpOjZZKjZZGiZJCgY4+cX4uZXYiYXIeWW4aVWoWSWIKQV4CQVoCOVX+OVX6NVH2MU3yLU3yKUnuKUnqJUXqIUXmIUHmGT3eDTXSBTHOAS3F/SnF+SXB9SW98SG98SG57R216R214RWt0QmdyQGVxQGRwP2NvPmNuPWFsPGBqO15pOl1mN1pkNlhjNVhjNVdiNFdhNFZgM1VfMlReMVNdMFJcMFFbL1BaLlBZLk9ZLU5XLE1WK0xVK0tVKktTKUpRKEhRJ0dQJ0dPJkZPJkVOJUVNJURNJERMJEMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI/wAXCRxIsKDBgwgTKlSoaKHDhwYBQJxIsaLFixgXKtqY8SKAjx1DihxJEuHGkyUXflyZsqXLlyZPooQ5cKVNmjhzipTZEKLNnz5vUuypsyhFiRVnKvzJlKlKkEM5Gp36FOnQqiwROk1oFSJPqmAjCh05NijUkDylhgXblOxZi1kzplW6dirQkHE75rU4t+7avR7f4hWcVKbful0xEnbbke7hxxUXk5TsFbLlyIldUr7MeXLRzJ1DiwQNk7To05Htol6tmC3r1xNNl4ZNe+nf2rgLyqa5O7dvtXyJou7tW6Bpw8GB634MuLFl0lKVO4wunCBx3mUbS+csvPp0gt4ht/9Fi7y4+ZpNr8f8KrqreuPWO6dvPpF9e6SbD0LNH3b+zu2cZWfWe3ZttRNs/HFFIFV3nedgaQn+5ld4rh1EYW0XCuTYdAAOlOFhG8bnYIgMdciafbpFWNeHGtb3EItr9ZUifZZliJSJHvYkG4xgzQXceKddCFV54M1EGY9U+WhkeqjZeKOSSzIUGpRLNhjkUmfJuAiNiyCZJJTWCTglVgrm5+WXWqK3YIwOzSdmQWf2mJZWGMLoH4evoThinPXxGRaJ5uGIkaDcPWghoV4hauiJipbo56KiAcrho5AGKemhjVZaJ5Fw6qnpp1TO+emo64lK6qmopqrqqqy26uqrsMb/KutsUs7qII2X2jqcmJ7qyhqQGprq669MBpvmsPf5RyWyp7nJkpLM7npnl8JGG9q0xmZqLVsGFknptp+92SW4nYXHJVfkymluYGume1GvcInrLknHxmvlvClBq1ix+Ja0rL389kvev7E5267AneqLGbYIa1dvwcA2PDCnAJ8rcWG5PnTvxf99G+bBHCfk8XIhl2zyySinrHKrI68G8nkZm2cxqBQvujGqD9/aLc4+VsrwqATr/HOlobbskp0G86ywSupq7KaqS2P5clQZDw10tWWq6HDNYt18KrxdyztS1FqJfTWPVo8NZptaE33Uzkf37BPCXreUc8oz08v1ylNjBrxyucUFBAAh+QQBCgCLACwVABUAtABpAIf1otv0otr0odrzodnyoNnyoNjxn9fwn9fwntbvntbundXundTtnNTsnNPsm9Prm9LqmtHomdDomM/ml87ml83lls3ilMrhk8ngksjekcfdkMbajsPYjMHXjMDXi8DVir7Tib3TiLzRh7vPhbjNhLfLgrXKgrTJgbTIgLLGf7HDfa7DfK7CfK3Be6zAequ/eaq+eaq9eKi7d6e6dqa4daS1c6KzcZ+ycJ+xcJ6xb56wb52ubZutbZutbJqra5iqapinaJWmZ5SlZpOjZZKjZZGiZJCgY4+cX4uZXYiYXIeWW4aVWoWSWIKQV4CQVoCOVX+OVX6NVH2MU3yLU3yKUnuKUnqJUXqIUXmIUHmGT3eDTXSBTHOAS3F/SnF+SXB9SW98SG98SG57R216R214RWt0QmdyQGVxQGRwP2NvPmNuPWFsPGBqO15pOl1mN1pkNlhjNVhjNVdiNFdhNFZgM1VfMlReMVNdMFJcMFFbL1BaLlBZLk9ZLU5XLE1WK0xVK0tVKktTKUpRKEhRJ0dQJ0dPJkZPJkVOJUVNJURNJERMJEMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI/wAXCRxIsKDBgwgTKlzIUCGAhhAjSpxIsaLFixgHAthoUVHGjyBDihwpcKNJiopSklzJsiVLkzAlppzpsqbNmxBh6mw4syfOn0BdxkQ4FGFPj0GTtkRKkqNEpwdpKp06UmpIqBSxEmRKtSvGo1dBPvRKVuRRlRi1ph1btu1FsGlfup1b0apFtivx0t27kGtFvXn5ChaKEzDhwRoRKy6plu7JwkANNy26d+fiyjole82sOWzQzhk5NyZr+fJczoMf1wTdkvVa1YJdm54Ke3ZStHX9JpVt+25CpLp5Cgxesizx3m+3TuR6nKxd5NBv+4xO/efZ5tUX4uVdPDHd67izT/8cy917+Zvgn4vPeV5je/Tg18s3e3a+fZBw7yunih1+f/0GqddXeIP9B+CBNhnY1X8KMjifgLOx5WB3CA43XYEODSSgVZ0pqNh11ekFIkHv9ZYeYtiNVpCKwz1Yn3gqsnhgfiiyh5pw90HIl4d1zWiiSzxWaBxLQQppXJFGIVlWiaYpuV90ta0oHoEyOUkaZSTK2CSPVPZ2Y5ZRRndhgDpGKBqYWE4Zn3yiPdamkfO1KWdpcGY3J2Nf1gnjme7Rqeeefi4S6J92poknofqF6R2i9zHJ6I+P6llmpC5OSml2I16a45qaypdel50i96mloS42aqnrnYhqqi+uyiqprs6/BqtCVsZa1Uez2vrhmLpCl2mvJnIK7JaqDmvqqLUa65+wyqLIbLPO0ghtQ45+xeu02mkJJKjYHjSodQxV+2iejmm76puYKWrrnadlpuyc5v707bpy8qUuo/+hay+qpJLbLU7SEmXovzX9mtC9BK9UbIYJW/dpw24hm2ydExP5sLK5krhswLpynK24A3ocq8Efx/vWtR0/K/C89FVMcaslsxySy5Ki7G29EFvsob45K5yVuz2Xi3DQtJlMdGSMBgQAIfkEAQoAiwAsFQAVALQAaQCH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypcyFChooYQI0qcSLGixYsFAVRUxBGjx48gQ4pMCKDkRI4oR6pcybIlwZIwMZp0SbOmzYUwcyrUiZDnzZ9AWebU2JNoxJlBkyq9GPMgUopPPxpdSjXk1JcgrzKNWrWrVa1bPQ71Sjar0K1jy6qF6hIsxLRr4zZ0K5Iuw6Zy85K8aRen3r+AVT4MvGgwX6B9Q6YEvJhwXpQd9UI23DZpYoyTI8fNTNmxV86a106ueXll6Y2Z/zb2LBpy4M5KQ5+EDXQ1a9MJB9NmqHsvzd23a1IGjnB48JGnjytviXe5859w5U5Nvmj6c4tDuaolSl0g9+sVszf/j6v9bXfw3rOjX68yOvv3YssHJS4cvlPPtnnLts+/v/+D9AkU4EADDljVec4ZVeBACJI1HnjEKbhfYZrZZeBS7v1XXUGcZZSgeuzRJ99LfV1omXgNLiffiISh+KBzBroIkYknigcfjRThWKNP7+k4o2cZhsiSjxiyCCGRBk0YWIq3IUngdU46pmRDU+JXZZRlVQkgll2NtiWXZLlWXH7KdcihmD2ClqaZAqam4Y2gRRbnmyHGaSeadEJpZ5ts5nlkn336+SeefGop6HFeJmnooYheySh/YD4q6aSUVqock5Y69mKm6wXJ6XU2fvqep6I+t2mpoKKq6qqsroppq2WduQorkDzOeluotrImY66auvgqr235aiSwB/pK7JIoHtsiiMp+tlOtzS5FJoPDRvsboR522WygrUWa55xyJWrrnZu5Oeudi9aGbavkhpuuqOA+tq256P2KnrjgyXrotCpCO6m3XeH6l7157qqXvqgKLJ2/rZK6Eo0Kz4qwSPwaZHCuBC+Eb1EXWysYvU4Jm7HHFHKbkbEkj9QuScmm/LHJFjPrssogPzvxzKhVHPLIOBP4LlY9uwSwYwEBACH5BAEKAIsALBkAFgCtAGcAh/Wi2/Si2vSh2vOh2fKg2fKg2PGf1/Cf1/Ce1u+e1u6d1e6d1O2c1Oyc0+yb0+ub0uqa0eiZ0OiYz+aXzuaXzeWWzeKUyuGTyeCSyN6Rx92QxtqOw9iMwdeMwNeLwNWKvtOJvdOIvNGHu8+FuM2Et8uCtcqCtMmBtMiAssZ/scN9rsN8rsJ8rcF7rMB6q795qr55qr14qLt3p7p2prh1pLVzorNxn7Jwn7FwnrFvnrBvna5tm61tm61smqtrmKpqmKdolaZnlKVmk6NlkqNlkaJkkKBjj5xfi5ldiJhch5ZbhpVahZJYgpBXgJBWgI5Vf45Vfo1UfYxTfItTfIpSe4pSeolReohReYhQeYZPd4NNdIFMc4BLcX9KcX5JcH1Jb3xIb3xIbntHbXpHbXhFa3RCZ3JAZXFAZHA/Y28+Y249YWw8YGo7Xmk6XWY3WmQ2WGM1WGM1V2I0V2E0VmAzVV8yVF4xU10wUlwwUVsvUFouUFkuT1ktTlcsTVYrTFUrS1UqS1MpSlEoSFEnR1AnR08mRk8mRU4lRU0lRE0kREwkQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAj/ABcJHEiwoMGDCBMqRKhooUEAECNGdEgQAMWLGDNq3Mgxo6KPDiWKHAlx4cSOKFOqXInxo8uEI2GKRDiTpc2bODW63PnwJEaJBUnmHEq0qMCdDYOW7OhTYE2jUKM65fiy4lKVTZteTCq1a8irHpVatJl1Y1WvaHtq3Qj2ZluPPNPKXSSU6ViibykiBTk37VO2d4vmdYi079y1GQMbVdySr2G5jBOjjaz3sWWmky9rlkp58ebPeCGDHk22b2fSqEOaTs36pmOzXFvL5tg5rs6zD2frPkiZ72u9SX8PPL27+FGCsSsPTG68uXPPNpmPDkw893DWiGFL/7x0sEyn1U0D/01ZGHt2k+ct16W6t7X3r6lJvk+4F/fz++u12+67vWv/rn+xZ99c/y0y4EIHIndZeo0VuFmC9AmHWnhbfeaggS0pd99s/40loUF8nXbhhpr1t9R+y1Xl3YiPsZhahx7WV957LhL4IYWXwXhXfcPRKFt5VuHYInrejUdfazz2yOCDX8m3ZI1pyZhUfi9e6CRwrEkZopE/QtlYl0mCJ2SOXhJWZpTtBeUchNoVBySJR31425n8ybkhmwjaiSScEeoJIp583vlmQWkGauhBWoZ56KIMycjoo5BGKumklFZq6aWYZqrpppx26umnoIYq6piiyrZkqboFeByqqcaEnJ+squEnX4qAxirelYraqpmTQA2q66680vrrhLMqOCyxqh5r3qnKEsjbfM3WKR2p0UblK23VFpUrYNRmq5CUKCXrrYCOcsvluOSCa2636L6qLm3QtgvcthqxKy+hhd5bIor6kklnv0T9C/DABBds8MEIJ1yRwoYxa6jA7p0raa3PUQnptXBeOXG+L/4U7MXlUmSvgCLzGu9z9NJ0MksYi1VspC2rtTJ5HKts8aMU0+WqUe8qdPPFHv/MspYlO4ypyQEnauXMmWqcdM8mHSt0dCEPLG5OKetrtEoxay1XzgzjBLFcAQEAIfkEAQoAiwAsFwAVALEAagCH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypcyLAggIcQITacSLGixYsYM2pcGDFhx4WKNoocSbIkyYcWUSJUxNKky5cwXarEOHMgy5sxc+rcqRDASYI3g/IcSvRlTZEzg4YsyjTn0pE+YUZdhLOpVZdVN06VavOqV5JKtfLc+rUsRqUtaRIla7btxLBu48oFm1ZtUbZz8wLVy7fvULw7AfuNKXhw3sJmJY71ihjq0bgRGxv+GvlwZMkx617UzPQy5rsfcwpe+rQiaY86K+tVfLV06YauGT+W+3kyZdu4c+sOTLD2oq2+m77eLfa33eBMsxJHilzgbLlwl0sfinb49Oslq3PGLtB6Ue9Eq3P/P7sdZPm50cerpwt+fPuub2HHfb8e4VT6VAc2rz+/p83yWRWGH3+DkSVebwRi995zDiE2oG0P2sYggwkqN9iAnlG4l3tCQchThBeihRuIptWX3mQkysefhRCmuJKLKE4H44YJcncebDPWqNeNL+pYIYv/8eijetrl6Nd+Q47HWpJM6heafk3W6FlvGkZJXIZRqWYld1hiuaWSGTr35JfXTekkkmRatqRzada3ZpsJognnnHSWZWSdfQGJ53Un7imjiH7yqV2g0hUpJKE7GnooougZyuhuRT5K3IGSQtphpZMuimmem6Z5Z6dW6QlqnpeOGmKfpiYqaqqNfsrqh6/GnUqgnLIGVuVtr2o515ubmknbmJh6CdlloHZJK3O+SmrsrWMR26mxv/LaJn3CRuvnqmLqStu1pdoHbK0wUeoRs+BqFClH5e6kKKauhqtouwRii9qHjj6KKkfkmjuovYBOpG1m/SJ6LkPJOtVtoOviWzDA8P4orrfV6tRwjQ8ftOyx5d5rELTpZqdpts52nN1FC4t81b8my4Zxykh9GRAAIfkEAQoAiwAsFwAVALEAagCH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypUCGChQUUQI0Z0SLGixYsYM2rcWBCAR4cSE4bkSLKkyZMoBXpcKVIRRogpY8qcmXKlzYcuN8KkybOnz4M2gxLMWZLoz6NIawZtKHDnSadJo0rFKLQpTaMcmU7dipKlVZ5YM3rlSpak1rAy0VasWratTqRqFy7V6rauXZNs7+pFGHdmX4Yf9woebJEu4cF//R6Omnix3cZcJ/6EnHYy1LsSKTuemnlv5stRA2sULfWz5qOde8ZlanitSpGqR3oGnZRua7kEb6Om/Xjz5tO+gwsf/nJo8YHAiSv/mjxn8uUdffOmOB36WtLWs/PMq71716VtdSP/FZ+d++Cx18l7T4h+vXu8d9W/du1Q/vvDRO2fvW+dfH7sKonWl3384dcReMYV2N9C1SH3F4HhKajQdA0K1552BJpW4XyLmVfeTxCSNdd7IVK12VwAfjhTiSIiSCKL7MHY4oXuyRidcjS+mJWNbvE4XIqASVjgTQgRKaSQKPpo4JFMtvRck9mlliCU/Jk21IZUDqehc7Jlqd2WW3rpXZiLSCnml59d+eSZgpn5FZvrSQankGvOaeedeOap557w8VkjkH4S52GgFrpIKI5GHrpcjopa2OijkEYq6aQ9KUlpaIBeqtegmto1YqeCJQnqpklaOmpJpTJ6am2lrlqXqK4moLWaobH6JKdBnKoGqpu5ZQoWlnxaWeRWvDZKZl3CQgpmnU9pqOyyzJqU7KPLYtbls9MiC6ypY6bZZmG+Zlnsj4naeeuitM4ZbVmwdvhoqh2Ge2e7k4lVbqCf7qZZvofmGtO4uKL4rrzNAjwQvI1yy6CzMSJcq05gAkbvwy9BK3G6FF9UrVwYZ6wxw/Xd63FG2XKsMMUGDzsySueuTKyYAQEAIfkEAQoAiwAsGQAUAKwAaQCH9aLb9KLa9KHa86HZ8qDZ8qDY8Z/X8J/X8J7W757W7p3V7p3U7ZzU7JzT7JvT65vS6prR6JnQ6JjP5pfO5pfN5ZbN4pTK4ZPJ4JLI3pHH3ZDG2o7D2IzB14zA14vA1Yq+04m904i80Ye7z4W4zYS3y4K1yoK0yYG0yICyxn+xw32uw3yuwnytwXuswHqrv3mqvnmqvXiou3enunamuHWktXOis3GfsnCfsXCesW+esG+drm2brW2brWyaq2uYqmqYp2iVpmeUpWaTo2WSo2WRomSQoGOPnF+LmV2ImFyHlluGlVqFkliCkFeAkFaAjlV/jlV+jVR9jFN8i1N8ilJ7ilJ6iVF6iFF5iFB5hk93g010gUxzgEtxf0pxfklwfUlvfEhvfEhue0dtekdteEVrdEJnckBlcUBkcD9jbz5jbj1hbDxgajteaTpdZjdaZDZYYzVYYzVXYjRXYTRWYDNVXzJUXjFTXTBSXDBRWy9QWi5QWS5PWS1OVyxNVitMVStLVSpLUylKUShIUSdHUCdHTyZGTyZFTiVFTSVETSRETCRDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACP8AFwkcSLCgwYMIEypcyLChw0UAHkqcSLGixYsCFWGsCKDjxo8gQ4pcpKikxJIoUzrsyHKky5cwDabUqFAlQpsHWeqMybPnxpkmDwZ9OHSgzqM+kyplCBRlwaIThx6durSq1YFNn4KkCXGqx6tgOVKcSRAqxqBeo4YF2zJqUa4jaSI9aXYtz7kny/KU+5UoTrt3qVqEC1OuW7KAe+Idq5SwX6eJfbaNHBMyZcVnqzomermz58+gB1/dHLq06dOob4Ylnbq169eh+1KUDbs21oQRIYrVrdq279wCga8kKNy38ePIkyu3DZd174ymi190Tpkm9d7X7U6eXtdz94bfIy//Hvt3ueu0FbOahz3+cHil0qvGt7p98HvK9RnmBz2f8fr/yPVH3EMCGgVga1wVGNxtB6YmYIK0BdeXcwo2eBlh6DF4HGkVirfQfSRR16FdlhkVoXHfgYgaYhLu91mHTak44mpAtbgTajPuVlqMfLnI312pqdciezDlSGJ5vLFnJG5LHpnda00WFCVgTyp50YkWnpcjllkqyeWNXa7nFZdhlmnmmWimqeaabLbp5ptwxinnnHTWaeedeOZp3pR6hrVflX3KB2ZGKgYKn2AhlmjoWmNGJOSibDXqKJKQ0jcmVoVWGlOG0GmaWHue4kdmqIDxSepHgCpk6qmYpprTqKyCuUcpgYPG6p6itIJq64cxznbprg7xmKmNPgL7lLDDdlWsscfyaNGyzDZb45XR3ppstT/Nim1PuG7bmLfghivuuOSWeqartUGrXLd71gogi/9x+t+jyzV6oLMEglWlpKt2huxKsMYFIr8Bv4avfu5Wpi1xkt47LcK6Cgwvk/KuNzHFiBbWK8QJWyxjwxofrGrH8wLM70vIDlwwmieHvHFD/QJo714vx1oxyg/vGrFLF9uqrkjs+qxvbQEBADs="},{"name":"GG!","kind":"png","data":"data:image/png;base64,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"},{"name":"LET’S GO","kind":"png","data":"data:image/png;base64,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"},{"name":"HYPE!","kind":"png","data":"data:image/png;base64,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"},{"name":"THANKS","kind":"png","data":"data:image/png;base64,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"},{"name":"BRB","kind":"png","data":"data:image/png;base64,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"},{"name":"WOW","kind":"png","data":"data:image/png;base64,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"}];
function nxOpenMedia(kind='gif') {
 const c=currentChat();if(!c||$('message').disabled)return;
 const uid=user?.id,token=epoch,active=()=>uid===user?.id&&token===epoch&&chatMatches(c.dm,c.id)&&!$('message').disabled;
 nxMediaHub(kind,active,item=>{if(!active())return false;if((pendingImageData||nxFileDraft)&&!confirm('Replace your current attachment?'))return false;clearPendingUpload();pendingImageData=item.data;pendingImageName=item.name+(item.kind==='gif'?'.gif':'.png');renderUploadPreview();$('dialog').close();return true;},()=>{if(active()){$('dialog').close();$('uploadInput').click();}});
}

function clearPendingUpload() {
    nxCancelRecording();
    nxFileDraft = null;
    uploadVersion++;
    uploadProcessing = false;
    pendingImageData = '';
    pendingImageName = '';
    $('uploadInput').value = '';
    $('uploadPreview').hidden = true;
}
function renderUploadPreview() {
    $('nxPreviewFile').hidden = !nxFileDraft;
    $('uploadPreviewImg').hidden = !!nxFileDraft;
    if(nxFileDraft){
        $('uploadPreview').hidden=false;
        $('uploadPreviewImg').removeAttribute('src');
        $('uploadPreviewName').textContent=nxFileDraft.name;
        $('uploadPreviewMeta').textContent=(nxFileDraft.voice?'Voice message · ':'')+nxFileLabel(nxFileDraft.size)+' · Ready to send';
        return;
    }
    if (!pendingImageData) {
        $('uploadPreview').hidden = true;
        return;
    }
    $('uploadPreview').hidden = false;
    $('uploadPreviewImg').src = pendingImageData;
    $('uploadPreviewName').textContent = pendingImageName || 'Selected image';
    $('uploadPreviewMeta').textContent = 'Ready to send';
}
function openAccount() { return nxOpenProfileEditor('identity'); }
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
$('clearUploadBtn').onclick = clearPendingUpload;
nxInstallFileInput();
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
// Voice and video: direct WebRTC mesh, with optional authenticated TURN fallback.
let voice = null, voiceStarting = false, voiceGeneration = 0, voiceRelayCache = null;
const NX_QUALITY = {360:{w:640,h:360,b:650000},720:{w:1280,h:720,b:2500000},1080:{w:1920,h:1080,b:6000000},1440:{w:2560,h:1440,b:12000000},2160:{w:3840,h:2160,b:24000000}};
const NX_MEDIA_DEFAULTS={quality:720,fps:30,screenQuality:1080,screenFps:30,screenHint:'motion',uploadBudget:24,mic:'',cam:'',speaker:'',ptt:false,key:'KeyV',noise:true,echo:true,relay:true,relayPreferenceVersion:1,audioMode:'voice',audioBitrate:0,videoCodec:'auto',adaptiveVideo:true};
function nxMediaProfile(kind){const screen=kind==='screen',quality=Number(screen?nxVP.screenQuality:nxVP.quality),fps=Number(screen?nxVP.screenFps:nxVP.fps);return {...(NX_QUALITY[quality]||NX_QUALITY[720]),fps:(screen?[15,30,60,120]:[15,30,60]).includes(fps)?fps:30};}
function nxMediaCap(kind,peers,active){const q=nxMediaProfile(kind);const desired=q.b*(q.fps===120?2:q.fps===60?1:q.fps===15?.45:.65);const total=active.reduce((sum,k)=>{const p=nxMediaProfile(k);return sum+p.b*(p.fps===120?2:p.fps===60?1:p.fps===15?.45:.65);},0);const budget=(Number(nxVP.uploadBudget)||24)*1000000;return Math.floor(desired*Math.min(1,budget/(Math.max(1,peers)*Math.max(1,total))));}
Object.assign(NX_UI_PATHS,{music:'<path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',screen:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8m-4-5v5"/>',screenoff:'<path d="M3 3l18 18M10 3h9a2 2 0 0 1 2 2v9M3 8v6a2 2 0 0 0 2 2h11M8 21h8m-4-5v5"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>'});
function nxVoicePrefs(){let old={};try{old=JSON.parse(localStorage.getItem('nx-voice-settings')||'{}')||{};}catch{}const p={...NX_MEDIA_DEFAULTS,...old};p.relay=old.relayPreferenceVersion!==1||old.relay!==false;p.relayPreferenceVersion=1;for(const k of ['quality','screenQuality'])if(!NX_QUALITY[p[k]])p[k]=NX_MEDIA_DEFAULTS[k];for(const k of ['fps','screenFps'])if(!(k==='screenFps'?[15,30,60,120]:[15,30,60]).includes(Number(p[k])))p[k]=NX_MEDIA_DEFAULTS[k];if(![6,12,24,48].includes(Number(p.uploadBudget)))p.uploadBudget=24;if(!['motion','detail'].includes(p.screenHint))p.screenHint='motion';if(!['voice','music'].includes(p.audioMode))p.audioMode='voice';p.audioBitrate=nxAudioLimit(p.audioBitrate);p.videoCodec=nxCodecChoice(p.videoCodec);return p;}
const NX_PTT_KEYS=[['KeyV','V'],['KeyB','B'],['KeyG','G'],['KeyT','T'],['F8','F8'],['F9','F9']];
let nxVP=nxVoicePrefs();if(!NX_PTT_KEYS.some(([key])=>key===nxVP.key))nxVP.key='KeyV';
function nxSaveVP(){try{localStorage.setItem('nx-voice-settings',JSON.stringify(nxVP))}catch{}}
function nxVoiceScope(){const c=selectedChannel();if(view==='server'&&c?.kind==='voice'&&!c.archived)return {kind:'server',scope:c.id,name:c.name,server};if(view==='dm'&&dmId){const f=friends.find(x=>x.id===dmId&&x.state==='accepted');if(f)return {kind:'dm',scope:dmId,name:friendProfile(f).username}}if(view==='group'){const g=nxCurrentGroup();if(g)return {kind:'group',scope:g.id,name:g.name}}return null;}
function nxVoiceMatches(v,s=nxVoiceScope()){return !!v&&!!s&&((v.kind||'server')===s.kind&&(v.scope||v.channel)===s.scope||(!v.scope&&!v.channel&&s.kind==='server'));}
function voiceProfile(uid){return uid===user?.id?me:people.find(x=>x.user_id===uid)?.profiles||friendProfiles.get(uid)||[...(voice?.peers.values()||[])].find(p=>p.uid===uid)?.profile||{id:uid,username:'Member'};}
function nxVoiceButton(label,icon,fn,active=false){const b=nxIconButton(btn(label,()=>guarded(fn),'ghost'),icon,label,true);if(active)b.classList.add('nx-call-active');return b;}
function nxOutgoingAudioAllowed(v,prefs){return !!v&&!v.muted&&!v.deafened&&(!prefs.ptt||!!v.pttHeld);}
function nxStopSharedAudio(v){try{v.screenAudioGain?.disconnect();}catch{}v.screenAudioGain=null;const track=v.screenAudio;v.screenAudio=null;try{v.screenAudioSource?.disconnect();}catch{}v.screenAudioSource=null;if(track){track.onended=null;track.stop();}}
function nxMicState(v=voice){nxCaptionPrivacy();if(!v)return;const enabled=nxOutgoingAudioAllowed(v,nxVP);v.stream.getAudioTracks().forEach(t=>t.enabled=enabled);if(v.mixTrack)v.mixTrack.enabled=enabled;if(v.screenAudio)v.screenAudio.enabled=enabled;for(const p of v.peers.values())if(p.audio){p.audio.muted=!!v.deafened;p.audio.volume=p.volume??1;}}
function nxToggleMute(){if(!voice||voice.deafened)return;voice.muted=!voice.muted;nxMicState();nxRefreshCall(voice);}
function nxToggleDeafen(){if(!voice)return;voice.deafened=!voice.deafened;nxMicState();nxRefreshCall(voice);}
function nxVoiceControls(v){const controls=el('div','voice-actions nx-call-controls');const mute=nxVoiceButton(v.deafened?'Microphone off while deafened':v.muted?'Unmute microphone':'Mute microphone',v.muted||v.deafened?'micoff':'mic',nxToggleMute,v.muted||v.deafened);mute.disabled=!!v.deafened;controls.append(mute,nxVoiceButton(v.deafened?'Undeafen':'Deafen',v.deafened?'audiooff':'headphones',nxToggleDeafen,v.deafened));const cam=nxVoiceButton(v.camera?'Turn camera off':'Turn camera on',v.camera?'cameraoff':'camera',()=>toggleCamera(v),!!v.camera);cam.disabled=!!v.cameraBusy;const screen=nxVoiceButton(v.screen?'Stop screen sharing':'Share screen',v.screen?'screenoff':'screen',()=>nxToggleScreen(v),!!v.screen);screen.disabled=!!v.screenBusy;controls.append(cam,screen);if(!v.screen&&navigator.mediaDevices?.getDisplayMedia){const withAudio=btn('Share screen with audio',()=>guarded(()=>nxSetVideo(v,'screen',true)),'ghost');withAudio.disabled=!!v.screenBusy;controls.append(withAudio);}if(v.screenAudio){controls.append(btn('Stop shared audio',()=>{nxStopSharedAudio(v);nxRefreshCall(v);},'ghost'));}controls.append(nxVoiceButton('Soundboard','music',nxSoundboard),nxVoiceButton('Call settings','gear',nxVoiceSettings));const leave=nxVoiceButton('Leave voice','phone',()=>{leaveVoice();drawVoice()});leave.classList.add('danger');controls.append(leave);if(nxVP.ptt){const p=btn('Hold to talk',()=>{},'nx-ptt');p.onpointerdown=e=>{e.preventDefault();p.setPointerCapture?.(e.pointerId);v.pttHeld=true;nxMicState(v)};p.onpointerup=p.onpointercancel=p.onlostpointercapture=()=>{v.pttHeld=false;nxMicState(v)};controls.append(p);}if([...v.peers.values()].some(p=>p.audio?.paused))controls.append(nxVoiceButton('Enable audio','volume',async()=>{await Promise.allSettled([...v.peers.values()].map(p=>p.audio?.play()));drawVoice()}));return controls;}
function nxPeerMediaState(pc){
 const state=pc?.connectionState;
 if(['connected','failed','disconnected','closed'].includes(state))return state;
 if(!state){
  const ice=pc?.iceConnectionState;
  if(ice==='completed'||ice==='connected')return 'connected';
  if(['failed','disconnected','closed'].includes(ice))return ice;
 }
 return state==='new'?'new':'connecting';
}
function nxCallStatus(v){
 const peers=[...v.peers.values()],states=peers.map(p=>nxPeerMediaState(p.pc)),n=states.filter(s=>s==='connected').length;
 if(v.pollOfflineSince!=null)return n?'Media connected · signalling reconnecting…':'Reconnecting…';
 if(!peers.length)return 'Waiting for participants';
 if(n===peers.length)return 'Connected · '+n+' '+(n===1?'peer':'peers');
 if(n)return 'Connected '+n+'/'+peers.length+' · reconnecting peers';
 return states.some(s=>['failed','disconnected','closed'].includes(s))?'Reconnecting…':'Connecting media…';
}
function nxCallTiles(v,container){
    const grid=el('div','nx-video-grid nx-call-grid');
    const add=(track,label,key,remote=false)=>{
        const tile=el('div','nx-video-tile'),video=document.createElement('video');
        video.autoplay=true;video.muted=true;video.playsInline=true;
        const waiting=el('div','nx-video-wait',remote?'Waiting for video…':'Starting video…');const quality=el('small','nx-live-quality','Waiting for frames');
        const update=()=>{const ready=!!track&&!track.muted&&track.readyState==='live'&&video.readyState>=2&&video.videoWidth>0;waiting.hidden=ready;video.style.visibility=ready?'visible':'hidden';quality.textContent=ready?(remote?'Received ':'Capture ')+video.videoWidth+' × '+video.videoHeight:'Waiting for frames';};
        video.addEventListener('loadeddata',update);video.addEventListener('playing',update);video.addEventListener('resize',update);video.addEventListener('waiting',update);
        if(track?.readyState==='live')video.srcObject=new MediaStream([track]);
        tile.dataset.streamKey=key;const focus=nxVoiceButton('Spotlight '+label,'eye',()=>{v.uiSpotlight=key;v.uiLayout='spotlight';layout();});focus.classList.add('nx-stream-focus');tile.append(video,waiting,el('span','',label),quality,focus,nxVoiceButton('Full screen','expand',async()=>{if(tile.requestFullscreen)await tile.requestFullscreen();else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();else notice('Fullscreen is not supported here.')}));
        if(document.pictureInPictureEnabled&&typeof video.requestPictureInPicture==='function')tile.append(nxVoiceButton('Picture in picture','expand',async()=>{if(document.pictureInPictureElement===video){await document.exitPictureInPicture();return;}if(video.readyState<2)throw Error('Wait for video frames first.');await video.requestPictureInPicture();}));
        update();grid.append(tile);if(video.srcObject)video.play().catch(()=>{});
    };
    for(const [track,label] of [[v.camera,'You · camera'],[v.screen,'You · screen']])if(track?.readyState==='live')add(track,label,label);
    for(const p of v.peers.values())for(const [active,video,label] of [[p.cameraOn,p.video,'camera'],[p.screenOn,p.screenVideo,'screen']])if(active===true)add(video?.srcObject?.getVideoTracks()[0],voiceProfile(p.uid).username+' · '+label,p.uid+':'+label,true);
    if(!grid.children.length)return;
    const toolbar=el('div','nx-stream-toolbar');const heading=el('strong','','Streams');
    const gridBtn=nxIconButton(btn('Grid view',()=>{v.uiLayout='grid';layout();},'ghost'),'people','Grid view');
    const focusBtn=nxIconButton(btn('Spotlight view',()=>{v.uiLayout='spotlight';layout();},'ghost'),'expand','Spotlight view');
    function layout(){const tiles=[...grid.children];const spot=tiles.find(t=>t.dataset.streamKey===v.uiSpotlight)||tiles[0];v.uiSpotlight=spot.dataset.streamKey;const on=v.uiLayout==='spotlight';grid.classList.toggle('nx-spotlight-grid',on);gridBtn.setAttribute('aria-pressed',String(!on));focusBtn.setAttribute('aria-pressed',String(on));for(const t of tiles){const active=on&&t===spot;t.classList.toggle('nx-stream-spotlight',active);t.querySelector('.nx-stream-focus').setAttribute('aria-pressed',String(active));}}
    toolbar.append(heading,gridBtn,focusBtn);container.append(toolbar,grid);layout();
}
function nxCallPeople(v,room){
    const members=el('div','voice-members');
    const card=(uid,label,peer)=>{
        const profile=voiceProfile(uid),person=el('div','voice-person');
        person.dataset.voiceUser=uid;
        person.classList.toggle('nx-speaking',!!peer?.speaking);
        const name=nxWearIdentity(el('strong','',profile.username),uid);
        person.append(avatarNode(profile),name,el('small','muted',label));
        if(peer){
            const volume=el('input');
            volume.type='range';
            volume.min=0;
            volume.max=100;
            volume.value=Math.round((peer.volume??1)*100);
            volume.title='Volume for '+profile.username;
            volume.setAttribute('aria-label',volume.title);
            volume.oninput=()=>{
                peer.volume=Number(volume.value)/100;
                if(peer.audio)peer.audio.volume=peer.volume;
            };
            person.append(volume);
            if(Number.isFinite(peer.rtt))person.append(el('small','muted',Math.round(peer.rtt*1000)+' ms'));
        }
        members.append(person);
    };
    card(user.id,v.muted||v.deafened?'Muted':'You',null);
    for(const peer of v.peers.values()){
        const status=nxPeerMediaState(peer.pc);
        card(peer.uid,status==='connected'?'Connected':status==='failed'?'Connection failed':status==='disconnected'||status==='closed'?'Reconnecting…':'Connecting…',peer);
    }
    room.append(members);
}
function nxVoicePeerDiagnostic(p){
 const pc=p.pc;
 const state=[pc.connectionState||'unknown','ICE '+pc.iceConnectionState,
  'gathering '+pc.iceGatheringState,'SDP '+pc.signalingState];
 const route=p.route||(p.relayOnly?'Trying TURN':'Trying direct or TURN');
 const details=[...state,route,p.relayCandidates+' relay candidates'];
 if(p.iceErrors.size)details.push('ICE errors '+[...p.iceErrors].join(', '));
 if(Number.isFinite(p.rtt))details.push(Math.round(p.rtt*1000)+' ms');
 return voiceProfile(p.uid).username+': '+details.join(' · ');
}
function nxCallPanel(v,room){room.append(el('span','voice-live',nxCallStatus(v)));nxCallPeople(v,room);nxCallTiles(v,room);if(v.screenAudio){room.append(el('p','muted','Screen audio is being captured. Mute, deafen and push-to-talk also silence shared audio.'));if(v.screenAudioGain){const l=el('label','','Shared audio volume'),slider=el('input');slider.type='range';slider.min='0';slider.max='100';slider.value=String(Math.round(v.screenAudioGain.gain.value*100));slider.setAttribute('aria-label','Outgoing shared audio volume');slider.oninput=()=>{if(voice===v&&v.screenAudioGain)v.screenAudioGain.gain.value=nxAudioGain(Number(slider.value)/100);};l.append(slider);room.append(l);}}room.append(nxVoiceControls(v),btn('Personal captions',()=>guarded(()=>nxToggleCaptions(v)),'ghost'));nxCaptionMount(room);if(v.warning)room.append(el('p','error',v.warning));if(v.relayWarning)room.append(el('p','muted',v.relayWarning));const diag=el('details','nx-call-diag');diag.append(el('summary','','Connection details'),el('p','muted',v.relayEnabled?'TURN available · direct preferred':'Direct media only · TURN unavailable or disabled'));for(const [id,p] of v.peers){const row=el('p','muted',nxVoicePeerDiagnostic(p));row.dataset.nxVoiceDiagnostic=id;diag.append(row);}const media=el('div','nx-media-diagnostics');media.dataset.nxMediaStats='1';diag.append(media);nxPaintMediaStats(v,media);diag.open=!!v.diagnosticsOpen;diag.ontoggle=()=>{v.diagnosticsOpen=diag.open};room.append(diag);if([...v.peers.values()].some(p=>['failed','disconnected','closed'].includes(nxPeerMediaState(p.pc))||(p.pc.iceGatheringState==='complete'&&['new','connecting'].includes(nxPeerMediaState(p.pc)))))room.append(btn('Retry connection',()=>guarded(async()=>{const s={kind:v.kind||'server',scope:v.scope||v.channel,name:v.name,server:v.server};leaveVoice();await joinVoice(s)}),'ghost'));}
function nxCallEntryView(s,joined,state){
 if(joined)return {ringing:false,title:'Open current call'};
 const n=s&&s.kind!=='server'&&Number.isSafeInteger(state?.count)&&state.count>0?state.count:0;
 return {ringing:n>0,title:n>0?'Join active call ('+n+' joined)':'Join voice call'};
}
function nxCallCountScope(previous,key){
 return previous.key===key?previous:{key,count:0,at:null};
}
function nxCallCountApply(request,current,n){
 if(request!==current||!current.key)return false;
 if(!Number.isSafeInteger(n)||n<0||n>6){current.count=0;return false;}
 current.count=n;return true;
}
let nxCallCountState={key:'',count:0,at:null},nxCallCountBusy=false;
function nxPaintCallEntry(entry,s){
 const joined=nxVoiceMatches(voice,s);
 const key=user&&db&&s&&s.kind!=='server'&&!joined&&!voiceStarting?epoch+':'+s.kind+':'+s.scope:'';
 nxCallCountState=nxCallCountScope(nxCallCountState,key);
 const display=nxCallEntryView(s,joined,nxCallCountState);
 entry.classList.toggle('nx-call-ringing',display.ringing);
 entry.title=display.title;
 entry.setAttribute('aria-label',display.title);
 return nxCallCountState;
}
async function nxCallCount(){
 const s=nxVoiceScope(),entry=$('nxCallEntry');
 if(!entry)return;
 const request=nxPaintCallEntry(entry,s);
 if(!request.key||nxCallCountBusy||(request.at!==null&&Date.now()-request.at<10000))return;
 request.at=Date.now();
 nxCallCountBusy=true;
 try{
  const value=await rpc('nx_voice_count',{p_kind:s.kind,p_scope:s.scope});
  nxPaintCallEntry(entry,nxVoiceScope());
  nxCallCountApply(request,nxCallCountState,typeof value==='number'?value:typeof value==='string'&&/^\d+$/.test(value)?Number(value):NaN);
  nxPaintCallEntry(entry,nxVoiceScope());
 }catch{
  nxPaintCallEntry(entry,nxVoiceScope());
  if(request===nxCallCountState){request.count=0;nxPaintCallEntry(entry,nxVoiceScope());}
 }finally{
  nxCallCountBusy=false;
  if(request!==nxCallCountState&&nxCallCountState.key)nxCallCount();
 }
}
setInterval(nxCallCount,10000);
function nxVoiceDock(){const dock=$('nxVoiceDock'),entry=$('nxCallEntry');if(!dock||!entry)return;const s=nxVoiceScope(),v=voice;entry.hidden=!s||s.kind==='server';entry.disabled=voiceStarting;nxPaintCallEntry(entry,s);if(s&&s.kind!=='server'&&!nxVoiceMatches(v,s))nxCallCount();entry.onclick=()=>guarded(async()=>{if(nxVoiceMatches(voice,s))nxOpenCall();else await joinVoice(s)});dock.hidden=!v;if(!v){dock.replaceChildren();return;}const stamp=JSON.stringify([v.id,v.muted,v.deafened,!!v.camera,!!v.screen,nxVP.ptt,nxCallStatus(v),[...v.peers.values()].map(p=>[nxPeerMediaState(p.pc),!!p.audio?.paused])]);if(dock.dataset.stamp===stamp&&dock.children.length)return;dock.dataset.stamp=stamp;dock.replaceChildren();const info=btn(v.name||'Voice call',nxOpenCall,'nx-call-info');info.append(el('small','muted',nxCallStatus(v)));dock.append(info,nxVoiceButton('Open call','expand',nxOpenCall),nxVoiceButton(v.muted?'Unmute microphone':'Mute microphone',v.muted||v.deafened?'micoff':'mic',nxToggleMute),nxVoiceButton(v.deafened?'Undeafen':'Deafen',v.deafened?'audiooff':'headphones',nxToggleDeafen),nxVoiceButton('Leave voice','phone',()=>{leaveVoice();drawVoice()}));if([...v.peers.values()].some(p=>p.audio?.paused))dock.append(nxVoiceButton('Enable audio','volume',async()=>{await Promise.allSettled([...v.peers.values()].map(p=>p.audio?.play()));nxRefreshCall(v)}));}
function nxOpenCall(){if(!voice)return;const d=modal('Voice · '+(voice.name||'Call'));d.classList.add('nx-call-dialog');nxCallPanel(voice,d);}
function drawVoice(){nxVoiceDock();if(view!=='server'||selectedChannel()?.kind!=='voice')return;const h=$('history'),c=selectedChannel(),v=nxVoiceMatches(voice)?voice:null;h.replaceChildren();const room=el('div','voice-room'),hero=el('div','voice-hero');hero.append(nxUiIcon('headphones'),el('h2','',c.name),el('p','muted',v?'Voice room joined':'Join to talk and stream'));room.append(hero);if(c.archived){room.append(el('p','muted','This voice channel is archived.'));}else if(v){nxCallPanel(v,room);}else{const roster=el('div','nx-roster-list nx-roster-preview');roster.dataset.nxVoiceRoster=c.id;room.append(roster);const b=btn(voiceStarting?'Connecting…':voice?'Switch voice room':'Join voice',()=>guarded(()=>joinVoice()),'primary');b.disabled=voiceStarting||!!nxCurrentTimeout();room.append(b);if(nxCurrentTimeout())room.append(el('p','nx-timeout-note','Voice restricted until '+new Date(nxCurrentTimeout().until_at).toLocaleString()));}room.append(el('small','muted','Free peer-to-peer calls · 6 participants maximum · quality adapts to your connection.'));h.append(room);nxRosterPaint();nxRosterRefresh();}
function closeVoicePeer(p){try{p.pc.close()}catch{}for(const a of [p.audio,p.video,p.screenVideo])if(a){a.srcObject=null;a.remove()}try{p.meter?.source.disconnect()}catch{}}
function leaveVoice(){nxStopCaptions();voiceGeneration++;voiceStarting=false;const v=voice;voice=null;if(v){clearInterval(v.timer);clearInterval(v.statsTimer);for(const p of v.peers.values())closeVoicePeer(p);for(const t of v.stream.getTracks?.()||v.stream.getAudioTracks())t.stop?.();v.camera?.stop();v.screen?.stop();nxStopSharedAudio(v);v.mixTrack?.stop();try{v.mixSource?.disconnect()}catch{}v.audioCtx?.close().catch(()=>{});if(db&&v.id)rpc('nx_voice_leave',{p_session:v.id}).then(()=>nxRosterRefresh(true)).catch(()=>{});}nxVoiceDock();if($('dialog').open&&$('dialogBody').classList.contains('nx-call-dialog'))$('dialog').close();}
const NX_STUN_SERVERS=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
async function voiceIceConfig(sessionId){
 const direct={iceServers:NX_STUN_SERVERS,relayEnabled:false};
 if(!nxVP.relay)return {...direct,relayWarning:'TURN is turned off in your voice settings.'};
 const uid=user?.id,token=epoch;
 if(voiceRelayCache?.uid===uid&&voiceRelayCache.expires>Date.now()+120000){
  return {iceServers:[...NX_STUN_SERVERS,...voiceRelayCache.servers],relayEnabled:true,relayWarning:'',relayExpires:voiceRelayCache.expires};
 }
 const abort=new AbortController();
 const timeout=setTimeout(()=>abort.abort(),6000);
 try{
  const response=await db.functions.invoke('nexus-turn',{body:{session:sessionId},signal:abort.signal});
  if(response.error||token!==epoch||uid!==user?.id)throw Error('Relay unavailable');
  const {iceServers,ttl}=response.data||{};
  if(!Array.isArray(iceServers)||!Number.isInteger(ttl)||ttl<180||ttl>14400)throw Error('Invalid relay credentials');
  const servers=iceServers.flatMap(server=>{
   const urls=[server?.urls].flat().filter(url=>typeof url==='string'&&/^turns?:turn\.cloudflare\.com:\d{2,5}(?:\?transport=(?:tcp|udp))?$/.test(url));
   return urls.length&&typeof server.username==='string'&&typeof server.credential==='string'
    ? [{urls,username:server.username,credential:server.credential}]:[];
  });
  if(!servers.length)throw Error('No relay endpoints');
  voiceRelayCache={uid,servers,expires:Date.now()+ttl*1000};
  return {iceServers:[...NX_STUN_SERVERS,...servers],relayEnabled:true,relayWarning:'',relayExpires:voiceRelayCache.expires};
 }catch{
  return {...direct,relayWarning:'TURN credentials are unavailable. Direct media may fail on mobile or restricted networks.'};
 }finally{clearTimeout(timeout);}
}
// Serialize mixer creation and publish the track before replacing existing senders.
async function nxEnsureVoiceMix(v){
 if(voice!==v)return false;
 if(v.mixPromise)return v.mixPromise;
 if(v.mixTrack?.readyState==='live')return true;
 if(!v.audioCtx)throw Error('Audio mixing is unavailable in this browser.');
 const work=(async()=>{
  const ctx=v.audioCtx;await ctx.resume();if(voice!==v)return false;
  const dest=ctx.createMediaStreamDestination(),source=ctx.createMediaStreamSource(v.stream);source.connect(dest);
  const track=dest.stream.getAudioTracks()[0];
  if(!track){source.disconnect();throw Error('Audio mixer did not return a track.');}
  track.enabled=nxOutgoingAudioAllowed(v,nxVP);
  v.mixDestination=dest;v.mixSource=source;v.mixTrack=track;
  try{
   const senders=[...v.peers.values()].map(p=>p.pc.getSenders().find(t=>t.track?.kind==='audio')).filter(Boolean);
   const results=await Promise.allSettled(senders.map(t=>Promise.resolve().then(()=>t.replaceTrack(track))));
   if(results.some(r=>r.status==='rejected'))throw Error('Sender replacement failed.');
   if(voice!==v){source.disconnect();track.stop();return false;}
   nxMicState(v);return true;
  }catch{
   v.mixTrack=null;v.mixSource=null;v.mixDestination=null;track.stop();try{source.disconnect();}catch{}
   if(voice===v){const mic=v.stream.getAudioTracks()[0];await Promise.allSettled([...v.peers.values()].flatMap(p=>p.pc.getSenders().filter(s=>s.track===track).map(s=>s.replaceTrack(mic))));}
   throw Error('Unable to mix audio on this browser. Rejoin if microphone audio is interrupted.');
  }
 })();
 v.mixPromise=work;try{return await work;}finally{if(v.mixPromise===work)v.mixPromise=null;}
}
// Soundboard: short original synthesized effects, mixed into the outgoing microphone stream.
async function nxPlaySound(v,effect){if(voice!==v||v.muted||v.deafened||(nxVP.ptt&&!v.pttHeld))throw Error('Unmute and, if enabled, hold push-to-talk first.');if(Date.now()-(v.lastSound||0)<2000)throw Error('Wait before playing another sound.');if(!v.audioCtx)throw Error('Audio mixing is unavailable in this browser.');const ctx=v.audioCtx;await ctx.resume();if(voice!==v)return;if(!await nxEnsureVoiceMix(v)||voice!==v||!nxOutgoingAudioAllowed(v,nxVP))return;v.lastSound=Date.now();const notes={Ping:[660,880],Success:[440,554,660],Alert:[440,330,440],Boop:[300,200]}[effect];if(!notes)throw Error('Unknown effect');const start=ctx.currentTime+.02;notes.forEach((hz,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),t=start+i*.12;osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.02);gain.gain.exponentialRampToValueAtTime(.001,t+.15);osc.connect(gain);gain.connect(v.mixDestination);osc.start(t);osc.stop(t+.16);osc.onended=()=>{osc.disconnect();gain.disconnect()};});}
function nxSoundboard(){if(!voice)return;const v=voice,d=modal('Soundboard');d.append(el('p','muted','Original Nexus sound effects. Sounds go into the call, not your message history. Mute and push-to-talk still apply.'));for(const name of ['Ping','Success','Alert','Boop'])action(d,name,async()=>{await nxPlaySound(v,name);dialogError('');});action(d,'Return to call',nxOpenCall);}
function nxAudioConstraints(){return {...nxAudioProfile(nxVP.audioMode,nxVP.echo,nxVP.noise),...(nxVP.mic?{deviceId:{exact:nxVP.mic}}:{})};}
async function joinVoice(s=nxVoiceScope()){if(voiceStarting)return;if(typeof nxCancelDictation==='function')nxCancelDictation();if(!s)throw Error('Voice room unavailable');if(s.kind==='server'&&s.server===server&&nxCurrentTimeout())throw Error('You are timed out in this server');if(nxVoiceMatches(voice,s)){nxOpenCall();return;}if(voice&&!confirm('Leave your current call and join this one?'))return;if(voice)leaveVoice();if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)throw Error('Voice is not supported in this browser.');const token=++voiceGeneration;voiceStarting=true;drawVoice();let stream,id,ctx;try{try{ctx=new AudioContext();ctx.resume().catch(()=>{});}catch{}stream=await navigator.mediaDevices.getUserMedia({audio:nxAudioConstraints(),video:false});if(token!==voiceGeneration)throw Error('Call cancelled');id=await rpc('nx_voice_join_scope',{p_kind:s.kind,p_scope:s.scope});if(token!==voiceGeneration)throw Error('Call cancelled');const ice=await voiceIceConfig(id);if(token!==voiceGeneration)throw Error('Call cancelled');const v={...s,id,channel:s.kind==='server'?s.scope:null,stream,peers:new Map(),muted:false,deafened:false,warning:'',polling:false,camera:null,screen:null,audioCtx:ctx,videoCodec:nxVP.videoCodec,preferOpus:nxVP.audioMode==='music'||nxAudioLimit(nxVP.audioBitrate)>0,...ice};voice=v;stream=null;id=null;ctx=null;nxRosterRefresh(true);nxMicState(v);v.timer=setInterval(()=>voicePoll(v),1800);v.statsTimer=setInterval(()=>nxVoiceStats(v),1000);await voicePoll(v);drawVoice();if(voice===v&&s.kind!=='server'&&!$('dialog').open)nxOpenCall();}finally{stream?.getTracks().forEach(t=>t.stop());if(id)rpc('nx_voice_leave',{p_session:id}).catch(()=>{});ctx?.close().catch(()=>{});if(token===voiceGeneration){voiceStarting=false;drawVoice();}}}
function nxVideoConstraints(kind='camera'){const q=nxMediaProfile(kind);return {width:{ideal:q.w,max:q.w},height:{ideal:q.h,max:q.h},frameRate:{ideal:q.fps,max:q.fps}};}
function nxVideoSlots(p){return p.pc.getTransceivers().filter(t=>t.receiver.track.kind==='video');}
async function nxTuneSender(v, p, tx, kind) {
    const sender = tx?.sender;
    if (!sender?.track) return;
    const active = ['camera', 'screen'].filter(key => v[key]?.readyState === 'live');
    const maxBitrate = Math.max(1,Math.floor(nxMediaCap(kind, v.peers.size, active)*(nxVP.adaptiveVideo===false?1:(p.adaptive?.scale??1))));
    const targetFps=nxMediaProfile(kind).fps;
    const scale=nxVP.adaptiveVideo===false?1:(p.adaptive?.scale??1);
    const maxFramerate=kind==='screen'&&nxVP.screenHint==='detail'?Math.max(Math.min(targetFps,5),Math.floor(targetFps*Math.max(.25,scale))):targetFps;
    const preference = nxVP.screenHint === 'detail'
        ? 'maintain-resolution' : 'maintain-framerate';

    // Some browsers support encoder limits but reject a degradation preference.
    // getParameters() supplies a fresh transaction for each attempt.
    for (const includePreference of (kind === 'screen' ? [true, false] : [false])) {
        try {
            const params = sender.getParameters();
            if (!params.encodings?.length) return;
            for (const encoding of params.encodings) {
                encoding.maxBitrate = maxBitrate;
                encoding.maxFramerate = maxFramerate;
            }
            if (includePreference) params.degradationPreference = preference;
            await sender.setParameters(params);
            p.mediaTuneErrors?.delete(kind);
            return;
        } catch {
            if (!includePreference) {
                (p.mediaTuneErrors ??= new Set()).add(kind);
            }
        }
    }
}
function nxAudioLimit(value){const n=Number(value);return [0,32,64,96,128,192,256,320,384,448,510].includes(n)?n:0;}
function nxAudioEncodingLimit(params,kbps){if(!Array.isArray(params?.encodings)||!params.encodings.length)return false;let changed=false;for(const e of params.encodings){if(kbps===0){if(e.maxBitrate!==undefined){delete e.maxBitrate;changed=true;}}else if(e.maxBitrate!==kbps*1000){e.maxBitrate=kbps*1000;changed=true;}}return changed;}
function nxCodecChoice(value){return ['auto','AV1','VP9','H264','VP8'].includes(value)?value:'auto';}
function nxOrderedVideoCodecs(codecs,choice){const target=nxCodecChoice(choice);if(target==='auto'||!Array.isArray(codecs))return null;const wanted=codecs.filter(c=>String(c?.mimeType).toUpperCase()==='VIDEO/'+target);if(!wanted.length)return null;return [...wanted,...codecs.filter(c=>!wanted.includes(c))];}
function nxPreferOpus(v,p){if(!v.preferOpus)return;try{const codecs=window.RTCRtpReceiver?.getCapabilities?.('audio')?.codecs;if(!Array.isArray(codecs))return;const opus=codecs.filter(c=>String(c.mimeType).toLowerCase()==='audio/opus');if(!opus.length)return;for(const tx of p.pc.getTransceivers().filter(t=>t.receiver.track.kind==='audio')){if(p.opusApplied?.has(tx)||typeof tx.setCodecPreferences!=='function')continue;tx.setCodecPreferences([...opus,...codecs.filter(c=>!opus.includes(c))]);(p.opusApplied??=new WeakSet()).add(tx);}}catch{p.audioCodecFallback=true;}}
function nxPreferVideoCodecs(v,p){
    const choice=nxCodecChoice(v.videoCodec);
    if(choice==='auto')return;
    for(const tx of nxVideoSlots(p)){
        if(p.codecApplied?.has(tx))continue;
        try{
            const caps=window.RTCRtpReceiver?.getCapabilities?.('video');
            const ordered=nxOrderedVideoCodecs(caps?.codecs,choice);
            if(!ordered||typeof tx.setCodecPreferences!=='function')throw Error('Codec preference unavailable');
            tx.setCodecPreferences(ordered);
            (p.codecApplied??=new WeakSet()).add(tx);
        }catch{p.codecPreferenceFallback=true;}
    }
}
async function nxTuneAudio(p) {
    if(p.audioTuneBusy)return;
    p.audioTuneBusy=true;
    try {
        const kbps=nxAudioLimit(nxVP.audioBitrate);
        const senders=p.pc.getSenders().filter(s=>s.track?.kind==='audio');
        let failed=false, ready=false;
        for(const sender of senders){
            try {
                const params=sender.getParameters();
                if(!params.encodings?.length)continue;
                ready=true;
                // Use browser defaults unless a custom cap was applied by Nexus.
                if(kbps===0&&!p.audioCapped?.has(sender))continue;
                if(nxAudioEncodingLimit(params,kbps))await sender.setParameters(params);
                (p.audioCapped??=new WeakSet());
                if(kbps)p.audioCapped.add(sender);else p.audioCapped.delete(sender);
            } catch {failed=true;}
        }
        if(failed)(p.mediaTuneErrors??=new Set()).add('audio');
        else if(ready)p.mediaTuneErrors?.delete('audio');
    } finally {p.audioTuneBusy=false;}
}
function nxApplyVideo(v, p) {
    const pending = p.videoApply || Promise.resolve();
    const work = pending.catch(() => {}).then(async () => {
        if (voice !== v || p.pc.connectionState === 'closed') return;
        await nxTuneAudio(p);
        const slots = nxVideoSlots(p);
        for (const [index, kind] of ['camera', 'screen'].entries()) {
            if (voice !== v || p.pc.connectionState === 'closed') return;
            const slot = slots[index];
            if (!slot) continue;
            slot.direction = 'sendrecv';
            const track = v[kind]?.readyState === 'live' ? v[kind] : null;
            try {
                if (slot.sender.track !== track) await slot.sender.replaceTrack(track);
                if (track) await nxTuneSender(v, p, slot, kind);
                else p.mediaTuneErrors?.delete(kind);
            } catch {
                if (voice === v) v.warning = 'Video track could not be attached. Try reconnecting.';
            }
        }
    });
    p.videoApply = work;
    return work.finally(() => {
        if (p.videoApply === work) p.videoApply = null;
    });
}
async function nxRetuneVideo(v){await Promise.allSettled([...v.peers.values()].map(p=>nxApplyVideo(v,p)));}
async function nxSetVideo(v,kind,withAudio=false){
 const key=kind==='camera'?'camera':'screen',busy=key+'Busy';
 if(voice!==v||v[busy])return;
 if(kind==='screen'&&withAudio&&!v.screen&&!confirm('Share sound from the selected tab or screen? Other participants may hear it. Mute, deafen and push-to-talk apply to all outgoing audio.'))return;
 v[busy]=true;let stream;
 try{
  if(v[key]){const old=v[key];v[key]=null;old.onended=null;old.stop();if(kind==='screen')nxStopSharedAudio(v);}
  else{
   if(kind==='screen'){
    if(!navigator.mediaDevices?.getDisplayMedia)throw Error('Screen sharing is unavailable in this browser. Use desktop Chrome or Edge.');
    stream=await navigator.mediaDevices.getDisplayMedia({video:nxVideoConstraints('screen'),audio:withAudio?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:false});
   }else stream=await navigator.mediaDevices.getUserMedia({video:{...nxVideoConstraints(),...(nxVP.cam?{deviceId:{exact:nxVP.cam}}:{})},audio:false});
   if(voice!==v)return;
   const t=stream.getVideoTracks()[0];if(!t||t.readyState!=='live')throw Error('No active video track');
   if(kind==='screen'&&withAudio){
    const audio=stream.getAudioTracks()[0];
    if(audio&&audio.readyState==='live'){
     audio.enabled=false;
     try{
      if(!await nxEnsureVoiceMix(v)||voice!==v)return;
      if(t.readyState!=='live')throw Error('Screen sharing ended.');
      const source=v.audioCtx.createMediaStreamSource(new MediaStream([audio]));
      const gain=v.audioCtx.createGain();gain.gain.value=0.5;source.connect(gain);gain.connect(v.mixDestination);v.screenAudioGain=gain;v.screenAudio=audio;v.screenAudioSource=source;
      audio.onended=()=>{if(v.screenAudio===audio){nxStopSharedAudio(v);if(voice===v)nxRefreshCall(v);}};
      nxMicState(v);
     }catch{audio.stop();nxStopSharedAudio(v);if(voice===v)v.warning='Screen audio unavailable; sharing video only.';}
    }else v.warning='This source did not provide audio. Sharing video only.';
   }
   if(voice!==v)return;
   if(t.readyState!=='live'){if(kind==='screen')nxStopSharedAudio(v);throw Error('Screen or camera sharing ended.');}
   for(const track of stream.getTracks())if(track!==t&&track!==v.screenAudio)track.stop();
   v[key]=t;stream=null;
   try{t.contentHint=kind==='screen'?nxVP.screenHint:'motion';}catch{}
   t.onended=()=>{if(voice===v&&v[key]===t){v[key]=null;if(kind==='screen')nxStopSharedAudio(v);Promise.allSettled([...v.peers.values()].map(p=>nxApplyVideo(v,p))).then(()=>nxRefreshCall(v));}};
  }
  await Promise.all([...v.peers.values()].map(p=>nxApplyVideo(v,p)));
 }finally{stream?.getTracks().forEach(t=>t.stop());v[busy]=false;if(voice===v)nxRefreshCall(v);}
}
async function toggleCamera(v){return nxSetVideo(v,'camera')}
async function nxToggleScreen(v){return nxSetVideo(v,'screen')}
function nxRefreshCall(v){
 if(voice!==v)return;
 const panel=$('dialogBody');
 const dialogCall=$('dialog').open&&panel.classList.contains('nx-call-dialog');
 const target=dialogCall?panel:(view==='server'&&selectedChannel()?.kind==='voice'?$('history'):null);
 const active=document.activeElement;
 const label=target?.contains(active)&&active.matches('button')?(active.getAttribute('aria-label')||active.textContent.trim()):'';
 drawVoice();
 if(dialogCall){panel.replaceChildren();nxCallPanel(v,panel);}
 if(label){
  const matching=[...target.querySelectorAll('button:not(:disabled)')].find(button=>
   (button.getAttribute('aria-label')||button.textContent.trim())===label);
  matching?.focus({preventScroll:true});
 }
}
function nxVoicePollEnded(error,offlineSince,now){
 const message=String(error?.message||'');
 const denied=/expired|access removed|permission denied|not authorized|not allowed|voice (room|session) unavailable/i.test(message);
 return denied||now-offlineSince>=38000;
}
async function voiceSignal(v,peer,payload){if(voice!==v)return false;try{await rpc('nx_voice_signal',{p_session:v.id,p_peer:peer,p_payload:payload});return true;}catch{if(voice===v)v.warning='Signalling interrupted; retrying when possible.';return false;}}
function voicePeer(v,remote){if(v.peers.has(remote.id))return v.peers.get(remote.id);const pc=new RTCPeerConnection({iceServers:v.iceServers,iceTransportPolicy:'all'}),p={pc,uid:remote.user_id,profile:{id:remote.user_id,username:remote.username||'Member'},candidates:[],iceServers:v.iceServers,round:null,remoteRound:null,localRound:null,relayCredentialExpires:v.relayExpires,tagged:false,retiredRounds:new Set(),relayOnly:false,volume:1,relayCandidates:0,iceErrors:new Set(),lastOffer:0,offerPending:false};v.peers.set(remote.id,p);if(v.mixTrack)pc.addTrack(v.mixTrack,v.mixDestination.stream);else for(const t of v.stream.getAudioTracks())pc.addTrack(t,v.stream);if(v.id.localeCompare(remote.id)<0){pc.addTransceiver('video',{direction:'sendrecv'});pc.addTransceiver('video',{direction:'sendrecv'});}pc.onicecandidate=event=>{
 const candidate=event.candidate;
 if(!candidate?.candidate||!p.localRound||!p.localSdp)return;
 if(!nxIceMatches(candidate,p.localSdp))return;
 if(candidate.type==='relay')p.relayCandidates++;
 voiceSignal(v,remote.id,{type:'ice',round:p.localRound,candidate:candidate.toJSON()});
};
pc.onicecandidateerror=event=>{
 if(Number.isInteger(event.errorCode)&&p.iceErrors.size<8)p.iceErrors.add(event.errorCode);
};
pc.onicegatheringstatechange=()=>{if(voice===v&&pc.iceGatheringState==='complete')nxRefreshCall(v);};
pc.onconnectionstatechange=()=>{
 if(voice!==v)return;
 if(pc.connectionState==='connected'){
  p.unhealthySince=null;
  if(v.warning==='A peer could not negotiate media. Nexus will try to reconnect.'||v.warning==='Could not restart media negotiation.')v.warning='';
  nxTuneAudio(p).catch(()=>{});
 }
 nxRefreshCall(v);
};
pc.oniceconnectionstatechange=()=>{if(voice===v)nxRefreshCall(v);};
pc.ontrack=e=>{if(voice!==v)return;if(e.track.kind==='video'){const slots=nxVideoSlots(p),key=slots.indexOf(e.transceiver)===1?'screenVideo':'video';const a=p[key]||document.createElement('video');a.autoplay=true;a.playsInline=true;a.muted=true;a.srcObject=new MediaStream([e.track]);p[key]=a;e.track.onunmute=e.track.onmute=e.track.onended=()=>nxRefreshCall(v);nxRefreshCall(v);return;}const a=p.audio||document.createElement('audio');a.autoplay=true;a.playsInline=true;a.muted=!!v.deafened;a.volume=p.volume??1;a.srcObject=new MediaStream([e.track]);if(!p.audio){p.audio=a;document.body.append(a);}if(nxVP.speaker&&a.setSinkId)a.setSinkId(nxVP.speaker).catch(()=>{});a.play().then(()=>nxVoiceDock()).catch(()=>{v.warning='Tap Enable audio to hear other members.';nxRefreshCall(v)});try{if(v.audioCtx){const source=v.audioCtx.createMediaStreamSource(a.srcObject),analyser=v.audioCtx.createAnalyser();analyser.fftSize=256;source.connect(analyser);p.meter={source,analyser,buf:new Uint8Array(256)};}}catch{}};return p;}

// ICE candidates can arrive before SDP, or after a newer gathering generation starts.
function nxIceMatches(candidate,description){
 const ufrag=candidate.usernameFragment||/\bufrag (\S+)/.exec(candidate.candidate||'')?.[1];
 if(!ufrag)return true;
 return (description?.sdp||'').split(/\r?\n/).some(line=>line==='a=ice-ufrag:'+ufrag);
}
function nxSignalRound(value){
 return typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)?value:null;
}
function nxSetRelayPolicy(v,p,requested){
 const policy=requested&&v.relayEnabled?'relay':'all';
 if(p.pc.getConfiguration().iceTransportPolicy!==policy||p.iceServers!==v.iceServers){
  p.pc.setConfiguration({iceServers:v.iceServers,iceTransportPolicy:policy});
  p.iceServers=v.iceServers;
 }
 p.relayOnly=policy==='relay';
 p.relayCredentialExpires=v.relayExpires;
}
async function nxPrepareVoiceRelay(v){
 const now=Date.now();
 if(!nxVP.relay||v.relayExpires>now+120000||v.relayRetryAt>now)return;
 if(v.relayEnabled&&!v.relayExpires)return;
 v.relayRetryAt=now+60000;
 const ice=await voiceIceConfig(v.id);
 if(voice===v&&(ice.relayEnabled||!v.relayEnabled||v.relayExpires<=now))Object.assign(v,ice);
}
async function nxSetVoiceLocalSdp(p,description,round){
 p.localRound=round;
 p.localSdp=description;
 try{await p.pc.setLocalDescription(description);}
 catch(error){p.localSdp=null;throw error;}
}
async function nxApplyVoiceIce(p,message){
 const round=nxSignalRound(message.round);
 if((round&&p.retiredRounds.has(round))||(!round&&p.tagged))return;
 const description=p.pc.remoteDescription;
 if(description&&(!round||round===p.remoteRound)){
  if(nxIceMatches(message.candidate,description))await p.pc.addIceCandidate(message.candidate).catch(()=>{});
 }else if(p.candidates.length<100){
  p.candidates.push({round,candidate:message.candidate});
 }
}
async function nxAcceptVoiceSdp(p,sdp,round){
 await p.pc.setRemoteDescription(sdp);
 if(p.remoteRound&&p.remoteRound!==round){
  p.retiredRounds.add(p.remoteRound);
  if(p.retiredRounds.size>16)p.retiredRounds.delete(p.retiredRounds.values().next().value);
 }
 p.remoteRound=round;
 for(const item of p.candidates.splice(0)){
  if(item.round===round||(!p.tagged&&!item.round))await nxApplyVoiceIce(p,item);
  else if(item.round&&!p.retiredRounds.has(item.round))p.candidates.push(item);
 }
}
async function nxOffer(v,remote,p,restart=false){
 if(p.offerPending||p.pc.signalingState!=='stable')return;
 p.offerPending=true;
 p.lastOffer=Date.now();
 try{
  if(restart)nxSetRelayPolicy(v,p,v.relayEnabled);
  nxPreferOpus(v,p);nxPreferVideoCodecs(v,p);await nxApplyVideo(v,p);
  const round=crypto.randomUUID();
  p.round=round;
  await nxSetVoiceLocalSdp(p,await p.pc.createOffer(restart?{iceRestart:true}:undefined),round);
  if(!await voiceSignal(v,remote.id,{type:'offer',round,relay:p.relayOnly,sdp:p.pc.localDescription.sdp})){
   try{await p.pc.setLocalDescription({type:'rollback'});p.localSdp=null;}catch{}
  }
 }finally{p.offerPending=false;}
}
async function nxHandleVoiceSignal(v,remote,p,message){
 if(!message||typeof message!=='object')return;
 const round=nxSignalRound(message.round);
 if((message.round!=null&&!round)||(round&&p.retiredRounds.has(round))||(!round&&p.tagged))return;
 if(message.type==='ice'&&message.candidate){
  await nxApplyVoiceIce(p,message);
  return;
 }
 const initiator=v.id<remote.id;
 if(message.type==='offer'&&!initiator&&p.pc.signalingState==='stable'){
  if(round&&round===p.remoteRound)return;
  if(round)p.tagged=true;
  if(message.relay===true)await nxPrepareVoiceRelay(v);
  if(voice!==v)return;
  nxSetRelayPolicy(v,p,message.relay===true);
  await nxAcceptVoiceSdp(p,{type:'offer',sdp:message.sdp},round);
  nxPreferOpus(v,p);nxPreferVideoCodecs(v,p);await nxApplyVideo(v,p);
  // A local round is needed for trickle even when an older caller omits its round.
  await nxSetVoiceLocalSdp(p,await p.pc.createAnswer(),round||crypto.randomUUID());
  await voiceSignal(v,remote.id,{type:'answer',...(round?{round}:{}),sdp:p.pc.localDescription.sdp});
 }else if(message.type==='answer'&&initiator&&p.pc.signalingState==='have-local-offer'&&(!round||round===p.round)){
  if(round)p.tagged=true;
  await nxAcceptVoiceSdp(p,{type:'answer',sdp:message.sdp},round);
  await nxApplyVideo(v,p);
 }
}
async function nxMaintainVoicePeer(v,remote,p,now){
 if(v.id>=remote.id)return;
 const pc=p.pc;
 if(!p.lastOffer){await nxOffer(v,remote,p);return;}
 if(pc.signalingState==='have-local-offer'){
  if(now-p.lastOffer<22000)return;
  await pc.setLocalDescription({type:'rollback'});
  p.localSdp=null;
  await nxPrepareVoiceRelay(v);
  if(voice!==v)return;
  await nxOffer(v,remote,p,true);
  return;
 }
 if(pc.signalingState!=='stable')return;
 const connected=nxPeerMediaState(pc)==='connected';
 if(connected){
  p.unhealthySince=null;
  if((p.viaRelay||p.relayOnly)&&p.relayCredentialExpires&&p.relayCredentialExpires-now<=120000){
   await nxPrepareVoiceRelay(v);
   if(voice===v&&v.relayEnabled&&v.relayExpires>p.relayCredentialExpires)await nxOffer(v,remote,p,true);
  }
  return;
 }
 p.unhealthySince??=now;
 const failed=pc.iceConnectionState==='failed'||pc.connectionState==='failed';
 if(now-p.unhealthySince<(failed?4000:14000)||now-p.lastOffer<(p.relayOnly?22000:10000))return;
 await nxPrepareVoiceRelay(v);
 if(voice!==v)return;
 await nxOffer(v,remote,p,true);
}
async function voicePoll(v){
 if(voice!==v||v.polling)return;
 v.polling=true;
 try{
  const result=await rpc('nx_voice_poll_media',{p_session:v.id,p_camera:v.camera?.readyState==='live',p_screen:v.screen?.readyState==='live'});
  if(voice!==v)return;
  if(v.pollOfflineSince!=null){
   v.pollOfflineSince=null;
   if(v.warning==='Connection interrupted; reconnecting…')v.warning='';
   nxRefreshCall(v);
  }
  const members=new Map((result.peers||[]).map(remote=>[remote.id,remote]));
  let changed=false;
  for(const [id,p] of v.peers){
   if(!members.has(id)){closeVoicePeer(p);v.peers.delete(id);changed=true;}
  }
  for(const remote of members.values()){
   const exists=v.peers.has(remote.id),p=voicePeer(v,remote);
   if(!exists||p.cameraOn!==remote.camera_on||p.screenOn!==remote.screen_on){
    p.cameraOn=remote.camera_on===true;p.screenOn=remote.screen_on===true;changed=true;
   }
  }
  // Apply any waiting answer before deciding whether an offer timed out.
  for(const signal of result.signals||[]){
   if(voice!==v)return;
   const remote=members.get(signal.sender);
   if(!remote)continue;
   try{await nxHandleVoiceSignal(v,remote,v.peers.get(remote.id),signal.payload);}
   catch{v.warning='A peer could not negotiate media. Nexus will try to reconnect.';changed=true;}
  }
  for(const remote of members.values()){
   if(voice!==v)return;
   try{await nxMaintainVoicePeer(v,remote,v.peers.get(remote.id),Date.now());}
   catch{v.warning='Could not restart media negotiation.';changed=true;}
  }
  if(changed){await nxRetuneVideo(v);nxRefreshCall(v);}
 }catch(error){
  if(voice!==v)return;
  const now=performance.now();
  v.pollOfflineSince??=now;
  if(nxVoicePollEnded(error,v.pollOfflineSince,now)){leaveVoice();drawVoice();notice(error);}
  else if(v.warning!=='Connection interrupted; reconnecting…'){v.warning='Connection interrupted; reconnecting…';nxRefreshCall(v);}
 }finally{v.polling=false;}
}
// Conservative per-peer adaptation below the existing global video budget.
function nxAdaptiveStep(previous, sample){
    const p=previous||{scale:1,bad:0,good:0};
    if(!sample || (!Number.isFinite(sample.rtt)&&!Number.isFinite(sample.available)&&!Number.isFinite(sample.loss)))return p;
    const bad=(Number.isFinite(sample.rtt)&&sample.rtt>.4)||(Number.isFinite(sample.available)&&sample.available<sample.target*1.15)||(Number.isFinite(sample.loss)&&sample.loss>.08);
    const good=!bad&&(!Number.isFinite(sample.rtt)||sample.rtt<.18)&&(!Number.isFinite(sample.available)||sample.available>sample.target*1.5)&&(!Number.isFinite(sample.loss)||sample.loss<.025);
    let next={scale:p.scale,bad:bad?p.bad+1:0,good:good?p.good+1:0};
    if(next.bad>=2){next.scale=Math.max(.25,p.scale*.72);next.bad=0;}
    else if(next.good>=5){next.scale=Math.min(1,p.scale+.1);next.good=0;}
    return next;
}
async function nxUpdateAdaptive(v,p,pair,reports){
    if(voice!==v||p.adaptiveBusy||nxPeerMediaState(p.pc)!=='connected')return;
    const active=['camera','screen'].filter(k=>v[k]?.readyState==='live');
    if(!active.length)return;
    const now=Date.now();
    if(now-(p.adaptiveAt||0)<3000)return;
    p.adaptiveAt=now;
    const old=p.adaptive||{scale:1,bad:0,good:0};
    let loss;
    for(const r of reports.values())if(r.type==='remote-inbound-rtp'&&(r.kind||r.mediaType)==='video'&&Number.isFinite(r.fractionLost))loss=Math.max(loss??0,r.fractionLost);
    const scale=old.scale;
    const target=active.reduce((a,k)=>a+nxMediaCap(k,v.peers.size,active)*scale,0)+Math.max(64000,(nxAudioLimit(nxVP.audioBitrate)||64)*1000);
    p.adaptive=nxVP.adaptiveVideo===false?{scale:1,bad:0,good:0}:nxAdaptiveStep(old,{rtt:pair?.currentRoundTripTime,available:pair?.availableOutgoingBitrate,loss,target});
    if(p.adaptive.scale===scale)return;
    p.adaptiveBusy=true;
    try{
        for(const [i,k] of ['camera','screen'].entries()){
            const slot=nxVideoSlots(p)[i];
            if(voice!==v)break;
            if(slot?.sender.track)await nxTuneSender(v,p,slot,k);
        }
    }finally{p.adaptiveBusy=false;}
}
function nxPaintMediaStats(v,root){const lines=[];for(const p of v.peers.values()){for(const row of p.mediaStats||[])lines.push(voiceProfile(p.uid).username+' · '+row);if(p.mediaTuneErrors?.size)lines.push(voiceProfile(p.uid).username+' · browser did not accept manual encoder limits');if(p.codecPreferenceFallback)lines.push(voiceProfile(p.uid).username+' · preferred video codec unavailable; using browser negotiation');if(nxVP.adaptiveVideo!==false&&p.adaptive&&p.adaptive.scale<1)lines.push(voiceProfile(p.uid).username+' · adaptive video budget '+Math.round(p.adaptive.scale*100)+'% of selected ceiling');}root.replaceChildren(el('p','muted','Measured audio and video RTP · per peer · refreshes every second'),...lines.map(t=>el('p','muted',t)));}
function nxReadMediaStats(p, reports) {
    const previous = p.mediaSamples || new Map(), samples = new Map(), rows = [];
    const slots = p.pc ? nxVideoSlots(p) : [];
    for (const report of reports.values()) {
        const outgoing = report.type === 'outbound-rtp';
        const kind=report.kind||report.mediaType;
        if ((!outgoing && report.type !== 'inbound-rtp') || !['audio','video'].includes(kind)) continue;
        const bytes = outgoing ? report.bytesSent : report.bytesReceived;
        if (!Number.isFinite(bytes)) continue;
        const last = previous.get(report.id);
        samples.set(report.id, {
            bytes, time: report.timestamp, received: report.packetsReceived, lost: report.packetsLost
        });
        if(kind==='audio'){
            const details=[outgoing?'Sending audio':'Receiving audio'];
            if(last&&report.timestamp>last.time&&bytes>=last.bytes)details.push(Math.round((bytes-last.bytes)*8/(report.timestamp-last.time))+' kbps');
            details.push(reports.get(report.codecId)?.mimeType?.split('/')[1]||'codec unknown');
            if(!outgoing&&Number.isFinite(report.jitter))details.push(Math.round(report.jitter*1000)+' ms jitter');
            if(!outgoing&&last){const lost=report.packetsLost-last.lost,received=report.packetsReceived-last.received;if(lost>=0&&received>=0&&lost+received>0)details.push((100*lost/(lost+received)).toFixed(1)+'% packet loss');}
            rows.push(details.join(' · '));continue;
        }
        if (!report.frameWidth && !report.frameHeight) continue;
        const slot = slots.findIndex(tx => tx.mid != null && tx.mid === report.mid);
        const stream = ['camera', 'screen'][slot];
        const direction = outgoing ? 'Sending' : 'Receiving';
        const details = [(stream ? direction + ' ' + stream : direction) + ' ' +
            (report.frameWidth || '?') + '×' + (report.frameHeight || '?')];
        if (Number.isFinite(report.framesPerSecond)) details.push(Math.round(report.framesPerSecond) + ' FPS');
        if (last && report.timestamp > last.time && bytes >= last.bytes) {
            const mbps = (bytes - last.bytes) * 8 / (report.timestamp - last.time) / 1000;
            details.push(mbps.toFixed(2) + ' Mbps');
            if (!outgoing) {
                const lost = report.packetsLost - last.lost, received = report.packetsReceived - last.received;
                if (lost >= 0 && received >= 0 && lost + received > 0) {
                    details.push((100 * lost / (lost + received)).toFixed(1) + '% packet loss');
                }
            }
        }
        details.push(reports.get(report.codecId)?.mimeType?.split('/')[1] || 'codec unknown');
        if (!outgoing && Number.isFinite(report.jitter)) details.push(Math.round(report.jitter * 1000) + ' ms jitter');
        if (outgoing && report.qualityLimitationReason && report.qualityLimitationReason !== 'none') {
            details.push('limited by ' + report.qualityLimitationReason);
        }
        rows.push(details.join(' · '));
    }
    p.mediaSamples = samples;
    p.mediaStats = rows;
}
async function nxVoiceStats(v){if(voice!==v||v.statsBusy)return;v.statsBusy=true;try{for(const p of v.peers.values()){try{const reports=await p.pc.getStats();nxReadMediaStats(p,reports);let pair;reports.forEach(r=>{if(r.type==='transport'&&r.selectedCandidatePairId)pair=reports.get(r.selectedCandidatePairId)});if(pair){p.rtt=pair.currentRoundTripTime;const local=reports.get(pair.localCandidateId),remote=reports.get(pair.remoteCandidateId);const types=[local?.candidateType,remote?.candidateType].map(type=>['host','srflx','prflx','relay'].includes(type)?type:'unknown');const protocol=local?.relayProtocol;p.viaRelay=types.includes('relay');p.route=(p.viaRelay?'TURN relay':'Direct P2P')+' ('+types.join(' / ')+(['tcp','tls','udp'].includes(protocol)?' · '+protocol.toUpperCase():'')+')';}await nxUpdateAdaptive(v,p,pair,reports);if(p.meter){const {analyser,buf}=p.meter;analyser.getByteTimeDomainData(buf);p.speaking=!v.deafened&&Math.sqrt(buf.reduce((a,x)=>a+((x-128)/128)**2,0)/buf.length)>.025;}for(const card of document.querySelectorAll('[data-voice-user]'))if(card.dataset.voiceUser===p.uid)card.classList.toggle('nx-speaking',!!p.speaking);}catch{}}if(voice===v){
 for(const root of document.querySelectorAll('[data-nx-media-stats]'))nxPaintMediaStats(v,root);
 for(const row of document.querySelectorAll('[data-nx-voice-diagnostic]')){
  const peer=v.peers.get(row.dataset.nxVoiceDiagnostic);
  if(peer){const detail=nxVoicePeerDiagnostic(peer);if(row.textContent!==detail)row.textContent=detail;}
 }
}}finally{v.statsBusy=false;}}
function nxAudioGain(value){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):0.5;}
function nxQualityPreset(key){if(!['gaming','studio','limited'].includes(key))return null;return ({gaming:{quality:720,fps:30,screenQuality:1080,screenFps:60,uploadBudget:12,audioMode:'voice',audioBitrate:0},studio:{quality:1080,fps:30,screenQuality:2160,screenFps:60,uploadBudget:48,audioMode:'music',audioBitrate:510},limited:{quality:360,fps:15,screenQuality:720,screenFps:15,uploadBudget:6,audioMode:'voice',audioBitrate:64}})[key]||null;}
async function nxVoiceSettings(){const d=modal('Voice & video settings');d.classList.remove('nx-call-dialog');const makeSelect=(label,values,value)=>{const s=document.createElement('select');s.setAttribute('aria-label',label);for(const [id,name] of values){const o=el('option','',name);o.value=id;s.append(o)}s.value=String(value);d.append(el('label','',label),s);return s};const qualities=[[360,'360p · low bandwidth'],[720,'720p HD'],[1080,'1080p Full HD'],[1440,'1440p QHD'],[2160,'2160p 4K UHD']],rates=[[15,'15 FPS'],[30,'30 FPS'],[60,'60 FPS']];const q=makeSelect('Camera resolution',qualities,nxVP.quality),fps=makeSelect('Camera frame rate',rates,nxVP.fps),sq=makeSelect('Screen sharing resolution',qualities,nxVP.screenQuality),sf=makeSelect('Screen sharing frame rate',[...rates,[120,'120 FPS · compatible sources only']],nxVP.screenFps),hint=makeSelect('Screen content', [['motion','Games · smoother motion'],['detail','Text · sharper detail']],nxVP.screenHint),budget=makeSelect('Total outgoing video bitrate ceiling',[[6,'6 Mbps · limited connection'],[12,'12 Mbps · balanced'],[24,'24 Mbps · high quality'],[48,'48 Mbps · high upload speed']],nxVP.uploadBudget);d.append(el('p','muted','4K and optional 120 FPS screen capture targets are available to everyone. Actual 120 FPS delivery is unverified. Actual quality depends on the source, device and connection. Each peer receives its own copy, so the video budget is shared across viewers and active streams. WebRTC can lower quality automatically. Use the separate Share screen with audio button for supported sources. Shared audio is mixed with the microphone, and mute, deafen and push-to-talk silence both. The browser may provide video only.'));const am=makeSelect('Microphone profile',[['voice','Voice · speech processing'],['music','Music · stereo capture request, no processing']],nxVP.audioMode);d.append(el('small','muted','Music mode requests stereo capture without echo cancellation, noise suppression or automatic gain. Use headphones. Codec and delivery depend on negotiation; rejoin to apply.'));const ab=makeSelect('Outgoing audio bitrate ceiling per peer',[[0,'Automatic · browser default'],[32,'32 kbps · low bandwidth'],[64,'64 kbps · voice'],[96,'96 kbps'],[128,'128 kbps'],[192,'192 kbps'],[256,'256 kbps · high quality'],[320,'320 kbps · music'],[384,'384 kbps'],[448,'448 kbps'],[510,'510 kbps · maximum Opus ceiling']],nxVP.audioBitrate);d.append(el('small','muted','A ceiling is not a guaranteed bitrate. Opus supports up to 510 kbps, but capture, negotiation and the network may lower it. Five peers at 510 kbps can use up to 2.55 Mbps of audio payload before overhead. Automatic is recommended for gaming.'));const vc=makeSelect('Preferred video codec (next call)',[['auto','Automatic · recommended'],['AV1','AV1'],['VP9','VP9'],['H264','H.264'],['VP8','VP8']],nxVP.videoCodec);d.append(el('small','muted','Preference only. Both browsers must negotiate a common codec; hardware acceleration is not guaranteed. Rejoin to apply.'));const preset=makeSelect('Quick quality preset',[['','Custom / choose a preset'],['gaming','Gaming · automatic audio'],['studio','Studio · 510 kbps ceiling'],['limited','Limited connection']], '');preset.onchange=()=>{const p=nxQualityPreset(preset.value);if(!p)return;q.value=p.quality;fps.value=p.fps;sq.value=p.screenQuality;sf.value=p.screenFps;budget.value=p.uploadBudget;am.value=p.audioMode;ab.value=p.audioBitrate;};d.append(el('small','muted','Presets change quality controls above. Review and save; microphone capture changes apply on rejoin.'));d.append(el('h3','nx-setting-section-title','Audio processing & controls'));const ptt=check(d,'Push-to-talk (hold configured key or touch control)',nxVP.ptt),pttKey=makeSelect('Push-to-talk key',NX_PTT_KEYS,nxVP.key),noise=check(d,'Noise suppression',nxVP.noise),echo=check(d,'Echo cancellation',nxVP.echo),relay=check(d,'Automatically use TURN when direct media cannot connect',nxVP.relay),adaptive=check(d,'Automatically reduce video bitrate on weak connections',nxVP.adaptiveVideo!==false);d.append(el('h3','nx-setting-section-title','Input & output devices'));let devices=[];try{devices=await navigator.mediaDevices.enumerateDevices()}catch{}if(!$('dialog').open||$('dialogBody')!==d)return;const dev=(kind,label,value)=>makeSelect(label,[['','System default'],...devices.filter(x=>x.kind===kind&&x.deviceId).map((x,i)=>[x.deviceId,x.label||label+' '+(i+1)])],value);const mic=dev('audioinput','Microphone',nxVP.mic),cam=dev('videoinput','Camera',nxVP.cam),speaker=dev('audiooutput','Speaker',nxVP.speaker);if(!HTMLMediaElement.prototype.setSinkId){speaker.disabled=true;d.append(el('small','muted','Speaker selection uses your operating system on this browser.'));}d.append(el('p','muted','Quality is a target, not a guaranteed resolution. Device changes apply when rejoining; video quality applies to active tracks where supported.'));action(d,'Save settings',async()=>{nxVP={...nxVP,quality:Number(q.value),fps:Number(fps.value),screenQuality:Number(sq.value),screenFps:Number(sf.value),screenHint:hint.value,uploadBudget:Number(budget.value),audioMode:am.value,audioBitrate:nxAudioLimit(ab.value),videoCodec:nxCodecChoice(vc.value),ptt:ptt.checked,key:NX_PTT_KEYS.some(([key])=>key===pttKey.value)?pttKey.value:'KeyV',noise:noise.checked,echo:echo.checked,relay:relay.checked,relayPreferenceVersion:1,adaptiveVideo:adaptive.checked,mic:mic.value,cam:cam.value,speaker:speaker.value};nxSaveVP();if(voice){voice.pttHeld=false;nxMicState();const v=voice;if(!nxVP.adaptiveVideo)for(const p of v.peers.values())p.adaptive={scale:1,bad:0,good:0};for(const kind of ['camera','screen']){const t=v[kind];if(t){try{await t.applyConstraints(nxVideoConstraints(kind));t.contentHint=kind==='screen'?nxVP.screenHint:'motion';}catch{v.warning='Some capture settings require restarting your camera or screen share.';}}}if(voice===v)await nxRetuneVideo(v);}d.classList.remove('nx-call-dialog');$('dialog').close();drawVoice();});}
window.addEventListener('keydown',e=>{if(!voice||!nxVP.ptt||e.code!==nxVP.key||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,[contenteditable],select'))return;e.preventDefault();voice.pttHeld=true;nxMicState()});window.addEventListener('keyup',e=>{if(voice&&e.code===nxVP.key){voice.pttHeld=false;nxMicState()}});window.addEventListener('blur',()=>{if(voice){voice.pttHeld=false;nxMicState()}});window.addEventListener('pagehide',leaveVoice);

// Device presence, push settings and safe application updates.
const NX_BUILD = 190112;
const NX_VERSION = "19.1.12";
// Both visible release labels follow the running application, not historical HTML.
for(const node of document.querySelectorAll("[data-nx-release-version]"))node.textContent="V"+NX_VERSION;
function nxVersionNewer(v){
 const parse=x=>typeof x==='string'&&/^\d+(?:\.\d+){1,4}$/.test(x)?x.split('.').map(Number):null;
 const a=parse(v?.version),b=parse(NX_VERSION);if(a&&b){for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d>0;}return false;}return Number.isSafeInteger(v?.build)&&v.build>NX_BUILD;
}
let nxLastActivity = Date.now(), nxPresenceTimer = null, nxBeatBusy = false, nxLastBeat = 0;
const nxDeviceId = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : '00000000-0000-4000-8000-000000000001';
let nxPushEnabled = false, nxVersionBusy = false, nxLastMentionCount = null, nxToastTimer = null;
function nxMentionToast(n){if(user?.id&&nxReadLocal('quiet-foreground',user.id,false)===true)return;const toast=$('nxMentionToast');toast.textContent=n===1?'New mention · Open inbox':n+' new mentions · Open inbox';toast.hidden=false;clearTimeout(nxToastTimer);nxToastTimer=setTimeout(()=>toast.hidden=true,6500);}
$('nxMentionToast').onclick=()=>{if(user&&!$('dialog').open){$('nxMentionToast').hidden=true;guarded(openMentionInbox);}};
function nxIsActive() { return !document.hidden && (Date.now()-nxLastActivity < 300000 || !!voice); }
async function nxHeartbeat(force=false) {
    if (!user || !db || nxBeatBusy || (!force && Date.now()-nxLastBeat<20000)) return;
    const token=epoch; nxBeatBusy=true; nxLastBeat=Date.now();
    try { await rpc('nx_presence_beat',{p_device:nxDeviceId,p_active:nxIsActive()}); }
    catch (_) {} finally {nxBeatBusy=false; if(token===epoch&&me)updateIdentity();}
}
function nxStartPresence() { clearInterval(nxPresenceTimer); nxCheckReminders(); nxPresenceTimer=setInterval(()=>{if(!document.hidden){nxHeartbeat();nxCheckReminders();}},25000); }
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden){nxLastActivity=Date.now();if(user)nxBackgroundRefresh(true);}else nxStopReading();nxHeartbeat(true);nxCheckUpdate();});
window.addEventListener('focus',()=>{nxLastActivity=Date.now();nxHeartbeat(true);nxCheckUpdate();});
window.addEventListener('offline',()=>{if(user)nxSetConnection('Offline');});
window.addEventListener('online',()=>{if(user){nxSetConnection('Reconnecting…');nxBackgroundRetryAt=0;nxBackgroundRefresh(true);if(voice)voicePoll(voice);}nxHeartbeat(true);nxCheckUpdate();});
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
    const uid=user?.id,token=epoch;const quiet=check(d,'Silence in-app mention popups on this device',nxReadLocal('quiet-foreground',uid,false)===true);quiet.onchange=()=>{if(uid===user?.id&&token===epoch){try{nxWriteLocal('quiet-foreground',uid,quiet.checked);if(quiet.checked)$('nxMentionToast').hidden=true;}catch(e){dialogError(e);}}};d.append(el('small','muted','Unread counts and the mentions inbox remain available. This does not change system push notifications.'));action(d,'Open mentions inbox',openMentionInbox);await update();
}
function nxCanUpdate(manual=false){return !nxRestrictedUid&&!nxNoticeDialog?.open&&!nxMfaDialog&&!nxRecoveryInFlight&&!verificationBusy&&!nxGroupBusy&&(view!=='group'||(!$('nxGroupInput')?.value.trim()&&!nxGroupReply))&&!document.hidden&&!busy&&!dmSending&&!voice&&!voiceStarting&&!uploadProcessing&&!pendingImageData&&!nxFileDraft&&!nxRecording&&!nxFileSending&&!replyDraft&&!$('dialog').open&&!$('nxReleaseDialog')?.open&&!$('message').value.trim()&&(!!user||(!$('password').value&&mode==='login'&&$('verifyWaiting').hidden&&(manual||!['email','password'].includes(document.activeElement?.id))))&&!refreshJob;}
let nxPendingVersion=null,nxUpdateReadyAt=0,nxUpdateNavigating=false,nxUpdateRenderTimer=null;
function nxStopUpdateRender(){if(nxUpdateRenderTimer!==null){clearInterval(nxUpdateRenderTimer);nxUpdateRenderTimer=null;}}
function nxApplyUpdate(manual=false){
 if(!nxPendingVersion||nxUpdateNavigating||!nxCanUpdate(manual))return;
 try{
  const last=Number(sessionStorage.getItem('nx-update-at')||0);
  if(Date.now()-last<90000)return;
  if(!user){const email=$('email').value.trim();if(email)sessionStorage.setItem('nx-update-login-email',email);else sessionStorage.removeItem('nx-update-login-email');}
  if(user)sessionStorage.setItem('nx-update-location',JSON.stringify({uid:user.id,view,server,channel,dmId,groupId:nxGroupId}));
  sessionStorage.setItem('nx-update-at',String(Date.now()));
 }catch(_){}
 nxUpdateNavigating=true;nxStopUpdateRender();
 const next=new URL('./index.html',location.href);next.searchParams.set('v',String(nxPendingVersion.build));
 const invite=new URLSearchParams(location.search).get('invite');
 if(invite)next.searchParams.set('invite',invite);
 if(nxInboxPending)next.searchParams.set('inbox','1');
 location.replace(next.href);
}
function nxRenderUpdate(){
 if(!nxPendingVersion||nxUpdateNavigating)return;
 const info=$('nxUpdateNotice'),title=$('nxUpdateTitle'),detail=$('nxUpdateDetail'),apply=$('nxUpdateApply');
 info.hidden=false;const titleText='Nexus '+nxPendingVersion.version+' is available';if(title.textContent!==titleText)title.textContent=titleText;
 let safe=nxCanUpdate(),manual=nxCanUpdate(true);try{if(Date.now()-Number(sessionStorage.getItem('nx-update-at')||0)<90000)safe=manual=false;}catch(_){}
 apply.disabled=!manual;
 if(!safe){nxUpdateReadyAt=0;const t=manual?'Update now, or leave the email field to update automatically.':'Waiting until your call, draft, sign-in or dialog is finished.';if(detail.textContent!==t)detail.textContent=t;return;}
 if(!nxUpdateReadyAt)nxUpdateReadyAt=Date.now()+5000;
 const seconds=Math.max(0,Math.ceil((nxUpdateReadyAt-Date.now())/1000));const t=seconds?'Automatically updating in '+seconds+'s.':'Updating…';if(detail.textContent!==t)detail.textContent=t;
 if(!seconds)nxApplyUpdate();
}
async function nxCheckUpdate(){
 if(nxVersionBusy||document.hidden)return;nxVersionBusy=true;
 try{
  const u=new URL('./version.json',location.href);u.searchParams.set('_',Date.now());
  const res=await timedFetch(u,{cache:'no-store'});if(!res.ok)return;const v=await res.json();
  if(!Number.isSafeInteger(v.build)||typeof v.version!=='string'||!/^\d+(?:\.\d+){1,4}$/.test(v.version)||!nxVersionNewer(v)){nxPendingVersion=null;nxUpdateReadyAt=0;nxStopUpdateRender();$('nxUpdateNotice').hidden=true;return;}
  if(!nxPendingVersion||nxPendingVersion.build!==v.build||nxPendingVersion.version!==v.version){nxPendingVersion=v;nxUpdateReadyAt=0;}
  if(nxUpdateRenderTimer===null)nxUpdateRenderTimer=setInterval(nxRenderUpdate,500);
  nxRenderUpdate();
 }catch(_){}finally{nxVersionBusy=false;}
}
async function nxRestoreLocation(){
    try{const raw=sessionStorage.getItem('nx-update-location');sessionStorage.removeItem('nx-update-location');if(!raw||!user)return;const r=JSON.parse(raw);if(r.uid!==user.id)return;if(r.view==='server'&&r.server){await openServer(r.server);if(server===r.server&&channels.some(c=>c.id===r.channel))await activateChannel(r.channel);}else if(r.view==='dm'&&r.dmId)await openDM(r.dmId);else if(r.view==='group'&&r.groupId)await nxOpenGroup(r.groupId);else if(['discover','platform'].includes(r.view))await setView(r.view);}catch(_){}
}
$('nxUpdateApply').onclick=()=>nxApplyUpdate(true);
setInterval(nxCheckUpdate,20000);
window.addEventListener('load',nxCheckUpdate);
// Keep a notification request until the app is authenticated and its dialog is free.
let nxInboxPending=new URLSearchParams(location.search).get('inbox')==='1';
function nxFlushInbox(){
    if(!nxInboxPending||!user||$('app').hidden||$('dialog').open)return;
    nxInboxPending=false;
    const url=new URL(location.href);
    if(url.searchParams.has('inbox')){url.searchParams.delete('inbox');history.replaceState(history.state,'',url.href);}
    guarded(openMentionInbox);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='nx-open-inbox'){nxInboxPending=true;nxFlushInbox();}});
$('dialog').addEventListener('close',nxFlushInbox);
installWorkspace();
nxInstallPolish();
nxMInstall();
nxUiInstall();
const nxHubOldSidebar=drawSidebar;drawSidebar=function(){nxHubOldSidebar();nxRefreshConversationDesign();};
const nxHubOldClear=clear;clear=function(){nxHubOldClear();nxRefreshConversationDesign();};
try{const e=sessionStorage.getItem('nx-update-login-email');sessionStorage.removeItem('nx-update-login-email');if(e&&!$('email').value)$('email').value=e;}catch(_){}
nxInstallAccountRecovery();
nxInstallReleaseNotes();
nxInstallNoticeDelivery();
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
        db = window.supabase.createClient(SUPABASE_URL, KEY, { auth: { storage, storageKey, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' }, global: { fetch: timedFetch } });
        const data = await unwrap(db.auth.getSession());
        if (data.session) {
            await start(data.session);
            await nxRestoreLocation();
            nxFlushInbox();
        }
        db.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_OUT')
                setTimeout(() => {nxDisablePush().catch(()=>{});start(null);}, 0);
        });
    }
    catch (e) {
        authError(e);
    } finally {
        nxReleaseNotesReady=true;
        nxMaybeShowReleaseNotes();
    }
})();

// App installation: the same entry point works before sign-in and in Settings.
function installNexus() { return nxShowInstall(); }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {
    });
}

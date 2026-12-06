// Workspace settings and navigation. Loaded before app.js.
'use strict';
function nxThemeLuminance(hex){const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
function nxThemeContrast(a,b){const x=nxThemeLuminance(a),y=nxThemeLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function nxThemePalette(value){if(!value||typeof value!=='object'||Array.isArray(value))return null;const keys=['bg','panel','card','text','muted','line'];const p={};for(const k of keys){if(typeof value[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(value[k]))return null;p[k]=value[k].toLowerCase();}for(const surface of ['bg','panel','card'])for(const ink of ['text','muted'])if(nxThemeContrast(p[surface],p[ink])<4.5)return null;return p;}

// Validated, shareable appearance options; no external media or tracking.
function nxDesignPrefs(p={}){
 const choose=(key,allowed,fallback)=>allowed.includes(p?.[key])?p[key]:fallback;
 return {chatStyle:choose('chatStyle',['classic','bubbles','cards'],'classic'),chatBackdrop:choose('chatBackdrop',['plain','dots','grid','glow'],'plain'),cornerStyle:choose('cornerStyle',['sharp','soft','round'],'soft'),sidebarWidth:Number.isFinite(Number(p?.sidebarWidth))?Math.min(320,Math.max(200,Math.round(Number(p.sidebarWidth)/10)*10)):254,messageAvatars:p?.messageAvatars!==false,chatFont:choose('chatFont',['system','rounded','serif','mono'],'system'),bubbleTint:typeof p?.bubbleTint==='string'&&/^#[0-9a-f]{6}$/i.test(p.bubbleTint)?p.bubbleTint:'#7462e7'};
}
const NX_DESIGN_PALETTES=[
 ['Midnight',{bg:'#11151f',panel:'#181e2b',card:'#222b3c',text:'#f0f4ff',muted:'#b8c3db',line:'#374458'},'#8b92ff'],
 ['Forest',{bg:'#10201c',panel:'#172b25',card:'#213b32',text:'#edf9f1',muted:'#b5d2c1',line:'#3d5c4e'},'#69d7ad'],
 ['Rose dusk',{bg:'#241923',panel:'#302231',card:'#402c3e',text:'#fff0f7',muted:'#e2b9d1',line:'#65465e'},'#e594c3'],
 ['Paper',{bg:'#faf8f2',panel:'#f1eee5',card:'#e5e0d5',text:'#252923',muted:'#4b5046',line:'#bcb8ab'},'#2b786b'],
 ['Ocean',{bg:'#10202f',panel:'#162d40',card:'#204057',text:'#ecf8ff',muted:'#b6d5e8',line:'#3c6076'},'#63bdeb'],
 ['Graphite',{bg:'#121212',panel:'#1d1d1d',card:'#292929',text:'#f3f3f3',muted:'#c0c0c0',line:'#444444'},'#d4ad70']
];

function installWorkspace() {
    const defaults = { theme: 'dark', density: 'default', font: 15, reduce: false, accent: '#7462e7', context: true, palette:null, profileMotion:true, chatStyle:'classic', chatBackdrop:'plain', cornerStyle:'soft', sidebarWidth:254, messageAvatars:true };
    let prefs = { ...defaults };
    try {
        prefs = { ...defaults, ...JSON.parse(localStorage.getItem('nexus.workspace.v10') || '{}') };
    }
    catch {
    }
    let mobileContext = false, ctxStamp = '';
    const mobile = () => matchMedia('(max-width:1000px)').matches;
    function apply() {
        if (!['dark', 'light', 'ash', 'onyx'].includes(prefs.theme))
            prefs.theme = 'dark';
        if (!['compact', 'default', 'spacious'].includes(prefs.density))
            prefs.density = 'default';
        if (!/^#[0-9a-f]{6}$/i.test(prefs.accent))
            prefs.accent = defaults.accent;
        const font = Math.min(20, Math.max(13, Number(prefs.font) || 15));
        const root = document.documentElement;
        root.dataset.theme = prefs.theme;
        const palette=nxThemePalette(prefs.palette);
        prefs.palette=palette;
        for(const k of ['bg','panel','card','text','muted','line','rail','input','top','account'])root.style.removeProperty('--'+k);
        if(palette){for(const [k,value] of Object.entries(palette))root.style.setProperty('--'+k,value);for(const [k,source] of Object.entries({rail:'bg',input:'bg',top:'panel',account:'panel'}))root.style.setProperty('--'+k,palette[source]);}
        root.dataset.density = prefs.density;
        Object.assign(prefs,nxDesignPrefs(prefs));
        root.dataset.nxChatStyle=prefs.chatStyle;
        root.dataset.nxBackdrop=prefs.chatBackdrop;
        root.dataset.nxCorners=prefs.cornerStyle;
        root.dataset.nxMessageAvatars=String(prefs.messageAvatars);
        root.style.setProperty('--nx-sidebar-width',prefs.sidebarWidth+'px');
        root.dataset.nxChatFont=prefs.chatFont;
        root.style.setProperty('--nx-bubble-tint',prefs.bubbleTint);
        nxRefreshConversationDesign();
        root.dataset.reduceMotion = String(!!prefs.reduce);
        root.dataset.profileMotion = String(prefs.profileMotion!==false);
        nxRefreshProfileMotion();
        root.style.setProperty('--ui-size', font + 'px');
        root.style.setProperty('--accent', prefs.accent);
        const parts = prefs.accent.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
        const lum = .2126 * parts[0] + .7152 * parts[1] + .0722 * parts[2];
        root.style.setProperty('--on-accent', lum > .179 ? '#11121a' : '#ffffff');
        updateContextVisibility();
    }
    function save() {
        try {
            localStorage.setItem('nexus.workspace.v10', JSON.stringify(prefs));
        }
        catch {
        }
        apply();
    }
    function updateContextVisibility() {
        const visible = mobile() ? mobileContext : prefs.context !== false;
        $('nxContext').hidden = !visible;
        $('app').classList.toggle('nx-hide-context', !visible);
        $('nxContextToggle').setAttribute('aria-expanded', String(visible));
    }
    function toggleContext(force) {
        if (mobile()) {
            mobileContext = force === undefined ? !mobileContext : force;
            if (mobileContext)
                closeSidebar();
        }
        else {
            prefs.context = force === undefined ? prefs.context === false : force;
            try {
                localStorage.setItem('nexus.workspace.v10', JSON.stringify(prefs));
            }
            catch {
            }
        }
        updateContextVisibility();
    }
    $('nxContextToggle').onclick = () => toggleContext();
    $('nxContextClose').onclick = () => toggleContext(false);
    $('sidebarBtn').addEventListener('click', () => {
        if (mobile())
            toggleContext(false);
    });
    window.addEventListener('resize', updateContextVisibility);
    function memberRow(p, r) {
        const b = btn('', () => {
            if (mobile())
                toggleContext(false);
            openProfile(p, r);
        }, 'nx-member');
        const body = el('span', 'nx-member-label');
        body.append(el('strong', '', p.username || 'Member'), el('small', 'muted', presenceLabel(displayPresence(p)) + (p.status_text && p.presence !== 'invisible' ? ' · ' + p.status_text : '')));
        const custom = r ? customRolesFor(p.id) : [];
        if (custom.length) body.append(roleChips(custom));
        b.append(avatarNode(p, true), body);
        nxWearIdentity(b,p.id);
        return b;
    }
    function renderContext() {
        const inServer = view === 'server';
        const label = inServer ? 'Members' : 'Friends';
        $('nxContextToggle').querySelector('.nav-label').textContent = label;
        $('nxContextToggle').title = inServer ? 'Show or hide server members' : 'Show or hide friends';
        $('nxContextToggle').setAttribute('aria-label', $('nxContextToggle').title);
        $('nxSearch').hidden = !(view === 'dm' && dmId || inServer && selectedChannel() && selectedChannel().kind !== 'voice');
        $('nxEmoji').disabled = $('message').disabled;
        if($('nxMediaQuick'))$('nxMediaQuick').disabled=$('message').disabled;
        const context = inServer ? people : friends.filter(f => f.state === 'accepted').map(f => ({ profiles: friendProfile(f), role: 'friend' }));
        const stamp = JSON.stringify([view, server, context]);
        if (stamp === ctxStamp)
            return;
        ctxStamp = stamp;
        const b = $('nxContextBody');
        b.replaceChildren();
        $('nxContextTitle').textContent = inServer ? 'Members · ' + people.length : 'Your friends';
        if (!context.length) {
            b.append(el('p', 'nx-context-empty', inServer ? 'No visible members yet.' : 'Your accepted friends appear here. Availability is set by each user.'));
            if (!inServer)
                b.append(btn('Add a friend', () => {
                    toggleContext(false);
                    openAddFriend();
                }, 'primary'));
            return;
        }
        const groups = inServer ? [['owner', 'Owners'], ['admin', 'Administrators'], ['member', 'Members']] : [['friend', 'Accepted friends']];
        for (const [key, title] of groups) {
            const rows = context.filter(x => key === 'member' ? !['owner', 'admin'].includes(x.role) : x.role === key).filter(x => x.profiles);
            if (!rows.length)
                continue;
            b.append(el('div', 'category', title + ' · ' + rows.length));
            for (const r of rows)
                b.append(memberRow(r.profiles, inServer ? r.role : null));
        }
    }
    const oldSidebar = drawSidebar;
    drawSidebar = function () {
        oldSidebar();
        renderContext();
    };
    const oldClear = clear;
    clear = function () {
        oldClear();
        ctxStamp = '';
        mobileContext = false;
        $('nxContextBody').replaceChildren();
        updateContextVisibility();
    };
    const oldActivate = activateChannel;
    activateChannel = async function (id) {
        try {
            return await oldActivate(id);
        }
        finally {
            renderContext();
            syncVoice();
        }
    };
    const oldDM = openDM;
    openDM = async function (id) {
        try {
            return await oldDM(id);
        }
        finally {
            renderContext();
        }
    };
    function appearance() {
        const d = modal('Appearance & accessibility');
        d.append(el('p', 'muted', 'These preferences are saved in this browser on this device.'));
        function selector(label, items, value, change) {
            const l = el('label', '', label), s = el('select');
            for (const [k, n] of items) {
                const o = el('option', '', n);
                o.value = k;
                o.selected = k === value;
                s.append(o);
            }
            l.append(s);
            d.append(l);
            s.onchange = () => change(s.value);
        }
        selector('Theme', [['dark', 'Dark'], ['light', 'Light'], ['ash', 'Ash'], ['onyx', 'Onyx']], prefs.theme, v => {
            prefs.theme = v;
            save();
        });
        selector('Message density', [['compact', 'Compact'], ['default', 'Default'], ['spacious', 'Spacious']], prefs.density, v => {
            prefs.density = v;
            save();
        });
        const studio=el('section','nx-design-studio');
        studio.append(el('h3','','Make it yours'),el('p','muted','Mix and match a layout, background and shape. Your choices stay on this device.'));
        const looks=el('div','nx-look-grid');
        for(const [id,label,description] of [['classic','Classic','Open conversation rows'],['bubbles','Messenger','Rounded conversation bubbles'],['cards','Studio','Individual message cards']]){
            const b=btn('',()=>{prefs.chatStyle=id;save();paintLooks();},'nx-look-choice');
            b.dataset.look=id;const art=el('span','nx-look-demo');art.dataset.look=id;art.append(el('i'),el('i'),el('i'));b.append(art,el('strong','',label),el('small','muted',description));looks.append(b);
        }
        const paintLooks=()=>{for(const b of looks.children)b.setAttribute('aria-pressed',String(b.dataset.look===prefs.chatStyle));};
        studio.append(looks);d.append(studio);paintLooks();
        selector('Chat background',[['plain','Plain'],['dots','Soft dots'],['grid','Fine grid'],['glow','Ambient glow']],prefs.chatBackdrop,v=>{prefs.chatBackdrop=v;save();});
        selector('Chat font',[['system','System'],['rounded','Rounded'],['serif','Reading'],['mono','Monospace']],prefs.chatFont,v=>{prefs.chatFont=v;save();});
        const tint=el('input');tint.type='color';tint.value=prefs.bubbleTint;const tintLabel=el('label','','Your message bubble tint');tintLabel.append(tint);d.append(tintLabel);tint.oninput=()=>{prefs.bubbleTint=tint.value;save();};
        action(d,'Design collection',()=>nxDesignLibrary());
        selector('Corner shape',[['sharp','Angular'],['soft','Soft'],['round','Rounded']],prefs.cornerStyle,v=>{prefs.cornerStyle=v;save();});
        const sidebar=el('input');sidebar.type='range';sidebar.min=200;sidebar.max=320;sidebar.step=10;sidebar.value=prefs.sidebarWidth;
        const sl=el('label','','Desktop sidebar width · '+sidebar.value+' px');sl.append(sidebar);d.append(sl);
        sidebar.oninput=()=>{prefs.sidebarWidth=Number(sidebar.value);sl.firstChild.textContent='Desktop sidebar width · '+sidebar.value+' px';save();};
        const avatars=check(d,'Show avatars beside messages',prefs.messageAvatars);avatars.onchange=()=>{prefs.messageAvatars=avatars.checked;save();};
        const collections=el('div','nx-look-grid');d.append(el('h3','','Colour collections'),collections);
        for(const [name,palette,accent] of NX_DESIGN_PALETTES){
            const b=btn('',()=>{if(!nxThemePalette(palette))return;prefs.palette={...palette};prefs.accent=accent;save();appearance();},'nx-look-choice');
            const swatches=el('span','nx-theme-swatches');for(const k of ['bg','panel','card']){const s=el('i');s.style.background=palette[k];swatches.append(s);}const a=el('i');a.style.background=accent;swatches.append(a);b.append(swatches,el('strong','',name));collections.append(b);
        }
        const c = el('input');
        c.type = 'color';
        c.value = prefs.accent;
        const cl = el('label', '', 'Accent colour');
        cl.append(c);
        d.append(cl);
        c.oninput = () => {
            prefs.accent = c.value;
            save();
        };
        const font = el('input');
        font.type = 'range';
        font.min = 13;
        font.max = 20;
        font.value = prefs.font;
        const fl = el('label', '', 'Base text size · ' + font.value + ' px');
        fl.append(font);
        d.append(fl);
        font.oninput = () => {
            prefs.font = Number(font.value);
            fl.firstChild.textContent = 'Base text size · ' + font.value + ' px';
            save();
        };
        const reduce = check(d, 'Reduce motion', !!prefs.reduce);
        reduce.onchange = () => {
            prefs.reduce = reduce.checked;
            save();
        };
        const animations=check(d,'Animate profile decorations, effects and GIF avatars',prefs.profileMotion!==false);
        animations.onchange=()=>{prefs.profileMotion=animations.checked;save();};
        d.append(el('small','muted','Profile animations are shown only when motion is allowed. Your system reduced-motion setting always takes priority. Changes apply on this device.'));
        const custom=el('details');custom.append(el('summary','','Custom colour palette'));
        custom.open=!!prefs.palette;
        custom.append(el('p','muted','Choose colours for the application surfaces and text. Text and secondary text must have at least 4.5:1 contrast against all three surfaces. Applies to theme-aware components; some branded accents remain fixed.'));
        const controls={};
        const computed=getComputedStyle(document.documentElement);
        for(const [key,label] of Object.entries({bg:'Main background',panel:'Panels',card:'Cards',text:'Text',muted:'Secondary text',line:'Borders'})){
            const item=el('label','',label),input=el('input');input.type='color';
            const value=prefs.palette?.[key]||computed.getPropertyValue('--'+key).trim();
            input.value=/^#[0-9a-f]{6}$/i.test(value)?value:({bg:'#1a1b26',panel:'#20212d',card:'#2a2c3a',text:'#f0f0f6',muted:'#aeb2c4',line:'#363847'})[key];
            item.append(input);custom.append(item);controls[key]=input;
        }
        action(custom,'Apply custom colours',()=>{const p=nxThemePalette(Object.fromEntries(Object.entries(controls).map(([k,input])=>[k,input.value])));if(!p){dialogError('Choose lighter text on dark surfaces or darker text on light surfaces. All text must meet the contrast check.');return;}prefs.palette=p;save();appearance();dialogError('Custom colours applied.');});
        action(custom,'Remove custom colours',()=>{prefs.palette=null;save();appearance();});
        d.append(custom);
        action(d, 'Copy appearance preset', async () => {
            const {theme,density,font,reduce,accent,palette,profileMotion}=prefs;
            const preset=JSON.stringify({theme,density,font,reduce,accent,palette,profileMotion,...nxDesignPrefs(prefs)});
            try { await navigator.clipboard.writeText(preset); dialogError('Appearance preset copied.'); }
            catch { const out=el('textarea');out.value=preset;out.readOnly=true;d.append(out);out.select(); }
        });
        const importLabel=el('label','','Import appearance preset');const importInput=el('textarea');importInput.maxLength=1000;importInput.rows=3;importLabel.append(importInput);d.append(importLabel);
        action(d, 'Apply appearance preset', () => {
            let p;try{p=JSON.parse(importInput.value);}catch{dialogError('Invalid preset JSON.');return;}
            if(!p||!['dark','light','ash','onyx'].includes(p.theme)||!['compact','default','spacious'].includes(p.density)||!Number.isInteger(p.font)||p.font<13||p.font>20||typeof p.reduce!=='boolean'||typeof p.accent!=='string'||!/^#[0-9a-f]{6}$/i.test(p.accent)){dialogError('Invalid preset settings.');return;}
            const palette=p.palette==null?null:nxThemePalette(p.palette);if(p.palette!=null&&!palette){dialogError('Custom colours are invalid or have insufficient contrast.');return;}
            prefs={...prefs,theme:p.theme,density:p.density,font:p.font,reduce:p.reduce,accent:p.accent,palette,profileMotion:p.profileMotion!==false,...nxDesignPrefs(p)};save();appearance();dialogError('Appearance preset applied.');
        });
        action(d, 'Reset appearance', () => {
            prefs = { ...defaults };
            save();
            appearance();
        });
        action(d, 'Back to settings', settings);
    }
    window.nxGetDesignPreset=()=>{const {theme,density,font,reduce,accent,palette,profileMotion}=prefs;return {theme,density,font,reduce,accent,palette,profileMotion,...nxDesignPrefs(prefs)};};
    window.nxApplyDesignPreset=(p)=>{const clean=nxValidateDesignPreset(p);if(!clean)throw Error('Invalid design or insufficient colour contrast.');prefs={...prefs,...clean};save();};
    const profileSettings = openAccount;
    function settings() {
        nxUiSettingsHub('Nexus settings', [
            {name:'Account settings',icon:'people',description:'Manage your profile and account.',items:[
                {name:'My profile',icon:'edit',description:'Edit your identity, images and styles with a live preview.',run:profileSettings},
                ...(isPlatform()?[{name:'CEO dashboard',icon:'people',description:'Platform account, server and report controls.',run:async()=>{$('dialog').close();await setView('platform');}}]:[]),
                {name:'Privacy & safety',icon:'report',description:'Contact preferences, blocking and data handling.',run:privacySettings},
                {name:'Device-local privacy',icon:'report',description:'Clear local notes, reminders, media history, bookmark folders or drafts.',run:nxLocalPrivacy},
                {name:'Account security',icon:'report',description:'Change password and revoke other sessions.',run:nxAccountSecurity},
                {name:'Safety Center',icon:'report',description:'Access safety tools, notices, support and privacy from one place.',run:nxOpenSafetyCenter},
                {name:'Account standing',icon:'report',description:'Review recorded moderation actions and request an appeal.',run:()=>nxOpenSafetyStanding()},
                {name:'Trust & Safety notices',icon:'report',description:'Read moderation notices, reasons and request a review.',run:nxOpenNoticeHistory},
                {name:'Authenticator security',icon:'report',description:'Configure an authenticator app and verify sign-ins.',run:()=>guarded(nxOpenMfa,dialogError)},
                {name:'Account deletion request',icon:'report',description:'Request manual account deletion review.',run:()=>guarded(nxOpenDeletion,dialogError)},
                {name:'Account data download',icon:'download',description:'Export a bounded snapshot of your account, own server/DM/group messages and community activity.',run:nxAccountSnapshot},
                {name:'Log out',icon:'close',description:'Sign out of Nexus on this device.',danger:true,run:async()=>{await nxBeforeLogout();await unwrap(db.auth.signOut({scope:'local'}));await start(null);}}]},
            {name:'App settings',icon:'gear',description:'Make Nexus comfortable to use.',items:[
                {name:'Appearance & accessibility',icon:'gear',description:'Theme, accent, density, text size and reduced motion.',run:appearance},
                {name:'Nexus Store',icon:'image',description:'Browse and equip free Nexus decorations and effects.',run:nxStyleGallery},{name:'Design collection',icon:'gear',description:'Save and exchange safe appearance presets.',run:nxDesignLibrary},{name:'Personal workspace',icon:'edit',description:'Local task board and checklists.',run:nxPersonalBoard},{name:'Notifications',icon:'report',description:'Manage mention alerts on this device.',run:nxNotificationSettings}]},
            {name:'Voice & media',icon:'headphones',description:'Set up calling and streaming.',items:[
                {name:'Voice & video',icon:'headphones',description:'Device permissions and microphone or camera tests.',run:mediaSettings},
                {name:'Call & streaming settings',icon:'gear',description:'Select devices, resolution, frame rate and push-to-talk.',run:nxVoiceSettings}]},
            {name:'Application & support',icon:'eye',description:'Installation and system information.',items:[
                {name:'Help & support',icon:'report',description:'Create tickets, submit safety concerns and read staff responses.',run:()=>nxOpenSupport(false)},
                {name:'Personal reminders',icon:'clock',description:'Device-local reminders while Nexus is open.',run:nxOpenReminders},
                {name:'Personal notes',icon:'edit',description:'Device-local notes, not encrypted or synchronized.',run:nxPersonalNotes},
                {name:'Automatic drafts',icon:'edit',description:'Opt in to locally saving unsent text per conversation.',run:nxAutoDraftSettings},
                {name:'Install Nexus',icon:'download',description:'Install from a supported browser.',run:installNexus},
                {name:'Update history',icon:'clock',description:'What’s new and notes from previous versions.',overlay:true,run:()=>nxOpenReleaseNotes()},
                {name:'Device compatibility',icon:'eye',description:'Check local browser media capabilities and storage.',run:nxDeviceDiagnostics},
                {name:'About & diagnostics',icon:'eye',description:'Version, browser support and connection.',run:aboutSettings}]}
        ]);
    }
    function privacySettings() {
        const d = modal('Privacy & safety');
        d.append(el('p', '', 'Messages and images are stored in the Nexus database. DMs are protected by membership rules, but are not end-to-end encrypted.'), el('p', '', 'Platform moderation can review reports and server directory records. Moderators join private servers visibly when required. Reported content is retained for review even if the original message is deleted.'), el('p', 'muted', 'Availability is estimated from recent device activity; Invisible is shown as Offline. Email verification is supported. Do not share sensitive information.'));
        action(d, 'Contact privacy & blocked accounts', ()=>guarded(nxContactSettings,dialogError));
        action(d, 'Back to settings', settings);
    }
    function aboutSettings() {
        const d = modal('About Nexus');
        d.append(el('h3', '', 'Nexus V' + NX_VERSION), el('p', 'muted', 'GitHub Pages frontend · Supabase backend · WebRTC media'), el('p', '', navigator.onLine ? 'Browser network: online' : 'Browser network: offline'), el('p', '', 'Media capture: ' + (navigator.mediaDevices?.getUserMedia ? 'supported' : 'unavailable')), el('p', '', 'Screen capture: ' + (navigator.mediaDevices?.getDisplayMedia ? 'supported by this browser' : 'unavailable in this browser')), el('p', '', 'Application mode: ' + (matchMedia('(display-mode: standalone)').matches ? 'Installed app' : 'Browser')), el('p', 'muted', 'Voice and video are experimental. Live peer connections need separate testing.'));
        action(d, 'Back to settings', settings);
    }
    function mediaSettings() {
        const d = modal('Voice & video');
        d.append(el('p', 'nx-voice-device-note', 'Nexus uses your browser’s default microphone, camera and audio output. Test permissions without joining a call. The test stops the tracks immediately.'));
        action(d,'Call and streaming settings',()=>guarded(nxVoiceSettings,dialogError));
        const report = el('div', 'muted');
        d.append(report);
        action(d, 'Test microphone access', async () => {
            const s = await navigator.mediaDevices.getUserMedia({ audio: true });
            try {
                report.textContent = 'Microphone permission granted: ' + (s.getAudioTracks()[0]?.label || 'Default microphone');
            }
            finally {
                s.getTracks().forEach(t => t.stop());
            }
        });
        action(d, 'Test camera access', async () => {
            const s = await navigator.mediaDevices.getUserMedia({ video: true });
            try {
                report.textContent = 'Camera permission granted: ' + (s.getVideoTracks()[0]?.label || 'Default camera');
            }
            finally {
                s.getTracks().forEach(t => t.stop());
            }
        });
        action(d, 'Back to settings', settings);
    }
    // Keep the profile editor separate from the settings menu.
    $('accountBtn').onclick = settings;
    $('settingsBtn').onclick = settings;
    $('nxEmoji').onclick = () => {
        if ($('message').disabled)
            return;
        const input = $('message'), pos = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? pos, d = modal('Choose an emoji');
        const grid = el('div', 'nx-emoji-grid');
        for (const emoji of ['😀', '😂', '🥹', '😍', '😎', '😭', '😡', '🤔', '🫡', '😴', '❤️', '💜', '🔥', '✨', '👍', '👎', '🙌', '👏', '🎉', '💯', '👀', '💀', '🎮', '🚀', '🌈', '🐱', '🐶', '🍕', '☕', '🏆', '✅', '❌', '🤝', '💬', '🎵', '⭐']) {
            grid.append(btn(emoji, () => {
                const next = input.value.slice(0, pos) + emoji + input.value.slice(end);
                if (next.length > input.maxLength) {
                    dialogError('Message is too long.');
                    return;
                }
                input.value = next;nxSaveAutoDraft(input);
                $('dialog').close();
                input.focus();
                input.setSelectionRange(pos + emoji.length, pos + emoji.length);
            }));
        }
        d.append(grid,btn('GIFs & stickers',()=>nxOpenMedia(),'primary'));
    };
    // Search the current channel or DM using its existing access rules.
    $('nxSearch').onclick = () => {
        const dm = view === 'dm', scope = dm ? dmId : channel, scopeEpoch = epoch;
        if (!scope || (!dm && selectedChannel()?.kind === 'voice'))
            return;
        const d = modal('Search this conversation'), form = el('form', 'nx-search-form');
        d.append(el('p', 'muted', 'Search saved message text, including older messages. Results are limited to the current conversation.'));
        const q = field(form, 'Search text', '', 200);
        q.required = false;
        const date = el('input');
        date.type = 'date';
        const l = el('label', '', 'On or after (local date)');
        l.append(date);
        form.append(l);
        const until=el('input');until.type='date';const endLabel=el('label','','On or before (local date)');endLabel.append(until);form.append(endLabel);
        const author=el('select');author.setAttribute('aria-label','Sender');const option=(value,label)=>{const o=el('option','',label);o.value=value;author.append(o);};option('','Any sender');option(user.id,'Me');if(dm){const friend=friends.find(f=>f.id===scope);const p=friend&&friendProfile(friend);if(p?.id&&p.id!==user.id)option(p.id,p.username);}else for(const member of people){if(member.user_id!==user.id)option(member.user_id,member.profiles?.username||'Member');}form.append(el('label','','Sender'),author);
        const attachment=check(form,'Files only (not inline images)',false);
        const controls = el('div', 'nx-search-controls'), go = el('button', 'primary', 'Search');
        go.type = 'submit';
        controls.append(go);
        form.append(controls);
        const result = el('div', 'nx-search-results');
        d.append(form, result);
        let offset = 0, serial = 0, activeQuery = null;
        async function run(reset) {
            const id = ++serial;
            if (reset) {
                offset = 0;
                activeQuery = { text: q.value.trim(), ...nxSearchRange(date.value,until.value), author:author.value,attachment:attachment.checked };
                result.replaceChildren();
            }
            if (!activeQuery||(!activeQuery.text&&!activeQuery.start&&!activeQuery.end&&!activeQuery.author&&!activeQuery.attachment)) {dialogError('Enter text or select a search filter.');return;}
            const cur = activeQuery;
            go.disabled = true;
            try {
                const literal = cur.text.replace(/[\\%_]/g, c => '\\' + c);
                let query = db.from(dm ? 'nx_dm_messages' : 'nx_messages').select('id,' + (dm ? 'sender_id' : 'user_id') + ',body,created_at').eq(dm ? 'friendship_id' : 'channel_id', scope).order('created_at', { ascending: false }).order('id', { ascending: false });
                if(cur.text)query=query.ilike('body','%'+literal+'%');if(cur.start)query=query.gte('created_at',cur.start);if(cur.end)query=query.lt('created_at',cur.end);if(cur.author)query=query.eq(dm?'sender_id':'user_id',cur.author);if(cur.attachment)query=query.not('attachment','is',null);
                const rows = await unwrap(query.range(offset, offset + 20));
                if (id !== serial || scopeEpoch !== epoch || !result.isConnected || !$('dialog').open || view !== (dm ? 'dm' : 'server') || (dm ? dmId : channel) !== scope)
                    return;
                result.querySelector('.nx-more-results')?.remove();
                if (!rows.length && offset === 0)
                    result.append(el('p', 'muted', 'No matching messages.'));
                for (const r of rows.slice(0, 20)) {
                    const p = dm ? (r.sender_id === user.id ? me : friendProfile(friends.find(f => f.id === scope))) : people.find(x => x.user_id === r.user_id)?.profiles;
                    const card = el('article', 'nx-search-row');
                    card.append(el('strong', '', p?.username || 'Former member'), el('small', 'muted', ' · ' + new Date(r.created_at).toLocaleString()), richMessage(r.body === '[image]' ? 'Image attachment' : r.body,dm));
                    card.append(btn('Copy text', () => guarded(async () => {
                        await navigator.clipboard.writeText(readableMessage(r.body,dm));
                        dialogError('Copied.');
                    }, dialogError), 'ghost'));
                    result.append(card);
                }
                offset += Math.min(rows.length, 20);
                if (rows.length > 20)
                    result.append(btn('More results', () => guarded(() => run(false), dialogError), 'nx-more-results'));
            }
            finally {
                if (id === serial)
                    go.disabled = false;
            }
        }
        form.onsubmit = e => {
            e.preventDefault();
            guarded(() => run(true), dialogError);
        };
    };
    function syncVoice() {
        const v = voice;
        for (const id of ['nxMic', 'nxDeafen'])
            $(id).hidden = !v;
        if (!v)
            return;
        const muted = v.muted || v.deafened;
        nxIconButton($('nxMic'),muted?'micoff':'mic',muted?'Unmute microphone':'Mute microphone',true);
        $('nxMic').setAttribute('aria-pressed', String(!!muted));
        $('nxMic').title = muted ? 'Unmute microphone' : 'Mute microphone';
        $('nxMic').disabled = !!v.deafened;
        nxIconButton($('nxDeafen'),v.deafened?'audiooff':'headphones',v.deafened?'Undeafen audio':'Deafen audio',true);
        $('nxDeafen').setAttribute('aria-pressed', String(!!v.deafened));
        $('nxDeafen').title = v.deafened ? 'Undeafen audio' : 'Deafen audio';
        for (const p of v.peers.values())
            if (p.audio)
                p.audio.muted = !!v.deafened;
    }
    $('nxMic').onclick = nxToggleMute;
    $('nxDeafen').onclick = nxToggleDeafen;
    const oldVoice = drawVoice;
    drawVoice = function () { oldVoice(); syncVoice(); };
    const oldLeave = leaveVoice;
    leaveVoice = function () { oldLeave(); syncVoice(); };
    apply();
}

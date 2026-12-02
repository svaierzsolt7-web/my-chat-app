// Workspace settings and navigation. Loaded before app.js.
'use strict';
function installWorkspace() {
    const defaults = { theme: 'dark', density: 'default', font: 15, reduce: false, accent: '#7462e7', context: true };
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
        root.dataset.density = prefs.density;
        root.dataset.reduceMotion = String(!!prefs.reduce);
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
        action(d, 'Reset appearance', () => {
            prefs = { ...defaults };
            save();
            appearance();
        });
        action(d, 'Back to settings', settings);
    }
    const profileSettings = openAccount;
    function settings() {
        const d = modal('Nexus settings');
        d.append(el('p', 'muted', 'Manage your account, appearance and connected devices.'));
        const g = el('div', 'nx-setting-grid');
        const items = [['My profile', 'Avatar, bio, status and profile colour', profileSettings], ['Appearance', 'Themes, accent, density and accessibility', appearance], ['Voice & video', 'Browser media permissions and device test', mediaSettings], ['Notifications', 'Mention alerts on this device', () => guarded(nxNotificationSettings, dialogError)], ['Privacy & safety', 'What Nexus stores and how moderation works', privacySettings], ['Install Nexus', 'Install on your phone or desktop', () => guarded(installNexus, dialogError)], ['About & diagnostics', 'Build version, capabilities and connection', aboutSettings]];
        for (const [name, desc, fn] of items) {
            const b = btn('', fn, 'nx-setting-tile');
            b.append(el('strong', '', name), el('small', 'muted', desc));
            g.append(b);
        }
        d.append(g);
        action(d, 'Log out', async () => {
            await nxBeforeLogout();
            await unwrap(db.auth.signOut({scope:'local'}));
            await start(null);
        });
    }
    function privacySettings() {
        const d = modal('Privacy & safety');
        d.append(el('p', '', 'Messages and images are stored in the Nexus database. DMs are protected by membership rules, but are not end-to-end encrypted.'), el('p', '', 'Platform moderation can review reports and server directory records. Moderators join private servers visibly when required. Reported content is retained for review even if the original message is deleted.'), el('p', 'muted', 'Availability is estimated from recent device activity; Invisible is shown as Offline. Email verification is supported. Do not share sensitive information.'));
        action(d, 'Contact privacy & blocked accounts', ()=>guarded(nxContactSettings,dialogError));
        action(d, 'Back to settings', settings);
    }
    function aboutSettings() {
        const d = modal('About Nexus');
        d.append(el('h3', '', 'Nexus V10.9.4'), el('p', 'muted', 'GitHub Pages frontend · Supabase backend · WebRTC media'), el('p', '', navigator.onLine ? 'Browser network: online' : 'Browser network: offline'), el('p', '', 'Media capture: ' + (navigator.mediaDevices?.getUserMedia ? 'supported' : 'unavailable')), el('p', '', 'Screen capture: ' + (navigator.mediaDevices?.getDisplayMedia ? 'supported by this browser' : 'unavailable in this browser')), el('p', '', 'Application mode: ' + (matchMedia('(display-mode: standalone)').matches ? 'Installed app' : 'Browser')), el('p', 'muted', 'Voice and video are experimental. Live peer connections need separate testing.'));
        action(d, 'Back to settings', settings);
    }
    function mediaSettings() {
        const d = modal('Voice & video');
        d.append(el('p', 'nx-voice-device-note', 'Nexus uses your browser’s default microphone, camera and audio output. Test permissions without joining a call. The test stops the tracks immediately.'));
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
                input.value = next;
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
        q.required = true;
        const date = el('input');
        date.type = 'date';
        const l = el('label', '', 'On or after (local date)');
        l.append(date);
        form.append(l);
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
                activeQuery = { text: q.value.trim(), date: date.value };
                result.replaceChildren();
            }
            if (!activeQuery?.text)
                return;
            const cur = activeQuery;
            go.disabled = true;
            try {
                const literal = cur.text.replace(/[\\%_]/g, c => '\\' + c);
                let query = db.from(dm ? 'nx_dm_messages' : 'nx_messages').select('id,' + (dm ? 'sender_id' : 'user_id') + ',body,created_at').eq(dm ? 'friendship_id' : 'channel_id', scope).ilike('body', '%' + literal + '%').order('created_at', { ascending: false }).order('id', { ascending: false });
                if (cur.date)
                    query = query.gte('created_at', new Date(cur.date + 'T00:00:00').toISOString());
                const rows = await unwrap(query.range(offset, offset + 20));
                if (id !== serial || scopeEpoch !== epoch || !d.isConnected || view !== (dm ? 'dm' : 'server') || (dm ? dmId : channel) !== scope)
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
            if (q.value.trim())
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
    $('nxMic').onclick = () => {
        if (!voice || voice.deafened)
            return;
        voice.muted = !voice.muted;
        voice.stream.getAudioTracks().forEach(t => t.enabled = !voice.muted);
        drawVoice();
    };
    $('nxDeafen').onclick = () => {
        if (!voice)
            return;
        voice.deafened = !voice.deafened;
        voice.stream.getAudioTracks().forEach(t => t.enabled = !voice.deafened && !voice.muted);
        drawVoice();
    };
    const oldVoice = drawVoice;
    drawVoice = function () {
        oldVoice();
        syncVoice();
        const v = voice;
        if (!v || view !== 'server' || selectedChannel()?.kind !== 'voice')
            return;
        const actions = $('history').querySelector('.voice-actions');
        if (!actions)
            return;
        const mute = [...actions.querySelectorAll('button')].find(b => /^(Mute|Unmute) microphone$/.test(b.getAttribute('aria-label') || b.textContent));
        if (mute) {
            mute.disabled = !!v.deafened;
            if (v.deafened)
                nxIconButton(mute,'micoff','Microphone off while deafened',true);
        }
        const df = nxIconButton(btn(v.deafened ? 'Undeafen' : 'Deafen', () => $('nxDeafen').click()),v.deafened?'audiooff':'headphones',v.deafened?'Undeafen':'Deafen',true);
        actions.append(df);
    };
    const oldLeave = leaveVoice;
    leaveVoice = function () {
        oldLeave();
        syncVoice();
    };
    // Mute incoming audio before playback when deafened.
    const oldPeer = voicePeer;
    voicePeer = function (v, remote) {
        const existing = v.peers.has(remote.id), p = oldPeer(v, remote);
        if (!existing) {
            const ontrack = p.pc.ontrack;
            p.pc.ontrack = function (e) {
                ontrack.call(this, e);
                if (p.audio)
                    p.audio.muted = !!v.deafened;
            };
        }
        return p;
    };
    apply();
}

// Public release notes. For each release, prepend a new entry and bump NX_VERSION and version.json.
// Summaries describe shipped source, not a claim of live testing or public-beta readiness.
'use strict';
const NX_CHANGELOG = [
 ['15.3','Combined settings and profile redesign',['Search across user and server settings, clearer category panels, mobile navigation and accessible on/off switches for existing settings.','Moving profile gradients, orbit and pulse decorations, animated effects, device animation preference and reduced-motion support.','Live profile preview and unsaved-change save bar; existing account-backed cosmetic choices retained. No new database migration or paid services.']],
 ['15.2','Combined experience improvements',['Restore exported Nexus configuration into a new private server using the existing atomic importer; preview channels and roles without restoring permissions or messages.','Advanced conversation search by sender, date range and files; text optional with a filter.','Opt-in automatic local drafts, account-scoped foreground notification silence, gaming/studio/limited-bandwidth call presets, and adjustable outgoing shared audio volume.','Optional 10,000-character message capability for channels, DMs, groups, thread replies, scheduled messages and captions after the reviewed database upgrade; safe 2,000 fallback otherwise. KLIPY stays disabled pending provider approval. No paid infrastructure. Full browser and real-call tests outstanding.']],
 ['15.1','Shared audio and offline drafts',['Optional desktop screen-share audio for supported sources, with explicit confirmation, stop control, and mute/deafen/push-to-talk gating. Video-only remains the default.','Save, restore or delete a local text draft per conversation; mobile group Enter inserts a newline.','Online GIF search stays disabled until provider setup is complete. Existing media library and uploads remain. Live browser and call tests outstanding.']],
 ['15.0','Full Experience candidate',['Audio bitrate ceilings extend to 510 kbps per peer, with Opus preference when supported and automatic fallback. Actual audio quality is not yet verified.','Search, favourites and recent selections for original Nexus GIFs and stickers; shared picker for server, direct and group messages.','Optional KLIPY integration source requires deployment, provider credentials and official attribution. Online links and opt-in previews avoid storing third-party media.']],
 ['14.3','Custom themes and codec preferences',['Create and share a custom colour palette for theme-aware surfaces, with text contrast validation and reset controls.','Choose AV1, VP9, H.264 or VP8 as a preference for new video calls; browser negotiation and alternative codecs remain available.','Snooze a delivered local reminder for ten minutes. No new SQL or paid infrastructure. Actual codec negotiation and browser UI still need live testing.']],
 ['14.2','Audio controls and device privacy',['Optional outgoing audio bitrate ceiling from 32 to 256 kbps per peer; automatic remains the default. Actual bitrate depends on negotiation and browser support.','Connection details now show measured audio bitrate, codec, jitter and packet loss where available.','Clear your local notes, reminders and bookmark folder metadata individually without deleting synced messages or bookmarks. No new SQL or paid services. Live call and privacy regression checks remain outstanding.']],
 ['14.1','Discord imports and stream quality',['Updated clients load the revised Discord template importer. An invalid preview explains which Supabase function to check.','Screen sharing asks the encoder to preserve text detail or smooth motion according to your setting.','Connection details identify camera and screen streams and show received video jitter and recent packet loss when available.']],
 ['14.0','Combined free-tier tools',['Device-local bookmark folders and search, personal reminders and a configuration-only server export.','Microphone voice/music capture profiles, picture-in-picture when supported and browser capability diagnostics.','No SQL changes or paid services; live integration testing remains required.']],
 ['13.0','Combined review candidate',['Restored security controls, captions, slow mode and expanded export; retained 4K options.','Added optional 120 FPS screen capture target, local personal notes and shareable appearance presets. Live validation required.']],

 ['12.4','Ultra HD communications',['Independent camera and screen-sharing targets up to 2160p (4K) at 60 FPS, available without a subscription.','Configurable 6–48 Mbps combined video upload ceiling, distributed across active streams and peers; browser congestion control remains active.','Motion/detail modes, real capture/received resolution and RTP diagnostics for measured bitrate, FPS and codec. Actual 4K delivery requires compatible hardware, browser and bandwidth; live testing pending.']],
 ['12.3','Nexus welcome and CEO collection',['Branded responsive welcome page with Nexus watermark, feature cards and install controls before login.','Real username alongside an account-ID-bound CEO badge, dedicated CEO dashboard and profile appearance shortcut.','Exclusive CEO animated frames, gradients, nameplates and profile effects; requires the V12.3 cosmetics migration. Browser installation is a PWA, not a native store app.']],
 ['12.2','Community management',['Two-party server ownership transfers with 24-hour offers, acceptance, cancellation and audit records.','Owner-configurable welcome pages and opt-in XP, levels and leaderboards. Scores are awarded only for eligible unrestricted text messages.','Expanded limited account snapshot includes own ticket replies, RSVPs and XP. Requires V12.2 migration; live permission and concurrency tests remain outstanding.']],
 ['12.1','Community tools and account snapshot',['Expiring invitation links with use limits, staff revocation and compatibility with existing invite codes.','Server events with RSVPs, private support tickets with replies and closure, and a limited account data download.','Requires the V12.1 migration. Live permissions and deployment need verification; MFA and native apps remain pending.']],
 ['12.0.5','Release history',['New What’s new popup opens once per installed version on each browser or installed app.','Browse and search previous release notes from Settings → Application → Update history, or from the login screen.','The existing safe automatic updater, account recovery and SMTP configuration are unchanged.']],
 ['12.0.4','Account and update reliability',['Improved recovery errors, password visibility and optional session revocation after reset.','Current-password and verification-code controls when required by Supabase.','Manual update works with a typed email; automatic reload waits while editing credentials.']],
 ['12.0.3','Timer reset',['Cleared old local password-reset cooldowns on upgrade.','Retained individual email countdowns and server-side rate limits.']],
 ['12.0.2','Per-email recovery countdown',['Each attempted email gets its own local retry countdown.','Switching addresses no longer inherits the old global countdown.']],
 ['12.0.1','Recovery countdown and live updates',['Visible retry countdown and clearer quota guidance.','Update available banner, 20-second version checks and safe automatic reload.']],
 ['12.0','Combined development candidate',['Password recovery page, password change and other-session revocation.','Server team recruitment and owner-controlled phrase filtering.','Development candidate, not a completed public beta.']],
 ['11.1','Profile appearance',['Custom banners, GIF avatars on profile cards and gradient presets.','Free avatar decorations, nameplates and profile effects with live preview.']],
 ['11.0','Discord template import',['Read-only template lookup, import preview and selective private-server creation.','Compatible categories, text/voice channels and cosmetic roles; permissions require review.']],
 ['10.9.9.2','Navigation and stream layouts',['Local server folders and ordering, discovery filters and improved mentions inbox.','Grid and spotlight stream layouts.']],
 ['10.9.9.1','Professional settings workspace',['Full-screen user and server settings, profile preview and grouped message menus.','CEO dashboard with server search and separate reports/account views.']],
 ['10.9.9','UI foundation',['Shared visual system, mobile navigation drawer and collapsible categories.','Organized settings, online friends filter and accessibility styling.']],
 ['10.9.8','Server customization and moderation',['Server icons and banners, temporary member timeouts and staff audit log.']],
 ['10.9.7.1','Communication and verification repairs',['Voice participant list before joining, explicit camera and screen state to avoid blank tiles.','Improved verification page and email template guidance.']],
 ['10.9.7','Advanced communications',['WebRTC server, DM and group calls; camera and screen sharing with HD quality targets.','Device settings, speaking indicators, volume, push-to-talk, soundboard and call retention during navigation.','Remote media delivery and relay reliability require live testing.']],
 ['10.9.6','Performance repair',['Faster conversation loading, parallel metadata requests and unchanged message reuse.','Coalesced background requests and safer rapid navigation.']],
 ['10.9.5','Combined messaging',['Polls, threads, private bookmarks, scheduled text (scheduler required), basic Markdown and spoilers.','Group files, voice notes, reactions, pins, typing, search and forwarding.','Custom server emojis and stickers; basic safe link cards.']],
 ['10.9.4','Message and interface polish',['Original Nexus monogram, compact icon controls, quick reactions and mobile long-press menus.']],
 ['10.9.3','Groups and contact privacy',['Invitation-only group conversations, member management and message reports.','Blocking and friend/group invitation privacy settings.']],
 ['10.9.2','Files and voice messages',['Audio, video and document attachments, recorded voice notes, previews and download actions.','Private file access checks and reported attachment evidence.']],
 ['10.9.1','Media and history',['Built-in GIFs and stickers, small animated GIF uploads and paginated message history.']],
 ['10.9','Advanced channel permissions',['Owner-managed role-restricted channels and posting permissions.','Access checks cover message and voice features.']],
 ['10.8','Always connected',['Persistent login, automatic idle/offline presence and foreground mention notifications.','Optional background push service and automatic update checking.']],
 ['10.7.1','Mentions and forwarding',['Mention picker, personal mentions inbox, text forwarding and clickable links.']],
 ['10.7','Messaging tools',['Reactions, pinned messages, typing and unread indicators.']],
 ['10.6','Badge improvements',['Refined graphical profile badges and membership milestones.']],
 ['10.5','Badges and server roles',['Membership badges and owner-managed custom server roles.']],
 ['10.4','Design update',['Refined navigation, community buttons and application appearance.']],
 ['10.3','Moderation update',['Message replies and platform/server moderation controls.']],
 ['10.2','Voice update',['Voice connection troubleshooting and calling changes.']],
 ['10.1','Verification update',['Email verification screen and authentication redirect handling.']],
 ['10.0','Application foundation',['Responsive desktop/mobile workspace, split frontend files, theme settings and message search.','Existing Supabase chat, server and WebRTC beta features retained.']],
 ['9','Installable communication app',['PWA manifest and icons; expanded communication interface.']],
 ['8.5','Database repair',['Follow-up SQL repair for the V8 installation.']],
 ['8.4','Database repair',['Reworked SQL installation and diagnostic repair.']],
 ['8.3','Diagnostic installer',['Combined migration with section-level debugging.']],
 ['8.2','Split migration',['Smaller migration sections for the phone SQL editor.']],
 ['8.1','SQL installer revision',['Reworked migration quoting and installation structure.']],
 ['8','Voice and moderation foundations',['Voice lounge beta, message edit/delete, user and DM reporting, server suspension and visible moderation join.']],
 ['7','Early community release',['Earlier community/chat application iteration; detailed release notes not retained.']],
 ['6.2.1','Early patch',['Earlier patch; detailed release notes not retained.']],
 ['6.2','Early database iteration',['Earlier database and website iteration; detailed release notes not retained.']],
 ['6.1','Early interface patch',['Earlier website iteration; detailed release notes not retained.']],
 ['6','Early platform foundation',['Earlier database-backed platform iteration; detailed release notes not retained.']],
 ['5','Early database foundation',['Earlier database-backed chat iteration; detailed release notes not retained.']],
 ['4','Early prototype',['Archived website prototype; detailed release notes not retained.']],
 ['3','Early prototype',['Archived website prototype; detailed release notes not retained.']]
];
const NX_RELEASE_SEEN_KEY='nx-release-notes-seen-v1';
let nxReleaseNotesReady=false, nxReleaseSeenInMemory='';
function nxCompareReleaseVersions(a,b){
 const parse=v=>typeof v==='string'&&/^\d+(?:\.\d+){0,4}$/.test(v)?v.split('.').map(Number):[];
 const x=parse(a),y=parse(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d);}return 0;
}
function nxReleaseAlreadySeen(){
 let stored='';try{stored=localStorage.getItem(NX_RELEASE_SEEN_KEY)||'';}catch(_){}
 return [stored,nxReleaseSeenInMemory].some(v=>v&&nxCompareReleaseVersions(v,NX_VERSION)>=0);
}
function nxMarkReleaseSeen(){
 nxReleaseSeenInMemory=NX_VERSION;
 try{const old=localStorage.getItem(NX_RELEASE_SEEN_KEY);if(!old||nxCompareReleaseVersions(old,NX_VERSION)<0)localStorage.setItem(NX_RELEASE_SEEN_KEY,NX_VERSION);}catch(_){}
}
function nxReleaseEntries(){
 const rows=NX_CHANGELOG.filter(r=>nxCompareReleaseVersions(r[0],NX_VERSION)<=0);
 if(!rows.some(r=>nxCompareReleaseVersions(r[0],NX_VERSION)===0))rows.push([NX_VERSION,'Release notes unavailable',['This version has been installed, but detailed notes have not been published yet.']]);
 return rows.sort((a,b)=>nxCompareReleaseVersions(b[0],a[0]));
}
function nxOpenReleaseNotes(automatic=false){
 const dialog=$('nxReleaseDialog');if(!dialog||dialog.open)return false;
 const list=$('nxReleaseList'),search=$('nxReleaseSearch'),heading=$('nxReleaseHeading');
 heading.textContent=automatic?'What’s new in Nexus':'Update history';
 $('nxReleaseIntro').textContent='Installed version: V'+NX_VERSION+' · Browse changes from this and previous releases.';
 const entries=nxReleaseEntries();
 const render=()=>{
  const q=search.value.trim().toLowerCase();list.replaceChildren();
  for(const [version,title,notes] of entries){
   if(q&&!('v'+version+' '+title+' '+notes.join(' ')).toLowerCase().includes(q))continue;
   const current=nxCompareReleaseVersions(version,NX_VERSION)===0;
   const section=el('article','nx-release-entry'+(current?' nx-release-current':''));
   const head=el('div','nx-release-entry-head');head.append(el('span','nx-release-version','V'+version));if(current)head.append(el('span','nx-release-current-tag','Installed'));
   section.append(head,el('h3','',title));const ul=el('ul');for(const note of notes)ul.append(el('li','',note));section.append(ul);list.append(section);
  }
  if(!list.childElementCount)list.append(el('p','muted nx-release-empty','No updates match your search.'));
 };
 search.value='';search.oninput=render;render();list.scrollTop=0;
 try{dialog.showModal();}catch(_){return false;}
 $('nxReleaseDone').focus({preventScroll:true});nxMarkReleaseSeen();return true;
}
function nxMaybeShowReleaseNotes(){
 if(!nxReleaseNotesReady||nxReleaseAlreadySeen()||nxPendingVersion||nxUpdateNavigating||!nxCanUpdate())return;
 if(document.activeElement?.matches('input,textarea,[contenteditable=true]'))return;
 nxOpenReleaseNotes(true);
}
function nxInstallReleaseNotes(){
 const dialog=el('dialog','nx-release-dialog');dialog.id='nxReleaseDialog';dialog.setAttribute('aria-labelledby','nxReleaseHeading');
 const top=el('div','nx-release-top');const title=el('h2','','Update history');title.id='nxReleaseHeading';const close=nxIconButton(btn('Close update history',()=>dialog.close(),'ghost'),'close','Close update history',true);top.append(title,close);
 const intro=el('p','muted');intro.id='nxReleaseIntro';const search=el('input');search.id='nxReleaseSearch';search.type='search';search.placeholder='Search versions or changes';search.setAttribute('aria-label','Search update history');
 const list=el('section','nx-release-list');list.id='nxReleaseList';list.setAttribute('aria-label','Release notes');
 const footer=el('div','nx-release-footer');const done=btn('Got it',()=>dialog.close(),'primary');done.id='nxReleaseDone';footer.append(done);
 dialog.append(top,intro,search,list,footer);document.body.append(dialog);
 const login=nxIconButton(btn('Update history',()=>nxOpenReleaseNotes(),'ghost nx-release-login'),'clock','Update history');login.id='nxReleaseLogin';$('authError').before(login);
 setInterval(nxMaybeShowReleaseNotes,1000);
}

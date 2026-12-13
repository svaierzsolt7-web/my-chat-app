# Nexus development tracker — current V19.1.5

**Current whole-app checklist:** [NEXUS-ENGINEERING-ROADMAP.md](NEXUS-ENGINEERING-ROADMAP.md). Updated 13 December 2026 with all 14 platform workstreams, 54 recorded implementation/evidence items and 35 remaining implementation/acceptance work items. [AI-specific checklist](NEXUS-AI-ROADMAP.md) supplements it, rather than replacing the platform checklist.

The original tracker below is retained as historical release documentation. Old pending items are not necessarily current; consult the master checklist and linked verification evidence first.

---

# Nexus development tracker — 10.9.5

Implemented means code is present, not that production integration has been verified. Mock browser tests use fixture data. Install the matching database migrations before deploying the frontend.

| Area | Current implementation | Remaining work |
|---|---|---|
| Accounts | Registration, persistent device login/logout, email confirmation page, resend | Recovery, MFA, passkeys, sessions, account deletion |
| Profiles | Avatars, bios, automatic idle/offline presence, graphical milestone and CEO-awarded badges | Banners, effects, decorations, connected accounts |
| Friends | Requests, accept/decline/remove, one-to-one DMs, contact blocks, group text DMs, contact privacy | Message requests, full group feature parity |
| Messaging | Text, images, edits/deletes, replies, search, emoji picker, reactions, pins, typing, unread counters, built-in GIFs and stickers, small GIF uploads, cursor-based history pages, audio/video/document attachments, recorded voice notes, drag/drop and clipboard file input | Custom sticker libraries, full group feature parity, larger object storage, threads, polls, bookmarks, scheduled messages |
| 10.7.1 additions | Member/role/everyone mention picker, personal mention inbox, text forwarding, clickable HTTP(S) links | Background push setup and live delivery verification, full notification preferences, rich previews, attachment forwarding |
| Communities | Public/private servers, discovery, invitation codes, categories, public/private text/rules/voice channels | Server banners, events, onboarding, forums, ownership transfer |
| Roles | Owner/admin/member permissions, owner-managed custom roles, role-restricted channel access and posting | Role hierarchy, delegated moderation and category overrides |
| Moderation | Platform and server bans, kicks, reports, audit records | Timeouts, automod, raid prevention, independent security review |
| Voice/video | WebRTC beta, mute/deafen, camera, optional TURN credentials | Verify live relay, screen sharing, DMs/group calls, reliable reconnection |
| Appearance | Four themes, density, font scaling, responsive panels | Accessibility audit, synced settings |
| PWA | Manifest, push service worker, automatic version check with safe reload | OS-specific installation tests, native packages |
| Bots/apps | Not implemented | Secure API, tokens, gateway, app directory |

## Next steps

1. Verify the 10.7 and 10.7.1 migrations and test notifications and authorization using two real accounts.
2. Verify TURN configuration and real calls across separate networks before adding screen sharing.
3. Implement blocking, group DMs and notification preferences.
4. Extend custom-role permissions, hierarchy and advanced server management.
5. Add an application API and bot hosting, followed by production security review.

## 10.8
- Persistent session storage, automatic idle/offline from server heartbeats, foreground mention toast, optional Web Push queue and worker, automatic version detection.
- Live database execution, browser restart authentication, closed-app push delivery, and deployed auto-reload remain unverified.

## 10.9
- Owners configure role-restricted channels and selected posting roles. Staff always retain channel access. General stays open. Existing channels retain their access by default.
- Database read, send, voice, mention and push checks share the new access rules. Live multi-account and database policy tests remain required.

## 10.9.1
- Six original animated GIFs and six static stickers, plus user GIF uploads up to 175 KB and 1280 × 1280 dimensions. The media picker uses the existing image attachment flow; no external GIF search or custom sticker catalogue.
- Older/newer/latest history navigation in both text channels and direct messages, 100 messages per page with stable timestamp/ID cursors. Older pages do not mark newer messages read.
- Requires the 10.9.1 GIF constraint migration; no new RLS grants. Live SQL, cross-account media delivery and DM pagination still need verification.
- Next: group DMs, blocking, polls, threads and bookmarks.

## 10.9.2 — Files and voice messages
- Attachments in server channels and one-to-one DMs: supported audio/video formats, PDF, text/CSV, ZIP and Office documents. File-only messages and captions, existing replies, draft preview/removal, lazy fetch, browser audio/video player and download action. The original image/GIF/sticker flow is retained.
- Record a voice note with microphone permission, elapsed timer, stop, cancel, preview and explicit send. UI limits recording to 60 seconds; the database enforces the byte limit, not recording duration. Browser codec support varies.
- File payloads use a private PostgreSQL table and an atomic send RPC; history contains metadata only. Existing posting/read rules and account bans apply. No public file URLs. Explicit reports retain the selected attachment; only the CEO can fetch report evidence, with an audit record.
- Limits: 4 MiB per new file, 16 MiB and 40 files per account per rolling day, 100 MiB total new attachment payloads including retained report evidence. Images retain their previous limits. No antivirus scanning, transcoding or upload resume; documents are download-only.
- New browser tests passed using simulated Supabase responses and synthetic MediaStream audio. Actual PostgreSQL, production downloads, cross-account delivery, report retention and phone microphone access still need live checks.

## 10.9.3 — Group conversations and contact privacy
- Private, invitation-only groups with a separate group list. Invite accepted friends; explicit acceptance or decline; owner rename, remove, cancel invitation, transfer ownership; leave with owner succession or deletion when no active successor exists. Up to 10 members including pending invites, 30 owned groups per account.
- Group text messages, safe links, replies, edit/delete own messages, copy, explicit message reports, history pages and unread counts. Synchronization uses the existing five-second foreground refresh. Accepted members can read earlier history; pending invitees and removed members cannot fetch it. Group reports copy only the selected text into the existing moderation queue.
- Contact blocks stop direct-message access and new friend requests/acceptance in both directions, suppress mention notifications and revoke pending invitations between the pair. Existing one-to-one history is retained; unblocking can restore access. Shared servers and joined group messages remain visible. Settings allow rejecting new friend requests and group invitations; existing profiles and presence are not hidden by blocking.
- Private tables with no direct browser grants; active-account and membership checks in authenticated RPCs. Existing DM and push authorization tightened. No end-to-end encryption.
- Group attachments/voice notes, reactions, pins, typing, search, group calls, group mention push and full group feature parity remain outstanding. Existing one-to-one and server features are unchanged by design. Focused module UI fixture tests passed; actual PostgreSQL, deployed integration and multi-user privacy must still be verified.

## 10.9.4 — UI polish

- Original Nexus monogram, violet dark palette, icon-led controls, compact action menus and quick reactions.
- Message context menus via desktop right-click and touch-hold, retaining the ellipsis.
- Icon-only send, composer media, microphone, deafen, camera and call controls. Important form actions retain accessible text.
- Existing database, permissions and group feature boundaries unchanged. Polls, threads and bookmarks remain planned.

## 10.9.5 — Combined messaging release
- Polls in server channels, direct chats and groups: 2–10 options, single-choice votes, change/remove votes, totals and author closing. Database-backed.
- Text threads linked to parent messages: paginated replies, own edits/deletes, server staff delete, reports, polling while open. Access follows the parent conversation; independent private threads, mentions/push, thread attachments and richer thread management are not included.
- Private bookmarks with access-checked listing, removal and navigation to older history. Saved content disappears when the source is deleted or access is revoked.
- Group attachments and voice-note recording with preview, downloads, existing shared quota, reported-file evidence; group reactions, owner pins, group search, typing, clipboard/drag-drop uploads and text forwarding between all three conversation types. Group-specific mentions, push delivery, and calls remain outstanding.
- Server-owner-managed custom emoji/sticker library. 40 assets per server, 96 KiB encoded per asset, 32 MiB global catalogue. Emoji rendering is server-specific. Stickers use the existing image attachment flow. Deleting an emoji removes its image from older token-rendered messages; existing sent stickers are preserved.
- Scheduled text messages with queue/cancel/status, timezone conversion and permission recheck at delivery. Supabase pg_cron job is attempted at install; if it fails, scheduling is disabled in UI until configured. Every-minute delivery, not exact-to-second. No scheduled attachments, separate reminder notifications or scheduling replies yet.
- Safe basic markdown-style formatting, inline/fenced code, spoilers, multiline compose, URL cards showing host/path. No arbitrary remote URL fetch, Open Graph images/descriptions or full Markdown/syntax highlighting. All user content is rendered as text/DOM, not arbitrary HTML.
- Core prior features remain. New group/reaction/thread updates synchronize using existing refresh polling and not a new WebSocket service. Prior in-app and optional background push mechanisms are retained.
- Live SQL integration, concurrent accounts, cron execution, group real-device recording/downloads, notification delivery and full security testing remain unverified. No additional paid service required by design; existing Supabase limits still apply.

## V10.9.6 — performance repair

- Text history renders before supplemental reactions and messaging extras resolve.
- Unchanged message rows and navigation are retained during polling.
- Independent metadata requests run in parallel; overlapping background history loads coalesce.
- No new database migration, no new features removed. Full production latency and server authorization remain unmeasured.

## 10.9.7 — Communications
- Direct-first WebRTC (direct-only by default), optional authorized TURN relay. Existing Cloudflare credential endpoint is compatible; optional Nexus-owned coturn endpoint/config provided separately. No relay was deployed in this release.
- Server, DM and group drop-in calls, one active session per account, up to six peers per room including the caller. Persistent call dock, microphone/deafen, explicit autoplay recovery, call settings, selected-route and RTT diagnostics, bounded ICE retry, individual volume, peer speaking indicators, hold-V/touch PTT, camera and screen slots, 360/720/1080p and 15/30/60fps targets, fullscreen per video, four generated soundboard effects.
- Camera/microphone/speaker choices are browser dependent; device changes apply on rejoin. Screen capture requires browser support; no screen/system audio yet. Incoming calls do not ring in the background; active count appears when viewing a DM/group. Browser/OS restrictions affect PWA background calls. No native app, SFU, custom soundboard uploads, global hotkeys or certified end-to-end identity verification.
- SQL changes add scoped sessions and recheck active users, server channel access, DM friendship/block state and group membership for every poll/signal. This migration has not been executed on live PostgreSQL. Existing messages and data retained by design.

## V10.9.7.1 — communications and verification repair

- Explicit sender camera/screen states accompany authorized voice polling. Inactive slots no longer render video tiles; active streams show a waiting message before frames arrive.
- Server voice roster displays authorized channel participants without joining. Batched requests update during the existing five-second server refresh and on opening the channel list. Stale disconnected sessions expire after 45 seconds.
- Branded direct confirmation-link template and verification page support explicit email confirmation, while retaining support for the previous token-fragment flow. Supabase authentication dashboard configuration remains required; no private keys are added.
- Auto-updater compares dotted release versions, allowing the next release to follow the patch version.
- Focused browser tests passed with fixtures; real call delivery, live roster policy and email confirmation require testing after installation.

## V10.9.8 — Server appearance and moderation

- Owner-only server icons (192×192) and banners (960×320), resized to JPEG in the browser. Cached separately by artwork revision; shown in server navigation, selected server sidebar and discovery. Global encoded artwork quota: 25 MiB.
- Temporary server timeouts, 1 minute to 4 weeks. Server owners may moderate members and admins; admins may moderate ordinary members. Timeouts preserve server membership and reading, but restrict server message sends/edits and voice sessions. They do not disable all interactions such as reactions, voting or DMs.
- Staff audit log displays existing server-scoped audit entries and new settings/artwork/timeout entries; 50-event cursor pagination. It is not a comprehensive log of every historical action.
- Remaining: granular administrative permissions, ownership transfer, invite expiration/custom codes, automod, onboarding, events, forums. Live multi-account testing remains required.

## V10.9.9 — UI foundation (product direction reset)

The UI and reliability now take priority over adding features. This release adds a shared presentation layer (`nexus-ui.css`, `nexus-ui.js`), keeping the existing application engine and database. Mobile uses a full-width workspace with a combined server/channel drawer and conversation-tool overflow menu. Server channel categories collapse, staff tools are grouped, user settings and server settings have category navigation, and Friends has an Online filter and compact message/accept actions. The existing original logo, four themes, accent preference, density and reduced-motion options are retained; the login uses the same logo. Existing call, messaging, role, report and moderation handlers remain in place. No database migration for this release.

Status: the shell and category navigation have focused mock browser coverage; the broader dialog and component styling is a first pass. Individual messaging, profile, voice/video, discovery, platform moderation, accessibility and notification screens still need end-to-end visual, interaction and real-device review. The UI is not yet signed off as complete. Do not add fake controls or mark legacy screens as fully tested just because they share CSS.

Revised sequence: (1) finish design system and screen-by-screen UI polish; (2) wire and verify all controls, fix bugs and measure performance; (3) safe Discord server-template import with preview and atomic private creation after permissions can be represented accurately; (4) call quality, mobile capture and accessibility; (5) security, privacy and scalability; (6) authorized gaming integrations and automation; (7) public beta gates. Essential communication and customization should remain available without mandatory subscriptions, subject to sustainable resource limits. No ads, tracking scripts, payment screens or gaming API calls are introduced by this update.

## V10.9.9.1 — UI workspace refinement

- Full-screen account and server settings: category overview, persistent desktop detail navigation, mobile back navigation, original permission checks and action handlers retained.
- Profile editor: responsive editing/preview layout, accessible field names, existing avatar and profile settings retained. Custom banners and animated avatars remain future work.
- Message action menus: grouped existing actions, mobile bottom sheets, preserved server/DM/group handlers. No new message functionality.
- CEO workspace: separate server/report views, account-management screen, searchable directory by name/description/ID and current directory counts. Original backend moderation checks remain unchanged.
- Discovery: refreshed heading and introduction; Friends: compact Add friend control.
- No schema or database migration in this release. Voice and call screen redesign, complete discovery filters, dedicated notification center, server folders, and migration importer remain outstanding. Full live regression/security review is still required.

## V10.9.9.2 — navigation and communication UI refinement
- Server organizer: per-account, per-browser folders, collapse state, order controls, removal without leaving servers, and aggregated unread counts. Official community remains separate. Drag-and-drop ordering and cross-device preferences are not included.
- Discovery: public-only search, joined/not-joined filters, name sorting, result count and empty state. Existing join action and backend unchanged. No category metadata invented.
- Notifications: all/unread mention filters, compact notification cards and existing read/open actions. Existing push service is unchanged; this is not a new general-purpose notification backend.
- Stream layout: grid/spotlight controls and individual stream selection retained through the existing call UI rebuilds; inactive stream filtering and fullscreen retained. No change to media negotiation or capture.
- No SQL changes. Discord import, full UI accessibility and real-device regression remain outstanding.

## V11.0 — Discord template importer
- Implemented source: official read-only template lookup through a separate authenticated Edge Function; review, select, rename and create a new private Nexus server.
- Imports compatible text/voice channels, populated categories, server name/description and cosmetic custom role names/colors. Staff-only channel access is enforced in the commit RPC using the existing owner-checked channel editor. No imported permissions or role assignments. Fresh default rooms remain open to server members.
- Not imported: members/messages, unsupported channel types, age restrictions, empty categories, topics, role hierarchy/bitmasks, other server settings, bots, webhooks. No migration bot in this release.
- Requires SQL migration and deployment of nexus-discord-import. Free-tier target, subject to usage limits. Live permissions, Discord lookup and database transaction still need testing; current source tests use mock backend responses.

## V11.1 — profile appearance
- Implemented: account-backed custom banner (JPEG after resizing), animated GIF avatar on opened profile cards, four gradient presets plus default, three avatar frames, three nameplates and three profile effects, free preset catalogue with live preview, reset and save.
- Assets fetched only on opening a profile or the appearance editor. Compact chat avatars remain static. Existing profile fields, badges, importer, messaging and calls remain unchanged.
- Storage: 120,000 encoded bytes per banner and 100,000 per animated avatar, shared 25 MiB encoded image budget. Existing account access checks, blocked-contact restrictions and private storage. No third-party asset fetches or subscriptions.
- Outstanding: live SQL execution and multi-account visibility tests; full regression and accessibility audit; Discord import live test; additional cosmetics, custom theme builder, captions, background calling, security/account tools and public beta preparations.

## V12.0 — combined development candidate (not public beta)

- Account tools: password change through existing authenticated Supabase Auth session, revoke other sessions, reset email request, separate recovery screen. Recovery email template and redirect URL configuration are required. Existing password/security policy is still determined by Supabase; MFA, per-device session inventory and self-service account deletion/export remain outstanding.
- Team recruitment: members create time-limited, server-scoped game/team posts, search by title or game and RSVP to capacity-limited teams. Creators and server staff close posts. Game names are self-reported; no external gaming accounts or official statistics are connected. No participant directory or game launch integration yet. Expired records are pruned on creation; caps protect storage and posting frequency.
- Basic built-in moderation: owner-configured literal case-insensitive phrase filter on new and edited server-channel messages; disabled by default; applies to staff too. Audit record for configuration changes. This is not a comprehensive automod system: no attachment scanning, raids/spam intelligence, group/DM/thread filters or advanced automation.
- Existing calling, messaging, migration, profiles, permission and UI code preserved. This update does not add native mobile screen capture, system audio, live captions, SFU, E2EE, external gaming APIs or third-party bots.
- No paid infrastructure added by design. This is a test candidate for the current V11.1 installation, not a clean install or final V12 release. Do not promote it to public beta before live database, authentication, media, migration, privacy and accessibility checks.


## V12.0.4 — Account and update reliability
- Existing V12.0.3 per-address reset cooldowns preserved; registration no longer shows the password reset control.
- Password recovery supports existing implicit and token-hash links, clear failure feedback, password visibility toggle, and optional global session-refresh revocation after confirmed password change (selected by default).
- Signed-in account security accepts current password and email reauthentication nonce when required by Supabase; code requests have a local 60-second cooldown. This is not MFA, and backend enforcement depends on Auth settings.
- Update notice now permits manual updating with an entered email and no password; automatic updating waits while editing credentials. The email alone is restored once from session storage. Passwords are never saved by the updater.
- Existing SMTP settings, database schema, importer, messaging and calling modules unchanged.
- Live password reset completion, global session revocation, secure-password-change policy configuration, updater deployment, full regression and public-beta security testing remain outstanding.

## V12.0.5 — Release history
- Public bundled changelog with 46 version entries from V3 to V12.0.5. Early archived builds without detailed records are explicitly labelled incomplete. No claim that all historical builds were deployed.
- Automatic release-notes dialog after initial authentication/restore, once per installed version per browser storage. Deferred while unsafe to update, during a call or draft, credential editing, an existing dialog, or a newer update pending. Manual history accessible from Settings → Application or login screen.
- Search by version or text, installed-version label, accessible native dialog, responsive scrolling. No database or SMTP change. Future releases must prepend accurate notes in changelog.js and bump the version in app.js, index.html and version.json together. Missing future notes get an explicit fallback, not invented notes.
- Focused Chromium fixture checks at 360, 390, 768 and 1440 px passed; live deployment and full application regression remain unverified.


## V12.1 — Community tools
- Implemented source: expiring limited-use invite links, staff revoke, legacy invite compatibility; server events and RSVP; member/staff support ticket conversations; limited personal account snapshot; release history entry.
- UI workflows tested in isolated Chromium with simulated RPCs at 360, 390, 768 and 1440px. SQL and live authorization remain untested.
- Pending: full MFA/passkeys enforcement, complete export/deletion, ownership transfer, event/ticket notifications and archival, general bots/XP, gaming APIs, captions, native applications, public beta audit.

## V12.2 — Community management
- Added two-party ownership offers (24 hours), owner cancellation, recipient decline/accept, audit entries, and atomic membership/owner_id changes. Former owner becomes member; individually assigned custom roles remain.
- Added owner-configurable welcome message, automatically offered on explicit public/invitation join when safe, and accessible from server navigation.
- Added owner-enabled, member-opt-in XP (10 per eligible message of at least 10 characters, 60-second cooldown), levels and top 50 leaderboard. Opt-out removes score; membership removal deletes XP. No private/restricted channels, DMs, edits, historical messages or background scheduled messages (without sender auth). Not robust anti-cheat.
- Expanded limited account snapshot with own ticket messages, event RSVPs and XP; still not a full account export.
- MFA enforcement, passkeys, irreversible account deletion, automated bot messages, advanced anti-abuse, native apps and production audit remain pending. No third-party bot or SMTP changes.

## V12.3 — Welcome and CEO collection
- Branded responsive public welcome page, feature cards, watermark and consistent app icons.
- Pre-login and settings PWA installation controls with browser-specific fallback instructions.
- Username and CEO label separated in identity, profile, server chat and DM authors; CEO dashboard and profile appearance shortcuts.
- Nine exclusive CEO cosmetic presets (two banner gradients, three frames, two nameplates and two effects); migration restricts their storage to the existing platform-owner UUID.
- Existing account/report/server moderation controls retained, not expanded to unrestricted private data access.
- Release history entry added. MFA, passkeys, account deletion, native apps and full permission audit remain pending.

## 12.4 — Ultra HD communications
- Separate camera and screen resolutions through 2160p, independent frame rates through 60 FPS, screen motion/detail preference, and configurable aggregate outgoing video bitrate target. Browser congestion control remains responsible for adaptation.
- Measured capture and received dimensions, RTP video bitrate/FPS/codec/limitation diagnostics where available. No new database migration, subscription, SFU, native mobile screen capture or screen audio. Existing six-person mesh remains. Live multi-device 4K validation is outstanding.

## V13.0 candidate
Restored security integration using security-center.js already present in repository; retained 4K, optional 120 FPS screen target, local notes, appearance preset copy/import. Requires V12.4 security migration and live tests. Not a complete V13 feature set.

## 14.1 — Discord imports and stream quality

- Versioned assets deliver the revised template importer to upgrading clients. Preview errors distinguish a missing Edge Function, a missing template, and a reply with the wrong format. Selections are submitted through the existing private-server import RPC.
- Screen sharing applies the motion/detail setting to the outgoing encoder where supported. Connection details label camera and screen streams when the browser reports their media IDs, and show receiving video jitter and interval packet loss.
- The current Pages release, public example template and production function preflight were checked. A signed-in production preview, private-server creation, permission checks and cross-network call quality still need live verification.

## 14.2 — Audio controls and device privacy
Added an optional per-peer audio bitrate ceiling (automatic by default), measured audio RTP statistics, and explicit per-account controls to clear local notes/reminders/bookmark folder metadata without deleting synced content. No SQL or paid infrastructure changes. Browser/real call and regression testing outstanding. This release does not include the remaining roadmap features.

## 14.3 — Custom themes and codec preferences
Added optional six-colour palette with 4.5:1 text and secondary text contrast validation against main, panel and card backgrounds; shares through existing appearance presets. Fixed branded colours remain. Added selectable video codec preference for new calls, preserves alternative codecs and browser fallback. Added ten-minute snooze for delivered local reminders. No SQL changes or paid services; no claim of verified AV1 encoding or live delivery.

## V15.0 — Full Experience development candidate (draft)
Audio ceiling through 510 kbps per peer, Opus preference with fallback; actual bitrate/stereo/quality not demonstrated. Common original-media picker with local search, favourites and recent selections; optional KLIPY search/link sharing and consent-based external previews gated on configuration. Provider function, quota migration and activation instructions included; not deployed. No paid infrastructure added. Native clients, system audio, encryption, passkeys, larger files/messages, full bots and community automation, gaming integrations and production audit remain outstanding. Do not advertise full parity or measured superior audio.

## 15.1 combined candidate
Optional browser-provided screen audio mixed into existing microphone sender; explicit per-share confirmation, separate stop and cleanup; mute/deafen/PTT silence both. No independent stream volume, native mobile capture or guaranteed system-wide audio. Explicit local conversation text drafts (50 per account, 2,000 chars each), restore confirmation and privacy clearing. Mobile group Enter no longer sends. KLIPY UI disabled pending provider setup. No new SQL, subscriptions or provider calls required. Remaining: encryption/passkeys, larger uploads/messages, bots, forum/stage channels, gaming integrations, native apps, security review and real tests.

Screen audio uses the existing single outgoing audio sender; after first mixing it stays on the mixer until leaving the call, so direct mic capture characteristics may differ. Rejoin for unmixed microphone mode. No paid media service.

## Combined 15.2 candidate
New private server restoration from configuration inventory uses existing nx_import_begin/commit; roles cosmetic, imported channels staff-only, unsupported/archived/reserved items skipped; not full backup. Sender/date/file filters on server and DM search (existing RLS). Opt-in local auto-drafts, clear on account switches and channel navigation; no attachment/reply/mention token restore. Foreground mention quiet preference; system push unaffected. Call presets retain 510 kbps ceiling and automatic fallback; outgoing screen-audio gain control. KLIPY remains disabled. No new migrations or paid services. Not complete Discord parity: E2EE, passkeys, full bots/API, forums/stages, native clients, larger files/message limits, gaming integrations and extensive live tests remain.

Long-message candidate: 10,000-character database upgrade source and capability-gated UI for channels, DMs, groups, threads, schedules and captions. Existing limits stay at 2,000 until the SQL upgrade is applied and detected at sign-in. File-byte quotas unchanged. SQL derived from inspected live catalog with digest guards and transaction; not applied or executed. No live longer-message test yet.

## Combined UI and profile candidate
Searchable settings across existing account/server pages; native checkbox switches for settings (confirmations remain checkboxes), category cards and mobile navigation. Profile gradients and existing frames/effects gain CSS animations, including CEO styles; existing GIF avatar upload remains account-backed and compact lists remain static. Device-only profile motion preference and OS reduced motion honored, profile appearance save status. No custom animated banner upload, no additional database cosmetic IDs or paid service. Broader call, messaging and server-management workflows retained, not a complete Discord UI recreation. 10,000-character database migration remains separate and unapplied.

Profile save now retains the editor and reports saved/unsaved state, with discard confirmation on settings navigation and close/Escape. Existing friend/member, message composer, reply preview and call surfaces receive visual styling only.

## Visual release history
Every existing release version retained and rewritten in everyday language. Major releases feature original bundled SVG illustrations. Automatic popup focuses on current changes and recent profile/settings highlights; full history remains searchable. No external image service, new SQL or paid infrastructure. Historical notes are not a guarantee that every feature is available today. Online GIF search remains unavailable and longer messages await activation.


## V19.1.2 candidate verification note
See NEXUS-AUDIT-19.1.2.md for the distinction between reproduced defects, patched changes, verified fixture checks, and unverified production features. Existing historical entries are not evidence of end-to-end verification.

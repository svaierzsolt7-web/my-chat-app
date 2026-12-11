# Nexus 10.9 checks

- `node --check app.js`, `workspace.js`, `sw.js`: pass.
- Chromium 1440x900, 390x844, 360x740: pass using mock Supabase responses.
- Regression checks: persistent session configuration, idle calculation, update deferral during draft/call, message links, mentions, inbox, forwarding and DM mention restrictions.
- New UI checks: owner creates a private text channel in one RPC, role selector sends the assigned role ID, restricted posting disables the member composer, a removed channel is no longer listed and the member returns to general. The fixture simulates the database response; it does NOT enforce real security policies.
- SQL: reviewed dependencies and function signatures against 10.5–10.8, size and paired delimiters. PostgreSQL execution was not available. No live security or authorization test has been performed.

## Live acceptance checks (before using sensitive content)

Use a disposable server and two distinct accounts, with harmless test data.
1. Run the complete 10.9 SQL migration; confirm the final result. Upload the website files together.
2. As server owner, create a custom role, then a private text channel limited to that role. Ensure a normal member without it cannot see the channel or its messages, search it, receive its mentions or forward into it.
3. Assign that role. Verify the member sees the channel and its history. Enable restricted posting without granting a posting role. Verify they can read but cannot post or edit. Grant the posting role and verify sending succeeds.
4. Remove the access role while the other account is in the channel. Verify the channel disappears and new reads, sends, pins, typing, mentions and forwarding fail. Previously seen/copied messages cannot be recalled.
5. Repeat for a private voice room. Confirm an unauthorized member cannot join or continue polling the room. Real cross-network media still depends on TURN setup.
6. Test an administrator: can view and moderate private channels but cannot edit privacy settings or assign roles. Test normal member against the channel-save RPC and direct REST requests; both unauthorized changes must fail.
7. Verify private-channel mentions do not reach users without access; with configured push service verify queued alerts are suppressed after access removal (already delivered alerts cannot be recalled).
8. Check existing public channels, general, DMs, badges, role management, login persistence and version update.

No live test results are claimed. Keep a database backup and do not use restricted channels for sensitive information until these checks pass.

## 10.9.1 validation
- node --check app.js and workspace.js: passed.
- Chromium simulated database regression suite: passed at 1440 × 900, 390 × 844 and 360 × 740.
- New checks: GIF picker selection and simulated channel sending, sticker selection, exact GIF byte round-trip, invalid GIF rejection, 105 older-message fixtures with keyset pagination and return to latest, no read marker on older page. Existing private-channel and mention/forward tests also passed.
- Not tested: live Supabase migration, real delivery to other users, DM-specific media/history integration, service worker reload in production, voice/video connections, push delivery. No production database access.

## 10.9.2 validation
- `node --check app.js`, `workspace.js`, `sw.js`: PASS.
- Chromium at 1440 × 900, 390 × 844 and 360 × 740: focused tests passed using the inlined deployment source and simulated Supabase. Normal browser navigation was blocked by the execution environment.
- Tested: file input, text file attachment to server channel, exact bytes after decoding a simulated RPC response, lazy fetching, simulated download anchor click and filename, HTML and oversized file rejection, failed-upload draft preservation, real MediaRecorder encoding from a synthetic Web Audio MediaStream, audio player metadata loading, voice note in a DM, cancellation stops the stream track, WebM video upload/player metadata loading and ordinary text send using the original insert path. No page errors or document-wide horizontal overflow at the tested viewports.
- Not tested: physical microphone permission, actual filesystem download (browser blocked automated download), real cross-account synchronization, SQL execution, database authorization, report evidence retention and production deployment. Drag/drop and clipboard file listeners were implemented but not exercised in the browser checks. No full regression suite for all older features was rerun.

### Live acceptance checks (use a disposable server and harmless files)
1. Run the 10.9.2 SQL migration first. The final result must say `Nexus 10.9.2 file migration installed`. If an error occurs, do not upload the new frontend; the migration is transactional.
2. With two signed-in accounts, send a TXT/PDF, MP3 or M4A, short MP4/WebM and a short voice note in a channel, and repeat in a DM. Check captions, replies, player controls, download bytes, removing a draft and editing captions. Confirm a third account cannot fetch DM attachments.
3. Create a private channel, give one account access, send a harmless attachment, then remove the role. Verify a fresh fetch fails for that account and the channel disappears. Restrict posting, check that the unprivileged member cannot upload. Confirm banned accounts cannot fetch or send files.
4. Report a harmless attached file from the other account, then delete the message. Check the CEO dashboard can still open the explicitly reported attachment, while ordinary members cannot fetch it. Resolved reports retain the evidence; deleting the report in the database releases orphaned evidence.
5. Verify an oversized file and an HTML upload are rejected; confirm image/GIF/sticker sending, history, reactions, mentions, pins, persistent login and update behavior still work. Test drag/drop and clipboard upload on supported desktop browsers.
6. Check voice recording on your actual Android and your friend's Mac. Check permission refusal, cancellation, elapsed timer and playback. Audio/video formats supported by browsers differ; download if playback is unsupported.

## 10.9.3 validation
- `node --check app.js`, `groups.js`, `workspace.js`: PASS.
- Focused Chromium group-module UI harness with simulated RPCs and existing CSS at 1440×900, 390×844 and 360×740: PASS for creation, sending, safe link/text rendering, reply, edit, deletion, rename, block/unblock, disabling friend requests and invitation acceptance. The fixture did not execute SQL, initialize the full Supabase application, or verify deployed layout/permissions.
- Source comparison: baseline app.js SHA matches the V10.9.2 GitHub blob. Existing message and media functions retained; app integration adds group navigation/refresh, privacy controls, version restore and update draft guard. Not a full regression run.
- Migration: reviewed against earlier schema and functions; no local PostgreSQL engine available. SQL execution, RLS, concurrency, service-role push queue changes, actual multi-account synchronization, group membership operations beyond the fixture and authorization are UNVERIFIED.

### Live acceptance checklist (before trusting private information)
1. Run matching migration after V10.9.2; require final success result. Upload all website files in one commit.
2. Use three test accounts A, B and C. A creates a group, invites B; B should not receive history before accepting. C must be unable to fetch group history or members by ID. B accepts; messages and replies should appear on both accounts within the next refresh.
3. Try edit/delete as the wrong sender and rename/invite/remove/transfer as a non-owner. Server must reject them. Owner removes B; B must lose access and see the group disappear. Reinvite and transfer ownership; verify only new owner controls invitations. Test leaving and ownership succession using a disposable group.
4. A blocks B; ensure old one-to-one messages disappear on both accounts and cannot be fetched or sent via RPC, including attachments. Check that friend requests and invitations fail, pending invitations are removed and new mention notifications from the blocked pair are suppressed. Unblock; verify old DM history is restored. Test privacy toggles and group-report evidence using test accounts.
5. Test existing channel privacy, ordinary DMs, file sending, badges, notifications, sessions and updates. Do not use sensitive messages until these tests pass.

## 10.9.4 — UI polish validation

- Node syntax validation: app.js, groups.js, workspace.js.
- Chromium with actual application scripts and simulated authentication/database: 1440×900, 390×844, 360×740 all passed.
- Checked compact message menus, quick reaction RPC toggle, reply/cancel, copy, right-click, synthetic touch-hold, media and attachment menu access, DM/group menu and edit-dialog transition, icon mute/deafen using synthetic audio track, no horizontal overflow.
- Live deployment, physical touchscreen behavior, actual microphone and multi-account calls/database operations not tested. No database migration needed. Not every legacy control or screen has been exhaustively tested.

## 10.9.5 validation (combined messaging)
- JavaScript syntax: `node --check` for app.js, groups.js, workspace.js, messaging.js — PASS.
- Browser regression: real application source in Chromium at 1440x900, 390x844 and 360x740, simulated Supabase responses. Quick reactions, reply/copy controls, right-click/long-press, media/attachment dialogs, DM/group menus and voice-control UI: PASS.
- Focused browser checks at the same three sizes: safe formatting including bold/italic/underline/strike/code, spoiler reveal, URL card, poll creation/vote/unvote, save/list/remove bookmark, thread creation/reply, scheduled message create/cancel, custom emoji insertion/rendering, group file selection and base64 byte reconstruction, group quick reaction, group search, typing display and group forwarding: PASS. No JavaScript page errors or horizontal document overflow in these checks.
- SQL text inspection, matching `$$` delimiters, transaction boundary and file-size checks: PASS. This is not SQL execution. PostgreSQL server/connected Supabase database unavailable in this test environment.
- Not live-verified: SQL compile/execute, actual RLS/RPC authorization, multi-account synchronization, scheduling worker execution, attachment report retention, real recording/playback/downloads in groups, group clipboard/drag-drop, old-message bookmark navigation, custom asset upload/delete, full browser/OS compatibility, actual deployment auto-update and closed-app push. The scheduler can be unavailable if pg_cron isn't permitted; the UI explicitly reports this. Full production regression and independent security review are still outstanding.

### Live test checklist
1. Run both SQL migrations in order. Check the final result row from each. Stop and capture any error; don't upload website files until both succeed.
2. Confirm normal messages, DMs and groups still send with two accounts. Test a poll from a member and verify another member's votes and author closure. Try to vote on a private channel from a nonmember; it must fail.
3. Save/open/delete a bookmark; check that it is not visible to another account. Remove a user's role or group membership and verify that bookmarks, thread replies, polls, group search and attachments stop returning restricted content.
4. Create a thread, send, edit/delete and report a reply. Ensure only authorized conversation participants can read replies; test member vs staff deletion.
5. Send a group file, GIF and recorded voice message; verify playback/download on another device, quota rejection, membership removal and report evidence access by CEO only. Test group reactions, pins, search, typing and forwarding. Check that blocked users cannot forward to a blocked DM.
6. As server owner upload a small custom emoji and sticker, try the same as an ordinary member (must fail), send and inspect in a second account. Test deletion.
7. Open Scheduled messages. If the scheduler is enabled, queue a short text for two minutes in the future, close Nexus, and check delivery from another account. Cancel a second message. Remove posting rights before another queued message is due and check that the message is not delivered. If cron is disabled, do not claim scheduled delivery works; use the dashboard Cron extension setup.
8. Test existing persistent login, current conversation restoration, voice, server roles and notifications as before.

## V10.9.6 — performance repair

Local Chromium with fixture database responses: existing V10.9.5 UI and messaging suites passed at 1440x900, 390x844 and 360x740. Focused 390px DM test with 100 messages, an artificial 80ms history request and 350ms extras requests: first visible message approximately 601ms before, 188ms after in one paired run. This is a controlled test, not live network timing. Unchanged row identity, duplicate background-load coalescing, reaction and bookmark updates, typing, rapid switching, removal of deleted messages checked. Live Supabase, physical devices and actual network speed remain untested.

## 10.9.7 — Communication validation
- Source base: V10.9.6 GitHub blob IDs verified against the local release.
- `node --check app.js` / `workspace.js`: passed. Existing messaging and UI fixture regression tests at 1440×900, 390×844, 360×740 passed before the final voice-only refinements. No live database used.
- Two Chromium pages used real RTCPeerConnection instances and a fixture signalling queue. SDP offer/answer and three media transceivers negotiated in server, DM and group scopes. The sandbox generated zero ICE candidates; local ICE/RTP connection could not complete. **No remote audio/video delivery or audible speech was verified.**
- Synthetic 1280×720 camera and 1920×1080 screen tracks were captured simultaneously and attached to distinct negotiated RTP senders. Actual screen permission prompts, encoded/decoded resolution and 60fps delivery not verified.
- Synthetic track deafen/mute, keyboard PTT, participant volume state, soundboard audio mixing (sender track replacement and mute gating), call persistence across navigation and teardown passed. No live media delivery verified.
- SQL: reviewed; no PostgreSQL instance available. Self-hosted coturn endpoint/config: reviewed, not deployed or network-tested. Real multi-account privacy, role revocation and network tests are essential.

### Live installation test
1. Back up the database, run the 10.9.7 SQL, then upload all website ZIP files together. Existing icons, verification page and service worker stay unchanged.
2. In Chrome on two devices, sign in with different accounts. Join the same server voice channel. Grant mic permission. Verify each person hears the other. Check the actual Connected status. If direct fails, enable/configure the optional relay or use the existing TURN function if accepted; do not enter secrets in frontend code.
3. Check camera and screen on a supported desktop browser. Select 720p/30 then 1080p/30 or 60. Verify receiver dimensions/quality; actual throughput adapts to the network. Camera and screen can coexist, but limit streams on a weak connection.
4. Check mute, deafen, speaking indicator, volume, PTT, navigation, disconnect, soundboard. Confirm capture stops when leaving or signing out.
5. Repeat on a DM and group, including block, group removal, server removal and banned account tests. Verify an unauthorized account cannot join, list or signal a restricted room. Test a connection from another Wi-Fi network. Record any errors before relying on calls.

## V10.9.7.1 targeted checks

JavaScript syntax checked with Node. Focused Chromium test (390x844) executed the actual roster, video-tile and version comparison functions with fixture data. Passed: roster names in sidebar and room preview; inaccessible channel filtering in the client; one batched request; ignoring response from a previously selected server; rendering only announced camera/screen slots (including camera-only, screen-only, and no video); semantic patch version ordering. The verification page was exercised with simulated API results for confirmed, expired, and network failure cases; no request before explicit confirmation. A synthetic canvas stream was used for the video tile test, not a remote WebRTC feed. Full application regression, live PostgreSQL migration, RLS/access tests, remote media, and live email confirmation were not run.

Live checklist: (1) run 10.9.7.1 SQL; (2) upload website files; (3) set Supabase Site URL and exact redirect URL; (4) replace Confirm signup template if using direct token-hash flow; (5) create new account, open new email and confirm, verify login; (6) with two updated accounts, view channels before joining, join/leave and check roster, switch camera/screen on and off individually, check restricted voice channel is not shown to unauthorized member. Test two different networks separately.

## V10.9.8 — Focused checks

- PASS: Node syntax checks (app.js, workspace.js, groups.js, messaging.js).
- PASS: Chromium, 1440×900, 390×844, 360×740. Real application source was inlined; the test injected fixture account/server state and mocked RPC responses. Checked cached server icon rendering, artwork preview, PNG-to-JPEG conversion, save/remove, timeout selection and removal, audit rendering, timed-out posting/voice control state, ordinary-member UI gating and horizontal overflow. This does not verify live API access or authorization.
- SQL: reviewed prerequisite, RLS/private table grants, existing channel/voice helpers and transaction boundaries. No PostgreSQL server available; no live execution.
- Full messaging, call and session regression suite was not rerun. Existing group, messaging and verification modules remain unchanged.

Live test checklist: run the SQL in a new query and confirm final 5/5 result. Upload all seven website files. On a disposable test server, use owner, admin and member accounts. Upload icon/banner and verify artwork from both accounts, then remove it. Verify ordinary members cannot change artwork or read staff audit. Timeout a regular member for 1 minute, confirm reading works, sending/editing and voice join are denied even after refresh and that existing call ends; confirm automatic expiry and manual removal. Admin must not be able to timeout owner or fellow admin. Check scheduled sends during timeout, check private channel rules, and verify audit events appear only in the intended server. Do not share sensitive content until live access checks pass.

## V10.9.9 — Shared UI foundation

- Source provenance: checked the V10.9.8 Git blob hashes of all 10 locally available source and documentation files against the current main branch. All matched. Reviewed the relevant V10.5, V10.9 and V10.9.8 role/channel/artwork migration contracts; live Supabase schema and data were not accessible. No SQL changes.
- PASS: Node syntax checks of app.js, workspace.js, nexus-ui.js, groups.js and messaging.js.
- PASS: focused Chromium fixtures at 1440×900, 768×1024, 390×844 and 360×740. Verified full-width mobile conversation, mobile drawer open/close and inert closed controls, channel-category collapse and persistence across a sidebar redraw, server-tools expansion, categorized owner settings, opening the existing overview/channel selection, back navigation, appearance theme change, online friend filtering and compact message button visibility. No JS page errors or document-level horizontal overflow in these cases.
- PASS: repeated 10.9.8 focused artwork/timeout/audit regression suite at 1440×900, 390×844 and 360×740. Verified cached icon rendering, preview/upload/remove/save, timeout set/remove, audit view, restricted posting/voice button and non-owner UI gate.
- All browser tests use the real application scripts inlined into a controlled page, simulated Supabase responses and fixture conversations. No live deployment, multi-account authorization, real voice/video, push delivery, physical touch, full keyboard/screen reader audit, full regression suite or cross-browser performance benchmark in this release. Native media and database functionality have not been reimplemented.
- Installation: upload all eight website files together at repository root; retain app.css, groups.js, messaging.js, verify.html, sw.js, manifest and both PNG icons. No SQL. Build 100910 / version 10.9.9. Test opening a server and DM; on mobile the first header button opens the combined server/channel drawer, and the ellipsis opens conversation tools. Test user and server settings, profiles, reply/reaction/attachment controls and group navigation; test calls on real devices and run a multi-account permissions regression before a public release. If a regression appears, revert the release commit and keep the database unchanged.

## V10.9.9.1 — focused UI verification

Source files were matched by Git blob SHA to the V10.9.9 main branch before modification. JavaScript syntax checks passed. Focused Chromium tests with the real HTML/CSS/JS inlined and a simulated Supabase API passed at 1440×900, 768×1024, 390×844 and 360×740. Verified: full-screen settings dimensions, theme selection and persistence state, category/back navigation, live profile name preview, server channel permission navigation, grouped server and group message actions, original edit form opening, CEO directory filtering and count refresh, switching report/server views, account management screen and non-CEO view restriction. No browser JavaScript page errors in these paths. These tests do not verify live saving, real authorization, calls, deployment, automatic updating or all other features. No SQL changes.

## V10.9.9.2 — focused UI verification
- Matched the local V10.9.9.1 app.js, nexus-ui.js, nexus-ui.css, index.html and version.json Git blob hashes against main. Unmodified app.css, workspace.js, groups.js and messaging.js also match main.
- PASS: Node syntax checks for app.js and nexus-ui.js.
- PASS: Chromium fixture tests at 1440×900, 768×1024, 390×844 and 360×740. Folder creation, assignment, ordering, account isolation, redraw retention and aggregated unread count changes; public discovery filters and search; notification unread filter and mark-read RPC request; two simulated stream tiles, grid/spotlight switching and selection retained through a redraw. Previous settings/profile/channel/menu and CEO interface tests rerun successfully. No JavaScript page errors on these paths.
- Test environment uses inlined real scripts and mocked API responses. No live notifications, real audio/video, deployed update, physical touchscreen, complete security/accessibility review or full performance benchmark verified. Folder order and grouping are local, not synchronized. No SQL migration.
- Installation: upload the seven files in the update ZIP to the existing repository root, keeping all other files. Build 100912, version 10.9.9.2. Open mobile navigation to find Organize servers next to Create. Verify discovery, notification read/open and stream layout on actual devices.

## V11.0 tests
- Node syntax checks: app.js, discord-import.js and Edge Function JavaScript source passed (the Edge Function is a .ts file containing standard JavaScript syntax, tested as .mjs).
- Node unit tests using injected fetch: template link/code parsing, spoofed hosts, ordinary invites, invalid protocols, duplicate/reserved names, unsupported and age-restricted channels, stripping topics and permission bitmasks, origin/token rejection, authorization gate, upstream 404, oversized response, GET-only official endpoint and no Nexus authorization forwarding.
- Chromium tests at 1440x900, 768x1024, 390x844 and 360x740 using mock Supabase: create-server entry, permission confirmation, lookup error, preview, channel/role deselection, editable name, final confirmation, failed commit recovery, exact submitted payload and opening imported server. All passed.
- Previous UI regression suite passed on all four widths: server folders/order/unreads, discovery, notifications, spotlight/grid, settings, profile previews, channel settings, server and group menus, and CEO interface.
- SQL reviewed against V5, V8.5, V10.3, V10.5, V10.9 and V10.9.8 contracts. No live PostgreSQL runtime available. Atomicity, RLS, cross-account isolation, actual Discord lookup, gateway auth and production deployment require real tests.

## V11.1 — focused appearance tests
- Verified V11.0 uploaded release file hashes against repository source; reconstructed unchanged browser dependencies from release ZIPs matching Git blob hashes.
- PASS: Node syntax checks. Actual HTML/CSS/JS loaded into Chromium with simulated Supabase RPCs at 1440×900, 768×1024, 390×844 and 360×740. Profile appearance navigation, choice selection, PNG-to-JPEG banner upload, two-frame GIF upload, invalid GIF handling, failed save retains draft, successful save/reopen, reduced motion fallback, reset/save and no horizontal overflow in the editor. No page errors in focused tests.
- NOT TESTED: live PostgreSQL execution, real account permissions/blocked contacts, database persistence, media delivery, actual Discord import, GitHub deployment or complete application regression.
- Install V11.1 SQL first; upload the eight website files at the existing repository root. No Edge Function changes. If the UI fails, revert the website commit; the additive database table can remain. Test with two separate authorized accounts and a blocked account before public beta.

## V12 candidate — focused tests

- PASS: Node.js syntax validation for JavaScript modules (including separate recovery page script).
- PASS: Chromium at 1440×900, 768×1024, 390×844, 360×740 using simulated database/auth responses: team creation, filtering, join and leave, moderation settings save, short-password rejection, password update action, revoke-other-sessions action, responsive team layout.
- PASS: Isolated Chromium recovery logic with mocked location/history/fetch: valid token, expired token, missing token, password mismatch, failed update, fragment access token, explicit confirmation and URL cleanup. Real page navigation in this environment was blocked by browser policy; real recovery email links and deployed behavior were not tested.
- PASS: Earlier profile customization regression at all four sizes using simulated data (upload, preview, save, reset, validation and reduced motion).
- NOT TESTED: PostgreSQL migration execution, RLS/RPC authorization, actual phrase trigger behavior, concurrent team joins, membership revocation, real password/reset email delivery, real session revocation, calls, import, broad live performance and full security regression. The migration is source-reviewed only, not PostgreSQL-validated.


## V12.0.4 focused checks
- Compared V12.0.3 app.js, index.html, release-tools.js and version.json Git blob hashes to live main before editing.
- Node syntax checks passed for all website JS files.
- Isolated Chromium test page (390 and 1440 px): 14 scenario passes, covering token-hash and implicit recovery, password visibility, expired link, network failure, rejected password, optional global logout, and partial logout failure. Actual HTML and script used; location/history and Auth fetch were mocked because sandbox blocked normal navigation.
- Node VM tests passed for update gating (autofilled email, focused field, manual update, unsent password, registration, verification screen, active call, pending reset), transient email restoration state, account nonce request and cooldown, password payload, clearing sensitive fields, other-session revocation, stale account guard.
- No live requests sent to Supabase or email service. No full-app browser regression, production deployment or backend authorization test performed for this patch.

## V12.0.5 — Release history
- JavaScript syntax checks passed for all changed scripts.
- Isolated Chromium DOM tests using actual release-notes module, styles and updater safety guard passed at 360×740, 390×844, 768×1024 and 1440×900. Checked 46 entries, installed-version ordering, search and no-results state, scroll/viewport bounds, automatic opening and persistence, deferral during call/draft/credential editing, update protection while open, manual reopening, Escape, nested settings dialog preservation and missing-future-release fallback. Storage and application state simulated; no live Supabase or deployment testing.
- Existing recovery modules not modified. No new migration.


## V12.1 focused checks
- All local JavaScript files passed `node --check`. Local HTML script and stylesheet references exist. Unchanged app.css, media, messaging, recovery, SMTP-related client and service worker files matched V12.0.5 GitHub Git blob hashes.
- Isolated Chromium test (actual new community module and app dialog/field/action helpers; mocked RPC, auth, clipboard/download context and URL) passed at 360x740, 390x844, 768x1024 and 1440x900: invitation parsing, foreign URL rejection, create/revoke/join, event create/RSVP/withdraw/cancel, member UI restriction, ticket creation/reply/closure, own-account snapshot generation.
- Existing release-history focused tests repeated at all four sizes: 47 entries, search, safe deferral, once-per-version, settings overlay and future version fallback.
- SQL reviewed structurally; no PostgreSQL engine or live Supabase access available. Database execution, cross-account permission and concurrency tests, actual clipboard/download and full app regression require live verification.

## V12.2 focused tests
- JavaScript syntax checks using Node: pass for every website JS file.
- Chromium focused UI tests (mocked RPC/auth/database, actual modal/helpers and CSS): pass at 360x740, 390x844, 768x1024 and 1440x900. Tested required ownership acknowledgement, offer creation/cancellation/acceptance, settings save, automatic welcome suppression during draft, leaderboard opt-in, refresh and opt-out, expanded snapshot JSON.
- SQL reviewed against V5, V10.3, V10.5, V10.9, V10.9.8, V12 and V12.1 source migrations; no PostgreSQL service available in this environment. Not executed on live Supabase. RLS/authorization, concurrent acceptance, former owner privileges, private-channel exclusion, award cooldown, opt-out race and previous feature regression require real multi-account tests. Existing platform and server creation code was not rewritten; ownership-count concurrency across different creation/transfer paths is not fully guaranteed.
- SMTP and password recovery code unchanged. No claim of beta readiness.

## V12.3 focused checks
- All JS files passed node --check.
- Actual HTML/CSS and JS loaded in isolated Chromium with mocked Supabase auth at 360×740, 390×844, 768×1024 and 1440×900: welcome/login layout, installation fallback dialog, username/CEO label switching, exclusive cosmetic filtering, profile frame rendering passed with no page errors.
- Normal browser navigation was blocked by the test environment; PWA installation, live SQL execution, database authorization, full login/recovery and chat regression are not tested.

## V12.4 validation
- All website JavaScript files passed Node syntax checks.
- Focused Node tests passed for existing settings migration/defaults, independent camera/screen capture targets, 4K60 constraints, peer/stream bitrate allocation, FPS scaling and measured RTP stats calculations. Test script included in SETUP.
- No live browser capture, hardware encoder, production database, cross-network or multi-user streaming test was performed. No claim of actual 4K60 or performance superiority until measured.

## V13 candidate checks
Node syntax checks of packaged JS and media target/budget tests passed. Existing repository security-center.js not included or executed; live MFA, database, captions, browser UI, notes, presets and actual media delivery untested.

## 14.1 — Importer and streaming

- `node media-tests.cjs` runs from the repository checkout. It checks existing capture targets and shared bitrate limits, received jitter, packet loss over a sampling interval, reset counters, and encoder fallback when the browser rejects a screen-sharing preference.
- `python -B -m unittest discover -s tests -v` uses Python Playwright and Chromium. It loads the release page and scripts and drives the desktop and mobile Create server dialogs. Supabase responses are fixtures. Coverage includes the cache version, template-link validation, authentication and missing-function errors, invalid previews, channel selection, required confirmation, retry with the same attempt and payload, and a session ending during refresh.
- Two Chromium peer connections exchanged a generated 320×180 video over a temporary local TURN/TCP relay. The browser applied the detail preference and returned sending and receiving screen statistics, including bitrate, jitter and packet loss. The test uses direct local peers by default. When direct UDP is restricted, it accepts a loopback-only test relay via `NEXUS_TEST_TURN_PORT` (test credentials `fixture` / `fixture`).
- Before release, the Pages site served the 14.0 importer pointing at rapid-responder. Discord returned the example template, and rapid-responder accepted the Pages origin on its CORS preflight. Authenticated production preview, database commit and permission enforcement remain unverified. The loopback test does not measure physical capture, gaming load, 4K performance or calls across independent networks.

## 14.2 — Audio controls and device privacy
Eight isolated assertions executed against the exact audio limit/encoding helper definitions: valid and invalid values, default, cap, repeat, reset and empty encodings. Added corresponding repository media tests and a measured audio stats fixture. Full repository Node/Chromium tests have not been executed here; run before merging. No live Supabase or physical-call tests.

## 14.3 focused validation
Twelve isolated assertions ran against exact helper definitions for codec normalization, preference ordering, unsupported/automatic fallback, preserving source and alternative codecs, palette normalization, rejecting CSS injection/arrays/low contrast and contrast calculation. Expanded repository tests below; full Node and browser suites and live calls not executed here. Theme applies only to existing CSS-variable-aware components.

## V15 candidate checks
18 isolated helper assertions passed during preparation: high audio ceiling normalization, URL validation, media history/search and provider-response normalization. Added repository fixtures. No real call, full browser or database execution, provider key, or live Edge Function deployment. Keep draft until tests and outstanding review complete.

## 15.1 candidate validation
13 isolated helper assertions passed for account/conversation draft key validation, bounded drafts, replace/delete and mute/deafen/PTT gates plus shared-audio cleanup idempotence. Changed JS parsed via Function. Browser/audio mixer lifecycle, cross-device playback, full repository test suite and production database not executed. No actual audio superiority or native screen audio claimed. Keep as draft for review.

Additional 8 asynchronous mixer fixture assertions executed against the exact mixer function: concurrent callers share one mixer, mute before replace, all senders replaced, failed replacement rolls back the microphone and releases resources. These use mock audio nodes and senders, not actual browser capture.

## Combined 15.2 validation
18 isolated assertions executed for restore-plan filtering, role validation, reserved names, bounds, privacy flags, gain clamp, preset selection, date filtering. Changed JS syntax parsed. Supabase catalog inspection confirmed existing import RPCs with active-account checks, limits, private creation and staff-only imported channels; no production writes during this change. Full repository suites and live browser/restore/call tests not executed here.

Long-message preflight: six live message length constraints found (five current tables plus one unused legacy table); four current RPC definitions contain explicit message limits. Candidate SQL changes five current constraints and exactly four RPC definitions, guards the original definitions, preserves grants, and leaves legacy table and attachment byte quotas unchanged. Syntax parsed for modified JS; SQL not executed. Browser falls back to 2,000 without capability RPC.

## Combined UI candidate validation
8 isolated helper assertions passed for case-insensitive multiword settings search and profile-motion preference/OS precedence. Modified JavaScript parsed; browser regression cases added, not executed here. Real device layout, keyboard controls, CSS motion rendering, profile save RPC, and full browser suite remain unverified.

Follow-up inspection replaced the generic action wrapper for profile saving so its disabled state follows dirty/busy state, and added discard confirmation on settings navigation and close/Escape. Added polish for existing friend rows, composer, reply preview and call tiles. No browser execution performed.

Visual changelog: 9 isolated data/search checks passed, JavaScript parsed and original artwork references checked. Added browser regression covering highlights/history navigation and version search; browser and real mobile layout not executed here.

## 19.0.1 stability cycle

- Baseline: 19.0.0 at Git commit `08a46a3`. GitHub Pages reported build 190000 before this patch.
- Reviewed the static Pages entry point, version updater, service worker and manifest, plus the 19.0.0 Creator, Developer Studio, dictation, streaming settings and Supabase migration wiring. Older feature tracker entries describe their original release and are historical.
- Chromium fixtures verified pending dictation cancellation, manual transcript insertion, catalogue retry, and management controls for incompatible templates. The mobile importer test now follows Discovery, and the realtime fixture checks that reopening a DM leaves one active subscription.
- Node syntax checks and the checked-in Node fixture scripts passed. Chromium's local media test could not establish ICE with the environment's managed non-proxied UDP restriction. The repository's TCP TURN fixture requires a local relay.
- Live account sessions, cross-account messaging and access control, microphone language packs, physical-device capture and cross-network calls remain unverified. The browser tests use fixture account and API responses. Production Supabase policy tests require an authorized staging project or designated test accounts. This patch requires no new SQL migration.
- The bot builder remains simulation-only. Paid sales and payouts, hosted bot execution, native installers, broader Discord transfer and Guardian investigation tooling remain outside this patch.

## 19.0.2 profile effects

- Baseline: deployed 19.0.1, GitHub merge commit `14788d6`. The full-profile playback marker was set before the image loaded, cosmetic repaints removed active effects, and the two Cycles effects were behind profile content. Playback now starts after a successful image load, uses a fresh decoder per replay, and releases it on completion, cancellation or fallback. The same full-card layer is used for every effect.
- Decoded all seven APNGs and both animated WebPs. Each APNG has 120 frames. The Snow Bloom Frost and Solar Crown WebPs have 94 and 96 frames respectively. Four decoded samples per file differed. Both WebP effects can use the existing APNG when WebP loading fails.
- Desktop Chromium and Pixel 7 Chromium emulation rendered visibly different frames for all 12 selectable effects. Browser fixtures covered the Store, editor, personal profile, other members' profiles, reload, repeated replay, failed media, changing previews and reduced motion. The 28 applicable browser regressions and checked-in Node suites passed. The unrelated WebRTC loopback was excluded because this Cloud browser restricts direct UDP.
- Live Supabase verified all 10 public effect IDs through the authenticated save RPC and readback as both author and accepted friend. Two synthetic identities and their rows were created inside a rolled-back transaction. Verified zero fixture identities remained. The live constraint reserves the two CEO IDs for the platform owner. Their playback was verified in Chromium, and live saves as the platform owner were not exercised.
- Android coverage used browser emulation. A physical Android Chrome device and a real-account logout/sign-in flow were unavailable. This release needs no database migration, and ships the existing artwork and media.

## 19.0.4 voice relay repair

- Deployed baseline 19.0.3 had a STUN-only default and no deployed `nexus-turn` endpoint, so ICE restarts could repeat the same unreachable path. The polling order could also roll back before handling an answer already returned in that poll. The repaired client applies waiting SDP first, buffers candidates by negotiation round and ICE username fragment, and can restart with TURN-only transport when direct media fails. Automatic TURN is the default; a new explicit opt-out remains available.
- The local Chromium fixture used two independent browser contexts, real WebRTC and a loopback-only coturn server over TCP. It deliberately withheld direct candidates, observed a new relay negotiation, verified relay candidates on both ends, and checked received audio packets and decoded audio energy in both directions. Synthetic camera and screen tracks decoded concurrently, and a distinct tone from the screen-audio mixer was detected at the receiver. The existing rendered-screen RTP loopback also passed.
- Node fixtures covered ICE generation ordering and Cloudflare credential exchange with stubbed provider responses. The live Supabase gate accepted a recent owned session, rejected another user's session and expired sessions, enforced the hourly quota, and denied anonymous execution. Test identities and rows were rolled back. The deployed function returned 204 on preflight, 401 without login, and 503 with the provider disabled.
- The local media fixture does not establish Cloudflare production connectivity. Managed relay activation awaits Cloudflare TURN secrets and account billing confirmation. The Android Chrome 5G to macOS Safari call on separate networks still requires the authorized participants in `voice-lounge`.


## 2026-12-11 — V19.1.1 stability audit baseline

Audit branch functional commit 00fedc3ce7140f36e4cee6ab67d476010e0f670f: [successful GitHub Actions run](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48736062728).
- 33 root JavaScript syntax checks, 10 Node regression scripts: PASS.
- 29 of 30 distinct Chromium fixture cases: PASS, 1 conditional TURN skip. The skipped TURN case passed in its separate local relay run (all 30 distinct cases passed).
- Local RTP, relay recovery, bidirectional synthetic audio, camera/screen video and mixed screen audio passed. External networks/providers are not verified by this test.
- Read-only database metadata and selected negative authorization probes completed; no production DDL or user-data modifications.
- See NEXUS-AUDIT-19.1.1.md for the complete scope, limitations and final release gate. Candidate metadata changes are checked by the subsequent CI run.

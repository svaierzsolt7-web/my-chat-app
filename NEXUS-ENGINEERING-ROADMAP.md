# Nexus — whole-platform master development checklist (V19.1.5)

Updated 13 December 2026 against main `435ef6f`. This is the current forward-looking checklist for the **entire app**, not only Nexus AI. The original release history is preserved in [FEATURE-TRACKER.md](FEATURE-TRACKER.md); AI-specific detailed criteria remain in [NEXUS-AI-ROADMAP.md](NEXUS-AI-ROADMAP.md).

## How to read the checklist
- [x] means implementation is present in the reviewed source or a specifically stated test/configuration has passed. It does **not** mean every live-user scenario is tested.
- [ ] means missing, limited, blocked or awaiting verification. Read the attached qualification; do not silently promote fixture evidence into a production claim.
- 54 implementation/evidence items checked; 35 remaining implementation/acceptance items across 14 workstreams. These are grouped work packages, not a percentage of product completion.
- Current main version: 19.1.5. PR #15 merged at `435ef6f`; [Pages build](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49115385508) reported success. Signed-in acceptance and direct delivery verification remain open. No new hosting spend or production data changes authorised by this document.

## A. Accounts, identity and security
- [x] Registration, email verification, resend and recovery pages; persistent session and logout; password visibility and rate-limit feedback. Source and fixture coverage; real SMTP delivery and recovery still need live acceptance.
- [x] Password change, TOTP/authenticator UI, session revocation and account deletion workflow. Existing roadmap and security module; no complete real-account lifecycle sign-off.
- [x] Avatar, bio, presence, account identity and CEO badge presentation. Release history and profile fixtures.
- [ ] Verify real sign-up, email confirmation, recovery, MFA enforcement, revoked sessions, deletion and retained records using disposable accounts.
- [ ] Passkeys, named device/session inventory, complete data export and account recovery/deletion acceptance.

## B. Friends, groups and direct messages
- [x] Friend requests, accept/decline/remove, blocks, friend-request/group-invite preferences and one-to-one DMs.
- [x] Invitation-only groups, member management, ownership transfer, group text/media, replies, search, pins and reactions. Historical tracker documents group features; current regression tests cover group history.
- [x] Shared profile identity, compact DM header and scoped conversation subscriptions.
- [ ] Two-account verification of blocking, privacy, group membership changes, invitations, history access and group feature parity.
- [ ] Message requests and richer group notification/call UX.

## C. Messaging, attachments and search
- [x] Server/DM/group text history, pagination, edits/deletion, replies, formatting, reactions, pins, typing and unread indicators.
- [x] Polls, text threads, saved messages, forwarding, mention picker and unified unread inbox.
- [x] Images, GIFs, stickers, custom server emoji, supported file attachments, voice notes, preview and download.
- [x] Search, local drafts, jump to latest, optional classic message grouping and current-page image gallery. Regression fixtures for drafts, history, grouping and subscription lifecycle.
- [x] Scheduled text-message implementation with permission recheck. Actual production scheduler delivery not established by this inspection.
- [ ] Live concurrent delivery, edit/delete, search, attachment/report evidence, quota and scheduled-message tests.
- [ ] Confirm production limits; last audit found 2,000 characters and 4 MiB, with guarded 10,000-character / 8 MiB upgrades not yet verified as applied.
- [ ] Storage-backed larger files, upload resume, broader media gallery, safe rich link previews, translation, emoji autocomplete and richer thread tools.

## D. Servers, channels, discovery and migration
- [x] Public/private server creation, discovery, join by code/invite, categories, text/rules/voice channels and owner-managed server branding.
- [x] Server folders, drag/drop organisation, collapsible channel categories, member search, joined/unjoined discovery filters and invite links.
- [x] Owner/admin/member settings, server ownership transfer flow, expiring/member single-use invitations and server deletion workflows.
- [x] Discord template preview, selection, creation of a private Nexus server, migration review and handover checklist. Compatible structure only; not a complete server copy.
- [x] Welcome message, events/RSVP, opt-in XP/leaderboard, team posts and support ticket workflows.
- [ ] Live create/join/leave/delete/transfer and channel lifecycle, invitation revocation, server discovery and import transaction tests.
- [ ] Role hierarchy and permission mapping for migrations, full safe backup/restore and cloning; no automatic import of members/messages/attachments/bots/custom emoji or original permissions.
- [ ] Rules screening, forum/announcement/stage channels, richer community analytics and event delivery.

## E. Roles, permissions and platform administration
- [x] Owner/admin/member and custom roles, role-restricted channels/posting, channel access preview and staff audit UI.
- [x] CEO dashboard, global moderation mode, distinct audited Force Join, server/member actions and CEO identity decoration. Source history: global mode does not join servers or automatically clear bans/timeouts.
- [x] Support agent role with limited ticket authority and CEO-only platform enforcement/appeals.
- [ ] Granular delegated permission matrix, role hierarchy, category overrides and consistent permission checks across message, file, search, voice and notification paths.
- [ ] Disposable multi-account owner/admin/member/CEO/agent tests, including non-member and revoked-role denial; review server evidence retention and deletion guards.

## F. Safety, moderation and support
- [x] Reporting, server/platform bans, kicks, timeouts, phrase filter, slow mode, join pause, account-age and mention limits.
- [x] Moderation notices, case review/revocation, appeals, private official inbox and linked support follow-ups.
- [x] Guardian reporting categories and report filters with collapsed selected evidence. No automated illegal-content detection or unrestricted access to private conversations.
- [x] Community Ideas, bug reports, voting, owner decisions and public roadmap status.
- [ ] Verify real reporting, moderation decisions, appeals, support escalation, evidence retention, notification privacy and staff boundaries.
- [ ] More advanced anti-raid/spam controls, granular verification, safe report handling and independent security review.

## G. Voice, video and streaming
- [x] Server, DM and group WebRTC calls, voice roster, mute/deafen, camera, screen share, PTT and per-peer audio controls.
- [x] Capture resolution/FPS targets, bitrate settings, codec preferences, grid/spotlight, fullscreen and RTP diagnostics.
- [x] Optional browser-provided screen audio mixing, independent camera/screen targets, call presets and reconnect logic.
- [x] Automatic TURN fallback implementation and isolated loopback TURN validation. Local synthetic bidirectional audio and camera/screen tests passed; no production relay claim.
- [x] Device permission test UI, error/retry feedback and accessibility controls.
- [ ] Enable/verify production TURN provider configuration and real calls across separate networks; Android/iOS/macOS/Windows hardware, capture, microphones and screen/system audio.
- [ ] Reliable incoming ringing/background calls, voice activity/sensitivity, separate stream volume and multi-device session behavior.
- [ ] Measure sustained quality/latency/bitrate/FPS, battery/CPU and reconnection; larger rooms/SFU feasibility, native screen sharing and captions. No guaranteed 4K/120 FPS or superior quality claim.

## H. Profiles, cosmetics and the store
- [x] Profile editor with identity/images/styles/preview, save/discard and free cosmetics catalogue.
- [x] Custom banners, animated avatar uploads, gradients, nameplates, frames, badges, cinematic effects and CEO collection.
- [x] Animated profile effects with replay, loading fallback, decoder cleanup, visibility-based motion and reduced-motion preferences. Fixture/emulation evidence; historical synthetic live database test of public effect IDs.
- [x] Three built-in animated avatar/banner collections with 12 assets and still avatar fallback; PR #15 merged into main. CI passed on the PR. Pages publication and authenticated profile save/reload remain separate.
- [x] Compact shared avatar decorations and nameplates across supported identity surfaces. The older DM-specific animated-avatar patch was not reinstated.
- [ ] Live mobile/desktop profile save, another-user visibility, motion fallback, appearance consistency and device resource tests.
- [ ] Per-server profiles, connected accounts, opt-in activity display and any additional DM animation behavior not covered by shared cosmetics.

## I. Interface, accessibility and settings
- [x] Responsive original Nexus interface, server/channel navigation, mobile drawer, settings category navigation/search and server settings.
- [x] Themes, custom palette, classic appearance, compact/default/spacious density, device-theme matching and profile motion preferences.
- [x] Easy reading font, font size/spacing, reading width, contrast/focus/underlines, read-aloud and device-supported dictation.
- [x] Skippable onboarding, keyboard reference, configurable PTT/settings shortcut and low-resource mode.
- [x] Mobile category content selection, dynamic form labels, safe stale-action handling and version label fixes. Three-engine acceptance fixtures passed.
- [x] Concise searchable release history with relevant visuals, grouped dates and local video rendering controls. Actual video publication/playback and physical-device review remain open.
- [ ] Complete control-by-control accessibility and responsive review on real devices; dynamic UI inventory, keyboard/screen reader testing, production latency.
- [ ] Sync settings across devices; localisation, richer keybinds/startup controls, resizable desktop panels and custom mobile navigation.

## J. Notifications and updates
- [x] Foreground mentions, unread inbox, optional Web Push framework and notification click routing.
- [x] Private official support/safety messages, login/dialog deferral, pending inbox/invitation preservation and safe update lifecycle.
- [x] Release metadata and update timer fixes; preserve drafts/calls and display current version.
- [ ] Production Web Push permission and delivery on closed apps, per-server/channel overrides, revocation and full notification centre.
- [ ] Physical-device PWA update/install, service worker cache behavior and notification lifecycle validation; account verification/recovery email tests.

## K. Gaming, media, creator and developer
- [x] Original GIF/sticker picker, media history/favourites and manual game/team recruitment/tournament foundations.
- [x] Developer Studio visual rules, source editor, local drafts, sample-event/batch simulation, owner review and free creator template catalogue.
- [x] Creator fee estimator and safe appearance-preset submission/review. No checkout, payout or hosted execution.
- [ ] External GIF search (KLIPY) provider activation and safety/cost tests; custom media library enhancements.
- [ ] Opt-in Steam/Xbox/PlayStation or licensed game-stat integrations, activity detection and real gaming feature acceptance.
- [ ] Secure app installation, scoped bot APIs/webhooks, isolated hosted runtime and quotas; live creator publishing/permissions and any separately authorised payments.

## L. Personal tools and Nexus AI
- [x] Personal notes, reminders, task board and Finance beta interfaces. Source/roadmap; Finance is manual GBP budgeting with local encrypted vault, no bank feeds or live price API.
- [x] Owner-only Nexus AI conversation UI, free model routing, saved chats, semantic memory, public web research, reference lookup and citations.
- [x] AI engineering proposal tools, project memory, repository read/metadata and capability inventory; backend v26 persistent owner-scoped tasks. Separate AI checklist records exact acceptance gaps and limits.
- [ ] Validate personal-tool privacy, vault recovery/concurrency, local reminder behavior and data export; do not expose personal data to server staff.
- [ ] Complete AI signed-in acceptance, cross-file knowledge, isolated development, authorised connectors, document/image/voice capability and reminders. See detailed AI roadmap.

## M. Hosting, database, privacy and distribution
- [x] Static GitHub Pages/PWA, Supabase backend, service worker, manifest and browser installation centre.
- [x] Source migrations, scoped RPCs and historical RLS review with selected negative permission checks.
- [x] Free/limited routes and existing provider feature gates retained; no new spend authorised by this checklist.
- [ ] Complete reproducible schema baseline and ordered migrations (including owner task migration), clean isolated restore, backup/rollback drills and production/source reconciliation.
- [ ] Review all privileged RPCs, owner separation, RLS policies, indexes, password protection and advisor findings; test against authorised synthetic data, not real private records.
- [ ] Monitoring, error/latency reporting, resource/scale tests, retention/export, attachment infrastructure and E2EE feasibility.
- [ ] Native Android/iOS/Windows/macOS/Linux packaging, distribution, background behavior and physical-device release checks.

## N. Quality gates and release readiness
- [x] Static/Node regression checks and Chromium fixture suite; local TURN test path.
- [x] Chromium, Firefox and WebKit acceptance workflow with responsive viewport coverage; CI dependency/permission fixture fixes.
- [x] PR #15 branch reconciliation and all four CI checks passed; merged into main.
- [ ] Verify current Pages publication and exact delivered version/assets, then signed-in smoke test on desktop and mobile.
- [ ] Real multi-account messaging/role/moderation, auth/SMTP, physical device calls, profile save, integrations, notifications and migration restore acceptance.
- [ ] Full cross-engine functional suite, dynamic control coverage, production performance/security assessment and public-beta sign-off.

## Priority order for the next development work
1. Verify the merged release and fix reproducible live bugs. Test account recovery, privacy/permissions and actual cross-network calls before expanding scope.
2. Complete isolated schema restore, migration reconciliation, security review and multi-account test matrix.
3. Finish core messaging, server/channel management, notifications and profiles/appearance acceptance; close accessibility and mobile performance gaps.
4. Extend remaining communication and community features, then authorised integrations, creator/runtime infrastructure and native packaging according to approved cost limits.
5. Maintain the AI checklist in parallel; record real results, update release notes accurately and never mark a feature complete merely because its UI exists.

## Evidence index
- [Current historical releases](changelog.js), [browser fixtures](tests/test_browser.py), [cross-browser acceptance](tests/acceptance_matrix.py), [test history](TEST-RESULTS.md).
- [19.1.1 audit](NEXUS-AUDIT-19.1.1.md), [19.1.2 deeper audit](NEXUS-AUDIT-19.1.2.md), [19.1.3 settings audit](NEXUS-AUDIT-19.1.3.md), [Finance scope](NEXUS-FINANCE.md), [TURN setup](TURN-SETUP.md).
- [PR #15 cross-browser pass](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49114912235), [stability pass](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49114912275), [merged PR](https://github.com/svaierzsolt7-web/my-chat-app/pull/15). These workflows use fixture accounts and local test services.
- [AI capability status](NEXUS-AI-CAPABILITIES.md), [AI task scope](NEXUS-AI-TASKS.md).

## Previous engineering roadmap (retained for historical context)

# Nexus consolidated engineering roadmap — V19.0.9
This replaces the old feature tracker as the forward-looking planning index, not as a claim of completed work. Existing tracker records historical releases; test status must be verified independently. No increase in hosting spend without approval.

| Workstream | Existing foundation | Remaining work |
|---|---|---|
| Accounts | Email verification and recovery, authenticator, deletion workflow, sign-out | Passkeys, named device/session inventory, revocation checks, complete export |
| Profiles | Banners, frames, effects, badges, server nicknames | Per-server profiles, connected accounts, opt-in game/activity sharing |
| Settings | Search, mobile directory, themes, classic palette, density, accessibility | Synced settings, translation/localisation, full configurable keybinds, startup controls |
| Messaging | Text, replies, reactions, search, pins, threads, polls, saved messages, scheduling, attachments | Grouping improvements, message requests, emoji autocomplete, link previews with SSRF-safe server fetch, storage-backed larger files, translation, richer thread tools |
| Media | Current-page image gallery | Full paginated media/file gallery, video thumbnails, attachment filters |
| Navigation | Folders, drag/drop, category collapse, server discovery | Resizable desktop panels, mobile custom navigation, menu consistency, unread improvements |
| Permissions | Owner/admin/member, custom roles, role-restricted channels, CEO mode | Hierarchy, granular delegated permissions, category overrides; review and test RLS |
| Communities | Invite links, templates, onboarding basics, events, XP, tickets | Rules screening, forum/announcement/stage types, analytics, safe cloning/backups |
| Safety | Reports, timeouts, bans, audit, phrase filter and join controls | Anti-raid signals, granular verification, review/appeals and security testing |
| Calls | Mesh WebRTC, TURN option, camera/screen, noise and echo controls, per-peer audio | Real cross-network tests, ringing, background behavior, sensitivity and stream volume, reconnection, larger-room architecture |
| Notifications | Mention inbox, foreground controls, optional push | Per-server/channel overrides, delivery enforcement, notification center and tests |
| Gaming | Team posts, tournaments, manual titles | Steam/Xbox/PlayStation consent-based integrations, licensed stats API, opt-in detection |
| Developer | Local rule builder and catalogue/review | Secure app installation, scoped API tokens, webhooks, isolated runtime and quotas |
| Personal tools | Finance, notes, task board, reminders, community feedback | Usability and privacy validation; don't expose private personal data to server staff |
| Infrastructure | Static Pages/PWA, Supabase, WebRTC | Native app distribution, backups/recovery drills, monitoring, scaling, battery/memory profiling, E2EE feasibility |
| Quality | Historical fixture tests and static checks | Signed-in mobile/desktop testing, two-account permission tests, call tests, production deployment checks |

## V19.0.9 scope
Source changes: classic chat consecutive-message grouping, group spacing, current-page uploaded-image gallery, configurable PTT key and settings shortcut toggle. No migrations or paid services. Larger workstreams remain open, not active background jobs. Prioritize live bug fixes, authorization checks and real call testing before publishing claims of feature parity. Use disposable servers/accounts, never modify real user content during tests. Research links and licensing guidance: NEXUS-DESIGN-RESEARCH.md.

## Consolidated release V19.1.0
Implemented unified unread inbox, member search, channel permission preview, low-resource visual preference, invitation scope guard and reply grouping fixes. Added tests/release-check.cjs. Freeze feature additions until authenticated regression tests pass. The larger remaining workstreams above are not complete: native apps, external integrations, bots/runtime, E2EE, media infrastructure and comprehensive backend permission work require separate implementation and verification. Security fixes and dependency maintenance remain necessary even after a stable release. No new hosting spend or SQL migration in this release.


## V19.1.2 deeper acceptance candidate
Cross-engine fixture acceptance, responsive layouts, screenshots, source/runtime control inventory, delayed action isolation and update lifecycle checks. The database migration folder is incremental rather than a complete bootstrap. Prioritize a complete isolated schema restore, signed-in multi-account acceptance, real SMTP, device/browser performance and remaining interaction coverage. No production changes or paid services are authorized by the candidate.


## 13 December 2026 — motion cosmetics PR #15 and CI recovery
- [x] Reconciled the old 17.7.0 branch with current main (253 commits behind at inspection). Preserved current 19.1.5 and newer cosmetic systems; ported all 12 missing animated avatar/banner assets and profile editor selection UI. [Merge-resolution commit](https://github.com/svaierzsolt7-web/my-chat-app/commit/9e2db3b4d585b4edebfdbfec13817c2030c49c73).
- [x] Corrected the WebKit media permission fixture and missing Node test dependencies in the stability workflow without disabling assertions. [CI correction](https://github.com/svaierzsolt7-web/my-chat-app/commit/1748b027398691e7bcf7ff15594a1be2c2b9f1a1).
- [x] Latest [cross-browser acceptance](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49114912235) passed Chromium, Firefox and WebKit; [stability audit](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49114912275) passed. These are fixture checks, not production account acceptance.
- [x] [PR #15](https://github.com/svaierzsolt7-web/my-chat-app/pull/15) merged into main at 435ef6f on 13 December 2026. The older DM-specific animation implementation was not reinstated.
- [ ] Verify Pages publication and live profile selection, saving and reduced motion.
- [ ] Remaining platform-wide workstreams above remain open; do not infer completion from the passing PR checks. For AI-specific status see [master AI checklist](NEXUS-AI-ROADMAP.md).


## 13 December 2026 — 19.1.6 release delivery candidate
- [x] Identified unchanged app release metadata and stale cache tags for the merged animated profile collections; 19.1.5 could not trigger its own updater for this change. Pages build for the prior merge and checklist reported success, not signed-in verification.
- [ ] Candidate 19.1.6 bumps build and version, refreshes app/cosmetics/UI CSS/release history URLs and adds concise member-facing notes using actual collection artwork. Updated static and cross-browser regression assertions; candidate CI, merge and Pages publication passed (PR #37); physical-device acceptance remains pending. No database, user-data or provider changes.

- [ ] Nexus AI v4.2 history-recall candidate addresses the owner-reported empty response to broad prior-chat questions. Local recap, source separation and opt-out tests passed CI and Pages publication; signed-in acceptance pending. See [AI checklist](NEXUS-AI-ROADMAP.md).


## 13 December 2026 — call status candidate 19.1.7
- [x] Verified merged PR #37 and successful Pages deployment [49132483093](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49132483093); cross-browser and stability workflows passed. AI v4.2 is published, but signed-in owner recall remains unverified.
- [ ] Candidate: use a consistent peer media state, clear call counts on conversation/account change, ignore late counts, retain correct active-call labels across redraws and refresh status after signalling resumes. Fifteen isolated logic checks passed; shipped-source regression added. Full CI, merge and live device acceptance pending. No production TURN configuration, credentials, pricing, media quality guarantees or database changes.


## 13 December 2026 — group messaging candidate 19.1.8
- [x] PR #38 merged at ad6b013. Cross-browser and stability workflows 49133734246 and 49133734219 passed; Pages run 49135129333 reported success. Physical-device and production relay acceptance remain open.
- [ ] Candidate 19.1.8 snapshots group attachment inputs, rechecks conversation/account/dialog and selection after file read, avoids closing unrelated dialogs, and preserves a newer group reply or draft when an earlier send completes. 13 isolated logic checks passed; shipped-source asynchronous regression added. Full CI, deployment and authenticated two-account testing pending. No change to storage limits, server permission checks or production data.

- [x] Initial PR #39 runs: both stability audits and both Chromium/WebKit jobs passed. Both Firefox jobs failed only the release-artwork load assertion (11 tests, one error in each). Current-day artwork belonged to an earlier version and was lazy-loaded below the viewport. Correction sets eager loading for the current release group, keeps historical images lazy, scrolls the image into view and requires successful decoding. 8 isolated checks passed; full corrected CI pending. No test disabled.


## 13 December 2026 — AI recall candidate 19.1.9
- [x] PR #39 merged after corrected cross-browser and stability checks 49135998353 and 49135998334 passed.
- [ ] AI v4.3 topic recall candidate. 13 isolated checks passed; full CI, publication and owner acceptance pending. No additional spend or backend changes.


## 13 December 2026 — AI semantic recall candidate 19.1.10
- [x] v19.1.9 PR #40 merged; both PR workflows passed. Live publication not yet verified.
- [ ] v19.1.10 adds local meaning-based topic matching, prioritises literal matches, and labels related excerpts. CI, publication and signed-in acceptance pending.


## 13 December 2026 — Individual release media candidate 19.1.11
- [ ] All 126 changelog versions (124 existing plus 19.1.10 and 19.1.11) have dedicated version sections, unique illustrated thumbnails and on-demand local WebM video generation from their public notes. Unique historical assets retained; no repeated source images; archive records explicitly identify missing feature notes. Actual historic screen recordings are not available for all versions. Browser support for canvas VP8 encoding/decoding and full CI/live acceptance must be verified. No additional spending or backend changes.


## 13 December 2026 — What’s new redesign candidate 19.1.12
- [ ] Replace the per-version video players with a single overview for the current release batch. Preserve 127 unique illustrated historical thumbnails, keep original artwork behind its own archived version notes (Aurora Fox only 19.1.6), and prevent same-day history from entering the latest highlights. Apply the supplied dark-first design tokens to release history only; no framework migration or broader shell redesign. CI and live publication pending. No additional cost.


## 13 December 2026 — AI request recovery candidate 19.1.13
- [x] PR #42 merged, stability and cross-browser workflows passed (49141154615, 49141154654). Live publication not independently verified.
- [ ] AI v4.5 restores pending ordinary chat retries, protects drafts and avoids duplicate user turns. Keeps a single latest overview video and unique historical images. CI and live acceptance pending; no additional spending.


## 13 December 2026 — AI chat library candidate 19.1.14
- [ ] AI v4.6 adds paginated title search, sorting, title-only rename and draft guards. Keeps existing release media and one overview video. CI and live acceptance pending; no additional paid services.

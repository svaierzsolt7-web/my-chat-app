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
- [ ] [PR #15](https://github.com/svaierzsolt7-web/my-chat-app/pull/15) is open and mergeable at last inspection; not yet merged/published. The old DM-specific animation implementation was not reinstated; existing shared cosmetics remain. Verify live profile selection, saving and reduced motion after an approved merge.
- [ ] Remaining platform-wide workstreams above remain open; do not infer completion from the passing PR checks. For AI-specific status see [master AI checklist](NEXUS-AI-ROADMAP.md).

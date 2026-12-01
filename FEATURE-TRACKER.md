# Nexus feature tracker — V10.0.1

Status definitions: **Browser-tested (mock)** means the UI path was exercised with fixture responses and is not a live integration or security test. **Existing** means implementation was inspected or retained from V9; it is not newly verified against the production database. **Beta** means implemented experimentally, requiring real device/network testing. **Planned** means not implemented. **Infrastructure** means a secure service or other deployment work is needed.

| Area | Status | Detail / remaining work |
|---|---|---|
| Frontend and persistent database | Existing | GitHub Pages + Supabase. V10 splits source into CSS, existing engine, and workspace modules. TypeScript/React migration deferred; no phone build setup. |
| Desktop layout | Browser-tested (mock) | Server rail, left channels/DMs, center workspace, optional contextual member list, bottom-left controls. Folders, drag ordering, global inbox and resizable dividers planned. |
| Mobile/tablet layout | Browser-tested (mock) | 390 and 360 px phone checks; labelled navigation, collapsible channel and member drawers, bottom user bar. Swipe, bottom-sheet, tablet landscape and dedicated full-screen layouts require further work. |
| Themes | Browser-tested (mock) | Dark, Light, Ash, Onyx, custom accent, density, base text size, reduced motion, local storage. Full WCAG audit, custom gradients and cross-device settings sync planned. |
| Account system | Existing | Registration/login/logout, profiles and basic manual status. Recovery, verified email, unique username/display-name split, MFA, passkeys, account switching/deletion, sessions and phone verification planned. |
| Profiles | Existing | Custom avatar, colour, bio, status, badges. Profile banners, effects, decorations, per-server profiles and connected accounts planned. |
| Friends/DMs | Existing; navigation browser-tested (mock) | Accepted friend messages; friend requests and remove. Blocking, ignoring, live presence, group DMs, spam inbox and message requests planned. |
| Messaging | Existing; emoji send and search browser-tested (mock) | Text, edit/delete, image attachments, server realtime and polling fallback. Emoji insertion and database-scoped text search/date filter/result paging added. Reactions, replies, mentions, unread state, typing, bookmarks, scheduling, attachments beyond images, markdown, embeds, pins, threads and polls planned. |
| Servers/discovery | Existing; navigation browser-tested (mock) | Public/private servers, invite codes, creation, settings. Icons/banners, expiration, ownership transfer, deletion, onboarding, events, server guides, hub, leaderboards, whiteboards planned. |
| Channels | Existing | General, text, rules and voice; basic categories, ordering and archive. Announcement/forum/stage/media/threads, slow mode and per-channel overrides planned. |
| Roles | Existing (basic) | Owner/admin/member. Custom role hierarchy, granular server/category/channel permissions, privilege tests planned; must be backend enforced. |
| Moderation | Existing | Reports, user reports, visible platform join, suspend/restore and some audit records. Comprehensive bans/timeouts, automod, audit UI, abuse prevention, raid controls and consent-based family features planned. |
| Voice and video | Beta | WebRTC server voice rooms, camera beta, local mute and deafen controls. Mute/deafen UI and simulated audio tracks browser-tested; real peer connections not verified. Persistent call while navigating, screen sharing, DMs/group calls, device selection, volume, speaking, TURN/SFU, reconnection and reviewed E2EE planned/infrastructure. |
| Bots/apps | Planned / infrastructure | No bot token service, app directory, OAuth, API/event gateway, commands, webhooks, activities or sandbox. Do not expose service keys or run privileged third-party scripts in the browser. |
| Notifications | Planned / infrastructure | Unread counts, mentions, push, inbox, settings and background delivery not implemented. |
| Premium-style features | Existing / planned | Existing avatars and themes free; richer cosmetics, animated assets, uploads and HD video subject to limits. Catalogue, rewards, gifts/wishlists not implemented. No monetization. |
| Settings | Browser-tested (mock) | Settings hub links to existing profile editor, appearance, voice/video permission tests, privacy explanation, installation and diagnostics. Detailed user/server settings planned. |
| Cross-platform PWA | Existing / not live-verified | Manifest and service worker retained. Browser installation and OS-specific behavior require real device testing. Native binaries are not provided. |
| Database security & tests | Incomplete | Existing RLS and RPCs are preserved; live authentication, two-account authorization, data persistence, moderation abuse and media testing remain required. |

## Next development phases

1. Database security/integration test gate and custom roles/permissions, including private channel restrictions and role hierarchy; use compact migrations with diagnostic checks.
2. Messaging and social: reactions, replies, unread/read markers, typing, blocking, history pagination, group DMs, secure object storage.
3. Community tools: server icons/banners, onboarding, invites, bans/timeouts, audit logs, events, channel types and forums.
4. Media: real device testing, screen sharing, device controls and reliable relay/SFU; then DM/group calls.
5. Applications: protected bot API, scopes, tokens, rate limits, OAuth, event gateway and app directory. Continuous execution needs an appropriate host.
6. Notifications, richer profiles, accessibility audit and cross-platform launch/security review.

Keep this tracker updated when a feature is added, tested or fails. Do not mark mock tests as live verification.

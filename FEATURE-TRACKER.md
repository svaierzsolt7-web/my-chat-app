# Nexus development tracker — 10.9.1

Implemented means code is present, not that production integration has been verified. Mock browser tests use fixture data. Install the matching database migrations before deploying the frontend.

| Area | Current implementation | Remaining work |
|---|---|---|
| Accounts | Registration, persistent device login/logout, email confirmation page, resend | Recovery, MFA, passkeys, sessions, account deletion |
| Profiles | Avatars, bios, automatic idle/offline presence, graphical milestone and CEO-awarded badges | Banners, effects, decorations, connected accounts |
| Friends | Requests, accept/decline/remove, one-to-one DMs | Blocking, group DMs, message requests |
| Messaging | Text, images, edits/deletes, replies, search, emoji picker, reactions, pins, typing, unread counters, built-in GIFs and stickers, small GIF uploads, cursor-based history pages | Custom sticker libraries, group DMs, voice notes, file storage, threads, polls, bookmarks, scheduled messages |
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
3. Implement blocking, richer attachments, group DMs and notification preferences.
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
- Next: secure file and voice-note storage, group DMs, blocking, polls, threads and bookmarks.

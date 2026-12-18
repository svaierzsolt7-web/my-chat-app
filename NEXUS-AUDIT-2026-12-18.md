# Nexus — technical audit (18 December 2026)

Audit only. No app code, database or hosting setting was changed. Data comes from the GitHub repository, the live site, and read-only queries on the Supabase project.

## 1. Source code

- Repository: `svaierzsolt7-web/my-chat-app` (GitHub, **public**), default branch `main`.
- `main` HEAD: `3bc3859` (14 Dec 2026), version 19.1.14 (build 190114).
- About 40 branches exist (`release/*`, `audit/*`, `nexus/*`, `codex/*`, `ai/*`). Many look stale. Only `main` was reviewed here.
- Second repository `svaierzsolt7-web/aegis` is a private Java project ("Smart AI"), not Nexus.
- Application: a single-page static web app. No build step and no package manager. Plain JavaScript modules at the repo root (`app.js` ~438 KB, `messaging.js`, `workspace.js`, `groups.js`, `cosmetics.js` and others), one `index.html`, several CSS files, a service worker (`sw.js`) and a web manifest. Data access goes through Supabase JS v2 (CDN) and ~165 `rpc()` calls.
- Backend source: `supabase/functions/*` (Edge Functions) and `sql/`, `development/`, `supabase/migrations/` (SQL). The SQL files are incremental patches, not a complete installable schema.

## 2. Hosting and live site

- Front end: GitHub Pages at **https://svaierzsolt7-web.github.io/my-chat-app/**.
- The live site is reachable (HTTP 200) and its `app.js`, `index.html`, `version.json`, `app.css`, `messaging.js` are byte-identical to `main` at 19.1.14.
- Backend: Supabase project (next section). Edge Functions live at `https://ihtitouawwcobnsmhcso.supabase.co/functions/v1/`.
- CI: two GitHub Actions workflows (`stability-audit.yml`, `acceptance-matrix.yml`) run on pull requests to `main`, on `audit/**` branches and manually. They run Playwright Chromium/Firefox/WebKit fixtures and a local TURN test. They do not deploy; Pages deploys from `main` directly.

## 3. Supabase project

- Project: **Nexus**, ref `ihtitouawwcobnsmhcso`, org `wmoozcwllbrmguumvgrq`, region `eu-west-1`, status `ACTIVE_HEALTHY`, Postgres 17.12.
- Database shape:
  - `public`: 20 tables. Data tables with RLS policies: `profiles`, `nx_servers`, `nx_members`, `nx_channels`, `nx_messages`, `nx_dm_messages`, `nx_friends`, `nx_reports`, `nx_user_reports`, `channels`, `messages`, plus 11 `nx_ai_*` tables.
  - `nexus_private`: 71 tables, all with RLS enabled and **zero direct policies** by design (accessed only through `SECURITY DEFINER` RPCs): audit, bans, timeouts, custom roles, invites, groups (`nx_g*`), files (`nx_file_*`), polls/threads/saved (`nx_m*`), voice sessions/signals, presence, moderation/safety, support tickets, turn limits, etc.
  - Functions: 229 in `public` + `nexus_private`. 179 are `SECURITY DEFINER`. 178 are callable by `authenticated` only. Only `nx_mfa_pre_request` is callable by `anon` (Supabase MFA hook).
  - Table grants to `anon`/`authenticated` on `public`: **none**. All access is via RPC.
  - RLS enabled on all 91 tables in `public` + `nexus_private`. 72 tables have no policies; this is intentional for private tables but every RPC guard is the real boundary.
- Live data volume (small): 6 auth users (6 confirmed), 3 servers (2 public, 1 private), 7 members, 15 channels, 8 channel messages, 1 DM message, 1 friend row, 13 badge catalogue rows, 4 badge awards, 1 cosmetic row, 71 audit rows, 4 import attempts, 3 invites, 2 limited invites, 6 presence devices, 6 safety cases, 2 support tickets, 4 notice emails queued, 1 voice session, 2 voice signals. Total public schema size ~112 KB; `nexus_private` ~224 KB.
- Cron (`cron.job`): 2 jobs — `nx_mschedule_run()` every minute (scheduled messages), and nightly cleanup of `nx_guardian_context`.
- Migrations recorded: 27 entries (per earlier audit). Only 2 files exist under `supabase/migrations/`; a clean rebuild from the repo is **not possible today**.

### Authentication configuration (as observable)

- Supabase Auth with email + password. All 6 existing users have `email_confirmed_at` set. Sign-up uses OTP code + confirmation link; `verify.html`, `recover.html` and `auth-links.js` handle link forwarding and code entry.
- MFA (TOTP) UI and DB gate (`nx_mfa_allowed()`, `nx_mfa_pre_request`) exist. Whether TOTP is enforced in Auth settings could not be read with the available tools — check Dashboard → Authentication → Multi-Factor.
- SMTP template files exist in the repo (`Nexus-confirm-signup-template.txt`, `Nexus-password-recovery-template.txt`). Real delivery could not be tested here.
- Compromised-password protection was disabled at the last audit; re-check in Auth settings.
- Platform owner (CEO) identity is bound in DB (`nx_platform_owner()` / UUID checks), not in client code.

### Storage configuration

- **No Storage buckets exist** (`storage.buckets` is empty).
- Attachments are stored as base64 in Postgres (`nexus_private.nx_file_data`), fetched through `nx_get_file` / `nx_get_report_file` / `nx_group_file_get`. Current limit: 4 MiB per file, 2,000 character messages. Images are resized client-side before upload.

### Edge Functions (probed live)

| Function | Live result (no auth) | Purpose |
|---|---|---|
| `nexus-turn` | 401 "Sign in first" | Issues Cloudflare TURN credentials for voice |
| `rapid-responder` | 401 | Discord template lookup/import helper |
| `nexus-ai-research` | 401 | Owner-only AI research |
| `nexus-klipy` | 401 | Optional GIF search (gated) |
| `nexus-ai` | 410 paused | "Nexus AI is paused until self-hosting is available." |
| `nexus-notice-mail` | 410 retired | Notice email worker disabled |
| `nexus-discord-import` | 404 | Not deployed; the app calls `rapid-responder` instead (correct) |

## 4. Bots and integrations

- **No Nexus bot exists yet.** There is no bot API, token store, gateway, webhook runtime or hosted bot execution.
- `nexus-developer.js` + `nexus-18.0.0-developer.sql` provide a "Developer Studio" that only collects bot submissions and lets the CEO review them (text stored in `nx_developer_submissions`). The UI itself states approval does not run or install a bot.
- Third-party integrations in use: Discord server templates (read-only import via `rapid-responder`), optional Cloudflare Realtime TURN, optional KLIPY GIF search, optional Web Push.
- Secrets check: repo contains only the Supabase URL and publishable key (`sb_publishable_…`), which are designed to be public. No service-role key, SMTP password or provider secret found in the repo. Edge function secrets live in Supabase (not readable here).
- **Risk:** the repository is public. That exposes the full client source, SQL/RPC names and function names. It is not a credential leak, but it enlarges the attack surface for probing privileged RPCs. Consider making the repo private (GitHub Pages on a private repo needs a paid plan) or accept the exposure and audit RPC guards accordingly.

## 5. Features that work (verified live or by source + presence)

| Feature | Status | Evidence |
|---|---|---|
| Registration, email verification page, resend, password recovery | Working (source + live pages 200, 6/6 users confirmed) | `verify.html`, `recover.html`, `auth-links.js` live; `verify.js` handles token-hash and OTP |
| Persistent login / logout | Working (source) | `persistSession: true`, storage adapter in `app.js` |
| Profiles, badges, avatars, cosmetics, CEO decoration | Working (source; data present) | `cosmetics.js`, `nx_badges_*` RPCs, 13 catalogue rows |
| Online/offline/idle presence | Working (source + heartbeats) | `nx_presence_devices` rows, 5 s refresh |
| Friends, DMs, groups | Working (source + data) | `nx_friends`, `nx_dm_messages`, `nx_group_*` RPCs present |
| Notifications / mentions inbox | Partial | In-app inbox works; Web Push framework exists but 0 push devices registered |
| Public/private servers, discovery | Working (source + 2 public servers) | `drawMain` discovery view, search, filters |
| Join by invite link/code | Working (source) | `nxOpenJoinInput` → `nx_join_server` / `nx_limited_invite_join` |
| Join by server ID (ordinary user) | Partial | Server ID join exists in the CEO "Join by server ID" flow. The normal Join dialog only says "Invitation code or link", though `nx_join_server` accepts `p_server` (used by discovery). Not clearly exposed or labelled for ordinary users. |
| Custom roles and channel permissions | Working (source; 14 custom roles) | `nx_custom_role_*`, `nx_channel_save_access` |
| Channel management and drag-and-drop reorder | Working (source) | `nx_reorganize_channels` / `nx_reorder_channels` in migrations, `nexus-organize.js` |
| Server deletion by owner | Working (source) | `nx_delete_own_server` RPC deployed in migrations |
| Server templates / Discord import | Working (source + function live) | `rapid-responder` 401 (deployed), `nx_import_begin/commit` exist; 4 import attempts recorded |
| Real-time messaging | Working | Direct channel message and DM `postgres_changes` subscriptions in `app.js` + 5 s polling fallback |
| Replies, delete own message, report message | Working (source) | Reply preview, edit/delete, `nx_reports` (1 report exists) |
| Voice channels and visible join/leave | Working (source; `nx_voice_sessions`/`nx_voice_signals` rows exist) | `nx_voice_roster`, WebRTC |
| Video calling, screen share, 720p/1080p targets, codec/bitrate settings | Working (source; local CI loopback test exists) | `getUserMedia`/`getDisplayMedia`, call settings; real cross-network quality unverified |
| CEO panel, global bans, moderation join mode, switch member/moderator, CEO immunity, CEO badges, admin join-by-ID, staff editors | Working (source + DB tables) | `nx_ceo_*` RPCs, `nx_ceo_modes`, `nx_ceo_global_mode`, `nx_platform_*` |
| Separate Join and Community buttons, no Quick Switcher | Present | Rail has separate Join and Discover (+ Community hub) |

## 6. Broken, unfinished or unverified

**Confirmed or visible gaps**
1. **No bot platform / secure bot API** — only a submission/review form. This is a core requirement and the largest missing feature.
2. **No native apps** (Windows, macOS, Linux, Android, iOS). Only an installable PWA.
3. **No reproducible database schema** — only 2 migration files in `supabase/migrations`; the rest is scattered across root `*.sql`, `sql/` and `development/`. A fresh environment or full restore cannot be built from the repo.
4. **Repo is public** for a privacy-focused product.
5. **No Storage bucket** — all attachments live in Postgres (4 MiB cap). Fine at current scale; it will not scale for large media.
6. **Web Push not active in practice** — 0 devices registered; closed-app notification delivery unverified.
7. **Email sending** — `nexus-notice-mail` returns 410 (retired). Only Supabase Auth emails (signup, recovery) remain; live delivery untested here.
8. **Join by server ID for normal users** — not labelled or exposed in the Join dialog (CEO-only flow has it).
9. **AI features** are paused/deferred as intended (`nexus-ai` 410, research owner-only).
10. **External GIF search (KLIPY)** is deployed but gated/disabled.
11. **Turn relay** — `nexus-turn` is deployed; whether `NEXUS_TURN_ENABLED` is on and Cloudflare credentials are set could not be verified. Cross-network calls therefore unverified.
12. **Unverified live flows** from the previous audits: multi-account permission matrix, real cross-network voice/video, physical iOS/Android mic/camera/screen share, SMTP delivery, account deletion/recovery, scheduled message cron output, moderation flows with two real accounts.

**Historical bugs — current status**

| Old bug | Status now | Basis |
|---|---|---|
| Supabase SQL errors | Unverified for new installs; live DB is healthy and RPC-driven | 27 migrations applied; no schema replay test done |
| Servers not appearing in discovery | Fixed in source | 2 public servers live; discovery reads public servers through RLS; `is_public` set at creation |
| Join-by-ID missing/broken | Partially fixed | `nx_join_server` supports server UUID; CEO flow exposes it; regular Join dialog does not advertise server ID |
| Image upload failures | Addressed in code | Images resized client-side and sent via file RPC; 4 MiB limit; cannot test upload without an account |
| Voice connection failures | Mitigated, not proven live | Direct WebRTC + TURN fallback + `nexus-turn` deployed; production TURN status unverified |
| Black camera screens | Fixed in source (10.9.7.1) | Video tiles only render for active sender camera state; local camera/screen tests pass in CI |
| Email verification 404 | Fixed | `verify.html` returns 200 live; 6/6 users confirmed; code-first OTP flow present |
| Slow direct messages | Fixed | Direct `postgres_changes` subscription for DMs + 5 s polling fallback |
| Server template import problems | Fixed in source; live function deployed | `rapid-responder` live; `nx_import_begin`/`commit` present; 4 attempts logged |

## 7. Security and performance findings

**Security**
- All 91 app tables have RLS on. No direct table grants to `anon`/`authenticated`; access is exclusively through 229 RPCs, 178 of which are `SECURITY DEFINER` callable by any authenticated user. **Each of those functions is a trust boundary.** Prior audits flagged 124 authenticated-callable definer functions and 72 tables without policies. No full per-function guard review has been done. This is the top security work item.
- `nx_mfa_pre_request` is the only anon-callable definer function (Supabase MFA hook — expected).
- Public repository exposes all RPC names/signatures to attackers.
- Compromised-password protection disabled (re-check in Auth settings).
- 28 foreign keys lack covering indexes; 2 tables lack primary keys; 15 indexes reported unused (tiny tables, low current impact).
- Message and file content are stored unencrypted in Postgres (no E2EE). Attachments are base64 in the DB, which is heavier on storage and memory.
- Service-role key, SMTP credentials and provider secrets were not found in the repository. Verify Edge Function secrets stay in Supabase only.
- No rate-limit/monitoring layer beyond in-DB quotas (slow mode, import limits, KLIPY/turn limits, AI daily usage).
- CEO privileges are gated by `nx_platform_owner()` + MFA + active account checks in SQL (good).

**Performance**
- No real-time for every surface: channel messages and DMs use Realtime; other data relies on a 5 s foreground refresh loop (`nxBackgroundRefresh`). This multiplies RPC load with many users.
- Each message/state refresh issues several parallel RPCs; 165 distinct RPC names in the client.
- Single `app.js` of 438 KB plus many JS files loaded on every page load; `cdn.jsdelivr.net` is a third-party dependency at boot.
- Base64 file payloads inside JSON RPCs add ~33% overhead and DB bloat.
- No measured production latency; CI measures fixtures only.
- Database is tiny (112 KB public, 224 KB private) so no current DB bottleneck.

## 8. Infrastructure costs

| Item | Plan / state | Cost |
|---|---|---|
| GitHub repository + GitHub Pages | Free account, public repo | £0 |
| GitHub Actions CI | Free tier (public repo minutes are free) | £0 |
| Supabase project | Region eu-west-1, active; no paid branches, tiny usage | £0 on Free plan. Pro is $25/month (~£20) if you want no 7-day pause, daily backups, more edge function limits |
| Edge Functions | Within free tier limits | £0 |
| Cloudflare Realtime TURN (optional) | 1,000 GB/month free egress, then $0.05/GB | £0 if under allowance; **check `NEXUS_TURN_ENABLED` and Cloudflare billing before enabling** |
| KLIPY, AI providers | Gated / disabled | £0 |
| **Total today** | | **≈£0/month** (likely free tier) |

Within the £21 preferred / £30 max budget, Supabase Pro (~£20) is the first sensible upgrade. Confirm the actual Supabase plan and billing in the dashboard — plan data is not available through the connected tools.

## 9. Prioritised roadmap

**P0 — safety and foundation (do first)**
1. Review guards of all 178 authenticated-callable `SECURITY DEFINER` RPCs; test with two disposable accounts (non-member, banned, revoked role, other user's private data).
2. Build a complete schema baseline + ordered migrations in `supabase/migrations` and prove a clean restore in an isolated environment. Keep backups.
3. Decide repository visibility (make private when budget allows, or keep public and treat RPC guards as the only boundary).
4. Confirm Supabase plan, Auth settings (MFA, compromised-password protection, SMTP delivery, redirect URLs) and Edge Function secrets; run a disposable-account sign-up/verify/recover test.

**P1 — close requirement gaps**
5. Secure bot/application platform: bot registry, scoped tokens, auth, permission-scoped API, server-install consent, audit log, and clear enforcement that bots cannot bypass server permissions.
6. Expose "Join by server ID" clearly in the normal Join dialog (label it and validate the public-server case).
7. Live acceptance pass with two accounts: permissions matrix, messaging, server lifecycle, report flow, notifications.

**P2 — reliability and reach**
8. Enable/verify production TURN and test real calls on separate networks and physical Android/iOS/desktop devices (mic, camera, screen share, 720p/1080p).
9. Verify Web Push end to end (VAPID keys, service worker, closed-app delivery).
10. Move attachments from base64-in-Postgres to a Supabase Storage bucket with RLS-scoped access, when file size grows.
11. Reduce polling load; extend Realtime subscriptions to more surfaces.

**P3 — product polish**
12. Native packaging (Capacitor/Tauri or similar) for Android, iOS, Windows, macOS, Linux.
13. Accessibility and real-device UI review; design polish with screenshots for significant updates.
14. Re-enable AI and KLIPY only after hosting is stable and costs are approved.

**Deferred by your instruction:** AI features stay off until hosting and core features are stable.

## Verification limits of this audit

- No authenticated test was performed: all live checks were unauthenticated probes, read-only SQL, and public file downloads.
- Supabase Auth, Edge Function secret and billing settings are not exposed by the connected tools; items marked "check dashboard" must be confirmed there.
- No UI was rendered or screenshotted.

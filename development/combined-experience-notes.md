# Combined Nexus development (unreleased)

One branch and one eventual release; no artificial version sequence. Current production build remains unchanged. AI remains paused. No new paid providers.

## Changes in this branch
- Friends-only text Moments: 24-hour feed expiry, post deletion, report flow. Photo/video not supported yet. The candidate database prunes expired posts on publishing, not on a timer; reported text survives in a separate evidence record.
- Global Design Store: data-only presets, client contrast checks, server schema validation, ratings, search, deletion, report moderation. Not a third-party plugin marketplace. Up to 100 latest accessible listings returned per load; sorting is over those listings.
- CEO social reports: review reported text, hide posts, resolve reports, audit events.
- Single-elimination tournament planner, 2–32 entrants, automatic byes and downstream correction. Explicit account-keyed draft save, resume and clear in browser storage; copy bracket text to share. No cloud synchronization or automatic saving. Shared-device users should clear saved drafts before handing over the device; account keys are not encryption.
- Responsive home shortcuts and newest-first discovery sorting.

![Social features illustration](../release-combined-social.svg)

![Tournament illustration](../release-combined-tournament.svg)

## Release blockers
Install candidate SQL only on isolated test environment initially. Verify role and MFA checks, friendship/block boundaries, expiry, quota concurrency, rating and moderation, account export/deletion and report retention, real-browser and multi-device behavior. Integrate account deletion/export before public use. Confirm SQL parsing and migration against a test database. Add final changelog entry and version bump only when actually releasing. Existing 10k message and 8 MiB file candidates need independent verification before activation. Native apps, E2EE, passkeys, production relay/SFU, full forums and stages, bots, soundboard, multiplayer activities, collaborative documents and provider gaming integrations are not implemented by these commits. No production data changed.

## CEO moderation mode candidate
Explicit per-server duty mode through the CEO directory (including existing memberships). A recorded reason and verified account are required. Entry clears a server ban and timeout and preserves the underlying role; exit removes elevated access and protection, without reinstating cleared sanctions. Database checks protect against membership removal, bans, timeouts, base/custom role reassignment and nickname changes by other staff. Server nicknames are local to that community, not global usernames. CEO on duty can moderate administrators, and rename or timeout owners; owner kick/ban/ownership transfer are not added. Existing message reporting and content moderation remain available. Active mode is visible in the sidebar, member list and message labels. Revisit privacy, escalation, session-security and multi-account browser tests before release. SQL tested inside a rollback fixture for entry/exit, authorization and basic protection; final custom-role guard still needs testing. No production migration installed.

![CEO moderation mode illustration](../release-combined-ceo.svg)

## Compact badge and official identity presentation
- Official CEO tag and founder/staff/developer badges are visible only in a server where the CEO is actively on moderation duty. This is a display preference, not an anonymity or security guarantee: public project information, existing badge RPC results and audit records can still identify the account.
- Ordinary membership and earned achievement badges are retained in both modes. Existing CEO-exclusive cosmetics, avatar ring, colours, banners, nameplates and effects are unchanged; none grant permission.
- Compact 16px badge artwork next to names in server messages, member lists, direct messages and group messages where existing badge access permits. Profiles use 22px artwork. Each badge uses its own silhouette rather than a common medallion. Native hover labels and tap/keyboard explanations replace the large inline details card.
- Inline badge requests are coalesced, briefly cached per signed-in session, limited to four in flight and a bounded queue. Failed or inaccessible badge requests omit the strip. Award-management remains available to the CEO regardless of duty status.
- JavaScript parsing and pure visibility checks passed. Browser appearance, actual touch interaction, refresh transitions, and multi-account rendering need live tests before release. No production change or new database migration for these presentation changes.

![Compact badges and CEO duty label illustration](../release-combined-badges.svg)

## Tournament draft verification
31 completed bracket round-trip cases (2–32 entrants) and three malformed snapshot rejection cases passed in isolated JavaScript. Browser storage, touch UI and account switching remain unverified. Production remains unchanged.

## Navigation and workspace expansion
- Friends page remains focused on friends and requests. One Explore Nexus sidebar entry opens a compact secondary directory with Social, Appearance, Workspace and Gaming sections.
- Server channel sidebar keeps the members shortcut and one Server tools entry. Existing invitations, welcome, feed, events, tickets, LFG, live rooms, leaderboard, channel creation, roles, audit log, timeouts and ownership functions are routed through grouped lists. Visibility follows the existing member/admin/owner role; permission checks remain in existing operations and database. No placeholders for unimplemented features.
- Personal notes: explicit save, edit, search, copy and delete, with 50 notes of up to 12,000 characters each. Stored per account on this browser, not encrypted, not synced, not collaborative; users should avoid sensitive notes on shared devices. Unsaved changes may be lost when closing the dialog.
- Full existing pure-helper checks plus new navigation and note validation checks executed against fetched branch files in an isolated JavaScript harness. Actual browser rendering, screen reader, storage quota, touch navigation and multi-account tests remain outstanding.
- Main and production untouched; keep this work on combined-experience-work until integration and release verification. New voice media infrastructure, E2EE, native apps and collaborative features need separate implementation and tests, not just more menu buttons.

## Main branch reconciliation
Merged the V17.1.3 source baseline into this development branch, retaining the live build number and changelog without publishing the candidate. Kept server IDs (not channel IDs) as the scope for CEO identity and compact badges in server messages. Renamed the new multi-note editor to avoid overriding the original quick-notes function; both remain accessible and existing quick notes are preserved. Browser and database verification still required.

## 17.2.0 production client release
The combined client branch is on main. Local notes and tournaments and separated navigation are released. Social client features are gated because live database inspection confirmed that social RPCs are not installed; account export/deletion integration and permission tests remain release blockers for those features. No new database writes or social migration performed. Full browser verification outstanding.

## 17.2.3 Visual experience
Uses existing persisted cosmetics, not new database enums: scene family is derived from equipped frame/gradient/effect. CSS particles and reveal layers only mount on opened profiles and store previews. Public server previews expose existing public metadata only; no speculative counts. Existing desktop and appearance preferences retained. Full browser/mobile interaction, live cosmetic saves and deployment not verified.

## 17.3.0 premium cosmetics
Six original SVG collections, 24 separately selectable cosmetic items, plus nine legacy CEO exclusives. Full-card profile_frame is a distinct database field. Supabase migration applied; old save function remains compatible, new authenticated v2 calls old quota/active checks and updates only auth.uid(). Checked column, four constraints and anon/authenticated grants. Existing uploaded images and older choices retained in editor, removed from public catalogue. Art is original vector artwork, not pixel-identical to generated concept renders. Browser/device and authenticated save round-trip remain to be tested.

## 17.3.1 visual repair
User screenshot showed stretched profile frame ornaments obscuring text and weak motion. Real profiles and store live previews now use fixed-width HTML trim rails, bounded crest and reserved gutters, not the stretched SVG frame thumbnail. New banner effects use distinct transform/opacity paths and explicit replay; motion preferences and OS reduced-motion remain respected. Existing database cosmetic selections unchanged. No live browser/device test or direct Discord video playback inspection performed; reference behavior from Discord profile effects and frames FAQs.

## 17.4.0 cinematic effects
Seven original 4-second SVG/CSS scenes, auto cleanup on animation end plus timeout, reduced-motion respected; temporary foreground effect intentionally overlays profile during the scene only. Individual previews isolate four cosmetic types, while equipping keeps other saved choices. Distinct rail trims are retained within safe gutters. Outlaw Heat uses existing authorized save RPC and extended constraints. Art uses original vectors and CSS, not licensed animation assets. Real browser rendering and authenticated save still unverified.

## 17.4.1 verification and artwork
Auth logs and aggregate signup query showed one recent unconfirmed account with confirmation_sent_at present; delivery not verified, no recipient identities inspected. SMTP settings not available via connector. Public UI now preserves Auth error codes, maps common email sending/rate-limit errors, and opens resend flow on email_not_confirmed. Custom SMTP configuration and recipient testing remain necessary. Midnight Hare receives original more detailed SVG art and safe lace trim; it is not photorealistic or equal to the supplied generated reference. Other themes and the cinematic actor scene remain unchanged. No browser or real email delivery test performed.

## 17.4.2 email callback repair
Main entry previously ignored callback session data; early routing now forwards supported email/recovery links to isolated pages with query/fragment token hash support and explicit code forms. Tokens remain in memory only, and no arbitrary redirects are followed. Signup/recovery templates in repository contain direct user-initiated verification links and OTP alternatives. Hosted templates and redirect allowlist must be configured in dashboard; no SMTP or account changes. URL handling tests run using a substitute for URLSearchParams in isolated JavaScript; real browser and delivery not yet verified.

## 17.4.3 store artwork integration
Working bundle layout and optional WebP asset renderer added. Artwork pack is delivered separately as nexus-artwork.js, because binary workspace files cannot be directly passed to the repository connector. Until it replaces the empty placeholder, existing SVG art stays visible. Artwork extracted from approved concept thumbnails; alpha masks are approximate, effects are image transforms rather than frame-by-frame character animation. No browser test. Auth and database unchanged.

## 17.4.5 complete artwork
Seven public collections, 28 individual WebP artwork assets bundled in source files; existing two concept-derived sets and 20 new original generated/cropped assets. New assets visually reviewed on dark background. Legacy and CEO IDs map to existing illustrated themes without changing permissions or database selections; CEO gradients retained. Four-second effects use illustrated scene motion and independent animated particles, not fully rigged character animation. External Discord assets not copied. Browser rendering and authenticated equip not verified.

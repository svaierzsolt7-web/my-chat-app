# Combined Nexus development (unreleased)

One branch and one eventual release; no artificial version sequence. Current production build remains unchanged. AI remains paused. No new paid providers.

## Changes in this branch
- Friends-only text Moments: 24-hour feed expiry, post deletion, report flow. Photo/video not supported yet. The candidate database prunes expired posts on publishing, not on a timer; reported text survives in a separate evidence record.
- Global Design Store: data-only presets, client contrast checks, server schema validation, ratings, search, deletion, report moderation. Not a third-party plugin marketplace. Up to 100 latest accessible listings returned per load; sorting is over those listings.
- CEO social reports: review reported text, hide posts, resolve reports, audit events.
- Single-elimination tournament planner, 2–32 entrants, automatic byes and downstream correction. Local to current screen; copy bracket text to share.
- Responsive home shortcuts and newest-first discovery sorting.

![Social features illustration](../release-combined-social.svg)

![Tournament illustration](../release-combined-tournament.svg)

## Release blockers
Install candidate SQL only on isolated test environment initially. Verify role and MFA checks, friendship/block boundaries, expiry, quota concurrency, rating and moderation, account export/deletion and report retention, real-browser and multi-device behavior. Integrate account deletion/export before public use. Confirm SQL parsing and migration against a test database. Add final changelog entry and version bump only when actually releasing. Existing 10k message and 8 MiB file candidates need independent verification before activation. Native apps, E2EE, passkeys, production relay/SFU, full forums and stages, bots, soundboard, multiplayer activities, collaborative documents and provider gaming integrations are not implemented by these commits. No production data changed.

## CEO moderation mode candidate
Explicit per-server duty mode through the CEO directory (including existing memberships). A recorded reason and verified account are required. Entry clears a server ban and timeout and preserves the underlying role; exit removes elevated access and protection, without reinstating cleared sanctions. Database checks protect against membership removal, bans, timeouts, base/custom role reassignment and nickname changes by other staff. Server nicknames are local to that community, not global usernames. CEO on duty can moderate administrators, and rename or timeout owners; owner kick/ban/ownership transfer are not added. Existing message reporting and content moderation remain available. Active mode is visible in the sidebar, member list and message labels. Revisit privacy, escalation, session-security and multi-account browser tests before release. SQL tested inside a rollback fixture for entry/exit, authorization and basic protection; final custom-role guard still needs testing. No production migration installed.

![CEO moderation mode illustration](../release-combined-ceo.svg)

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

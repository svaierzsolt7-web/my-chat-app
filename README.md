# Nexus V10.0.1 — workspace foundation

This is an incremental upgrade of the existing Nexus V9 GitHub Pages + Supabase application, not a complete Discord replacement. It assumes that the existing Supabase V8.5 schema and security rules are installed. No SQL migration is required for this release.

## Phone deployment

Use the four-file `Nexus-V10-phone-update.zip`. Extract it and upload `app.css`, `app.js`, `workspace.js`, and `index.html` together to the root of your current GitHub repository in one commit. Replace `index.html`; do not delete other files. Keep `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, and the repository README unchanged. After GitHub Pages reports a successful deployment, open `index.html?v=10001` and check the V10 label in the account area.

The complete source archive includes all eight runtime files, this documentation, a feature tracker, a browser test, and historical database migrations for maintenance. Do not upload that full source archive to the live site. The historical SQL scripts are not intended to be rerun as a fresh installer or a replacement for the successful database setup.

## Architecture and boundaries

- `index.html`: accessible page structure and dependency loading.
- `app.css`: reusable theme tokens and responsive application layout; retains legacy styles for existing features.
- `app.js`: existing authentication, Supabase queries, servers, channels, profiles, DMs, moderation, attachments, WebRTC signalling and PWA startup. The public project endpoint and publishable key are intentional browser configuration, not server secrets.
- `workspace.js`: V10 settings, themes, local device preferences, context panel, message search, emoji insertion and voice controls.
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: retained installable web-app support. No chats, API responses or authentication records are intentionally cached by the service worker.
- `database/reference/`: historical schema upgrades used by the existing project. They depend on prior schemas; they are not a complete clean-install migration chain.
- `tests/mock-browser.py`: deterministic Chromium checks with a fixture Supabase client, not live RLS or network tests.

## Run tests (optional, on a development computer)

Run `node --check app.js` and `node --check workspace.js`. Install Python Playwright and Chromium, then run `python tests/mock-browser.py`. These checks inline the actual source files and use simulated data and simulated audio tracks. They do not call the live project or prove authentication, security, camera permissions, cross-account synchronization or remote media connectivity. There is no Node build step or package installation required for deployment.

To run against the real backend, use the existing Pages deployment or serve the files over an appropriate HTTPS origin. Test with two accounts, including a non-admin account. Confirm private server and DM isolation, server discovery, editing/deleting messages, image sharing, and moderation permissions. Use both accounts to connect to the same voice channel, test audio/video on different networks, and check disconnection behavior. Do not use sensitive or private real-world data while testing.

## Security and infrastructure

The application uses the existing Supabase row-level security policies. V10 search requests use those same RLS-protected message tables, scoped to the active DM or channel. No admin or secret credentials belong in browser code. Revoke any previously shared Supabase secret key. Public registration without email verification is only suitable for controlled testing. Server membership, custom role authorization, rate limiting, robust email delivery, comprehensive abuse controls and independent review are required before public launch. Messages and DMs are not E2EE. The peer-to-peer media implementation is experimental and uses STUN; TURN/SFU support is not included. Users may see peer network addresses. No bot gateway or persistent bot runtime exists yet. For a free small private project, retain GitHub Pages and Supabase; reassess quotas and hosting terms if traffic or commercialization grows.

## Rollback

If this release has a problem, restore the previous V9 `index.html` from GitHub commit history. The new JS and CSS files can remain unused. V10 does not change the database schema or modify old data by migration. Back up the database before future schema migrations.

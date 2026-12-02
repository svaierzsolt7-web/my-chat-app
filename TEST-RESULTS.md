# Nexus 10.8 checks

- node --check app.js, workspace.js, sw.js: passed.
- Chromium mock fixture tests (1440x900, 390x844, 360x740): passed. Existing navigation, messages, mentions, links, forwarding and inbox; persistent storage configuration; effective away/offline display; idle threshold; notification toast; safe update guards for a draft and active call.
- SQL migration reviewed for access checks, bounded push queue and matching RPC calls; not executed against live PostgreSQL/Supabase.
- The test harness inlines source and mocks Supabase; it does not exercise real login persistence, push delivery, service worker registration, deployed asset loading, version reload or multi-device presence.
- Push worker source supplied; deployment and live Deno/web-push compatibility not verified.

Manual gate: after install sign in, close and reopen app; confirm login remains. Test two users and idle after five minutes, background and disconnect; verify Invisible appears Offline. Enable push on both supported devices after setting up worker, close recipient app and send mention, verify notification and inbox. Change build/version together in a future release, check an open client reloads and restores conversation, and a draft/call defers reload.

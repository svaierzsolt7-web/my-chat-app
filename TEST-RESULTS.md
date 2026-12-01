# V10.0.1 validation

- `node --check app.js`: PASS
- `node --check workspace.js`: PASS
- Chromium (inlined application + simulated Supabase + simulated audio tracks), 1440x900: PASS
- Chromium, 390x844: PASS
- Chromium, 360x740: PASS

Checks: fixture session, theme switching and local preference write, server navigation, text search with fixture query, emoji insertion and simulated sending, contextual members, simulated mute/deafen state and DM navigation. No JavaScript page errors. No horizontal document overflow at these test viewports.

Direct browser navigation to a local test HTTP server and routed test origin was blocked by the execution environment. The tests therefore inline the real deployment source files and do not verify deployed script loading, service worker or real HTTPS network behavior. Camera, live WebRTC signalling, remote audio/video, actual database authorization, persistence across real browser sessions and production deployment were not tested. Existing backend functionality was preserved, not retested live.

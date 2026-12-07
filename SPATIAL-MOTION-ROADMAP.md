# Nexus spatial motion and completion plan

Baseline: main at c0cd2425fa947f49089b9ddf8805a4ef5567dbc5 (17.12.0). This branch is a development candidate, not a release.

## Design requirements
- A spatial, layered website with original artwork, accessible text, natural shadows and responsive controls. Use CSS lighting and limited interaction transforms instead of a permanent WebGL scene.
- Use prerendered 2D transparent APNG or animated WebP for realistic avatar decorations and future animated nameplate, profile frame and profile-effect assets. Preserve full alpha and smooth antialiased edges. Use matching stills, transparent backgrounds, and seamless looping where appropriate; one-shot profile reveals may stop after their intended duration.
- Every bundle retains its own matching animated environment, independently equipped background, frame, avatar decoration, nameplate and effect. Preserve custom uploads and CEO cosmetics.
- Existing nine avatar animation files and nine matching stills are retained. New branch changes switch visible overlays to animation and offscreen/hidden-tab overlays to stills. This is not a new set of rendered artwork.
- Verify mobile scroll smoothness, memory, asset bytes, load latency, reduced motion, visibility, image fallbacks, profile previews, member lists and call rosters before release. No claims about measured speed or realism until tested.

## Outstanding development and acceptance gates
- [ ] Extend original prerendered transparent animation artwork to nameplates, profile frames and profile effects; replace placeholder procedural artwork only after visual review. Test matching backgrounds for all seven bundles.
- [ ] Verify Supabase function privileges and RLS with least privilege; enable leaked-password protection if supported by the actual plan; verify account recovery, MFA and moderation with separate test accounts. Do not disable authentication safeguards.
- [ ] Verify real cross-network voice/video/screen sharing on Android and desktop with authorized TURN. Measure rather than promise 4K/120fps and audio quality.
- [ ] Review historical cancelled deployments for missing *changes*, not duplicate releases. The handover reports earlier cancelled runs were carried into later successful history; compare commits before reintroducing code.
- [ ] Expand server anti-spam, raid detection, scam-link safeguards, clear reasons and appeal paths. Perform server-side authorization and rate-limit tests; avoid unrestricted private-message monitoring.
- [ ] Add scoped platform staff roles and permissions, audit actions, prevent privilege escalation and preserve CEO regular-member/moderation mode.
- [ ] Secure bot/app API, scoped tokens, rate limits and authorized gaming account integrations. Never publish secrets in frontend code.
- [ ] Add forums/stage channels, collaborative documents and Moments only with real persistence, moderation and permission checks.
- [ ] Verify pending message and upload limit migrations against quotas and abuse controls; keep current limits until safe activation.
- [ ] Enable online GIF/sticker search only when authorized provider configuration and limits exist.
- [ ] Design end-to-end encryption separately, with reviewed protocol, key lifecycle and explicit moderation/reporting tradeoffs. Do not claim E2EE based on WebRTC or TLS alone.
- [ ] Plan native Android, iOS, Windows, macOS and Linux packages; keep the existing PWA working.
- [ ] Nexus AI remains intentionally disabled until hosting is available.
- [ ] Maintain free core communication/customization, no mandatory subscriptions or ads, and avoid paid infrastructure changes without approval.

## Release gate
Run existing Node and browser suites plus the new decoration visibility regression. Test signed-in multi-account workflows on real devices, check accessibility and reduced motion, and inspect deployment before changing the public version. Update version constants, HTML cache busting and changelog together only when releasing.

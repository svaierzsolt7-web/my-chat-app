# Nexus 19.1.2 deeper acceptance audit

Baseline: merged main 0a93427f5bae5a393ff1314d8ca10aae87293300 (19.1.1). Candidate branch audit/deep-stability-19.1.1. No production deployment.

## Reproduced, repaired and retested

All three browser engines reproduced three independent failures on the original baseline: unassociated dynamic form labels, non-JSON rate-limit errors misreported by the verification page, and pending notification navigation lost during updates. See [baseline run](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48745114941): 6 passing, 9 failing cases across three engines. All 15 cases passed after the first repairs ([candidate run](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48745302363)). The update test also verifies an invitation is retained and an unrelated URL parameter is dropped.

## Additional repairs awaiting their own final verification

- Inline sign-up verification checks HTTP status before parsing success JSON.
- Shared asynchronous dialog action errors are scoped to the initiating control/account; late responses from server creation/join no longer navigate or close a replacement dialog after the initiating interaction is abandoned.
- The updater creates its 500 ms countdown interval only when an update is pending, and stops it on withdrawal or navigation. Version polling remains unchanged.
- Additional regression cases cover inline verification, private server creation rejection/retry and late success/error, and timer lifecycle. Final branch CI is authoritative for these changes.

## Browser, inventory and performance evidence

The acceptance workflow uses Chromium, Firefox and WebKit with five viewport sizes and synthetic accounts. All network requests are intercepted. It captures before/after screenshots and JSON inventories of visible controls for tested views. Static source-inventory.json lists literal dialog/button/action candidates, HTML controls, file sizes and reference sites; dynamic/generated controls require separate runtime testing. Chromium performance-metrics.json records three fixture loads per desktop/mobile layout, repeated dialog open/close latency, and post-GC heap/node/listener counts. These are local fixture measurements, not production network speed or proof of absence of leaks.

## Database restore gap

Live project migration metadata: 27 recorded entries, no existing development branches. GitHub has two files under supabase/migrations; only the TURN migration timestamp matches the live history exactly. The older Klipy file corresponds to a separately timestamped live migration. Other historical SQL is distributed across legacy root files, sql/ and development/. The incremental files explicitly require earlier tables and functions. A clean Supabase migration replay cannot be considered complete until a schema baseline and all dependency order are reconciled and tested in isolation. Do not create a paid branch or replay migrations on production merely to obtain a passing test. No backend changes made.

## Remaining scope

Live signup/email/MFA, multi-account role and permission matrix, real message delivery, full dynamic button inventory, server and channel lifecycle against real backend, physical devices, full Firefox/WebKit feature suite, external media/providers, actual network performance, and complete isolated schema restore remain PARTIAL/BLOCKED. AI/social/retired email feature gates remain intentional. No claims of total platform completion. Do not merge until final CI is green and live acceptance requirements are met.

## User-reported stale version badge

The signed-in profile displayed a hardcoded V19.0.4 even though the deployed main contains NX_VERSION 19.1.1. Reproduced by inspecting the exact profile markup. Both profile and login release labels now derive from the running NX_VERSION rather than hardcoded HTML. Static and existing browser regressions cover both labels. This resolves a misleading version indicator, not proof that all real devices automatically refresh. Public Pages content could not be independently retrieved in the chat environment; Pages deployment reported success.

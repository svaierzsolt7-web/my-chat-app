# Nexus V19.1.1 — stability audit release candidate
Date: 2026-12-11. Production baseline: 19.1.0 (build 190100), commit a1f1abd2bb61d7e85f49ae5cb4f4195472ad1564.
Audit branch: audit/stability-19.1.0. Do not treat this branch as deployed.

## Verified baseline and repaired regressions

- Full baseline workflow initially found two stale UI assertions and an unsupported browser runner environment. The settings test expected the former combined appearance/accessibility menu; the new test verifies both the dedicated Accessibility screen and linked Appearance preferences, including persisted state. The navigation test now asserts the intentional member-only quick invite without removing the remaining separation checks.
- Reproduced a notification click incorrectly focusing recovery/verification windows. Fixed worker window selection and focus failure fallback. Fixed loss of inbox intent while logged out or while a dialog is open; the inbox query parameter is consumed only when the inbox can open. Added focused regression tests.
- Recorded the retired notice-mail Edge Function source; it remains disabled (410). The paused AI function remains paused. No provider or paid service was enabled.
- Added CI with a supported Linux runner, Node static and regression checks, Playwright browser tests and a separate local TCP TURN test.

Successful tested code commit: 00fedc3ce7140f36e4cee6ab67d476010e0f670f.
Evidence: https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48736062728
33 root JavaScript syntax checks; 10 Node test scripts (including 5 Finance test cases); 30 distinct browser cases. 29 browser cases passed in the primary run; the conditional TURN case skipped there and passed in its dedicated run. No remaining failure in that run. The release-candidate metadata/documentation commit requires its own CI result.

## System matrix

| System | Status | Evidence / outstanding |
|---|---|---|
| Frontend scripts, version and HTML assets | PASS (static) | No missing local HTML/manifest asset links or duplicate static HTML IDs found; release checks passed. |
| Accounts and session UI | PARTIAL | Password visibility, link parsing, session changes and recovery guidance tested; real SMTP, TOTP, account recovery and sign-in not exercised. |
| Messaging and drafts | PARTIAL | Group/DM/channel history and draft/navigation fixtures passed; real delivery, edits, attachments and cross-account privacy still need tests. |
| Communities and roles | PARTIAL | Import preview/error/retry, discovery, permission preview and member-only invite wiring checked; live owner/admin/member action matrix not tested. |
| Notifications | FIXED (fixture) | Worker routing, failed focus, sign-in/dialog deferral and query cleanup passed. Live Web Push delivery and browser lifecycle unverified. |
| Voice/video/streaming | PASS (local) / PARTIAL (production) | Local RTP and TCP TURN, bidirectional audio, camera/screen and mixed screen audio passed; external provider and separate networks/physical devices not tested. |
| Moderation/CEO/support | PARTIAL | Support reply flow, badge visibility, active-account/MFA RLS structure and selected denial checks verified; real multi-account moderation matrix not tested. |
| Cosmetics and accessibility | PASS (fixture) | Asset, replay, animation, Android-emulated, settings and reduced-motion tests passed. Real iOS/Safari and device profiling unverified. |
| Finance | PASS (pure helpers) | 5 unit cases passed. Real-device vault concurrency, encryption recovery and persistence not fully verified. |
| Creator/developer/social/tournaments | PARTIAL | Creator retry, tournament and catalogue helper tests passed. Live submissions, role review and feature gates need test accounts. Social and AI remain intentionally gated. |
| Guardian, external media and providers | PARTIAL | Source and endpoint availability inspected; provider and live permissions not exercised. |
| Database | PARTIAL | Read-only production metadata and negative permission probes completed. No live DDL, data changes or fresh migration install. |

## Live database findings (read-only)

- RLS enabled on all 83 inspected public/private tables. Anonymous role was denied access to channel messages and direct messages. Authenticated role was denied direct access to the private attachment table. A synthetic unassociated authenticated identity saw zero channel messages, DMs and reports in a read-only transaction.
- Database advisor findings include 124 authenticated-callable security-definer functions, 2 anonymous-callable security-definer entries (one event-trigger function and the MFA pre-request hook), and 72 RLS-enabled tables without policies. Private tables are accessed through controlled RPCs; absence of direct grants is not proof that every RPC is safe. Do not blindly revoke legitimate function access or add permissive policies. Review each privileged function's guards with test accounts.
- Compromised password protection is disabled. Check availability and enable only with administrator approval if applicable.
- 28 foreign keys lack covering indexes, 2 tables lack primary keys, and 15 indexes are reported unused. Current inspected relations are tiny (0–8192 heap bytes), so scan counts alone do not justify bulk index changes or establish a latency bottleneck. Profile representative queries before adding or dropping indexes.
- Two optional RPCs (nx_message_limit and nx_file_limit) are absent. Production has 2,000-character and 4 MiB limits; fallback is intentional. The existing 10,000-character and 8 MiB scripts are guarded candidates, not deployed. Their current base constraints and four baseline function hashes match the message-length script's preflight; that does not prove safe migration execution. Do not install on production before isolated migration tests and backup.
- Five live Edge Functions were inspected. Three match repository source after whitespace normalization; paused AI differs only in a comment. Retired notice-mail is now represented in source. Deployment configuration and provider secrets are not in this report.

## Deployment gate

No production deployment, database migration, user-data change or provider reactivation was performed. Do not publish a production-ready claim from this audit. Before merge, verify CI for the final release-candidate commit and compare changes against the latest main. Use disposable accounts and servers for live acceptance. Verify auth, cross-account reads/writes, report access, role hierarchy, Web Push, and real calls on separate networks. Keep the existing production limits unless separately approved and tested. No screenshots are claimed: the repaired defects concern routing and tests rather than a visual redesign. Existing browser screenshots and real-device runs remain a future acceptance requirement.

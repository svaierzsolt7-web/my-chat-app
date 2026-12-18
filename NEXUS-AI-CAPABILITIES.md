# Nexus capabilities and permission boundaries

Backend capability registry and public repository metadata extension.

## Commands

- `Nexus capabilities` — configured feature inventory and limitations; no live service health assertion.
- `Nexus repo: commits` — up to eight current main commit identifiers and dates, no diff or message retrieval.
- `Nexus repo: find memory` — bounded filename search in the current pinned main tree; no file contents fetched.
- Existing `Nexus repo: overview` and `Nexus repo: read <path> lines 1-40` remain available.

All routes are authenticated owner-only, preserve the existing scope and credential checks, require no external model calls, and send no project notes or history to GitHub. GitHub endpoints are fixed to the owner's public Nexus repository. No new credentials, SQL permissions, execution runtime, third-party authorisations, write privileges, payment functionality or scheduling were added. The report distinguishes configured capabilities from successfully executed tools. No pricing changes.

## Verification

12 mocked checks exercised command routing, fixed endpoint, commit metadata, filename search, sensitive path and symlink exclusion, missing data, and truncated tree handling. Authenticated live owner acceptance remains pending.

## Free platform module commands — 18 December 2026 (gateway v29)

Read-only deterministic commands. No model call, no writes, no new SQL permissions or credentials.

- `Nexus modules: help` — command list.
- `Nexus feedback: list|top|roadmap [keyword]` — community feedback board via `nx_feedback_list`; up to 10 items with status, category, net votes, decision and ID.
- `Nexus dev: queue` and `Nexus dev: mine` — Developer Studio submissions via `nx_dev_list`; the review queue is owner-only in the database. Submitted source is not returned by this command.
- `Nexus community: snapshot` — the caller's own XP totals, event RSVPs and support messages via `nx_my_community_snapshot`.
- `Nexus ai: usage` — today's local request allowance and recent days from `nx_ai_daily_usage`.

Every command uses the caller's JWT and existing database permissions (RLS and RPC guards). Responses are marked private work so later AI recall excludes them. Commands never read other users' private messages.

## Verification (module commands)

3 Deno checks passed (`platform_tools_test.js`, `capabilities_test.js`, `owner_tasks_test.js`) plus `deno check index.ts`. A bundled single-file gateway harness passed with mocked authentication and RPC services: routing, strict row filtering, no leaked submission source, error paths and existing calculator and capability regressions. Supabase function v29 is ACTIVE with JWT verification; live OPTIONS returned 204, and anonymous or invalid-token requests returned 401. Signed-in owner acceptance remains pending.

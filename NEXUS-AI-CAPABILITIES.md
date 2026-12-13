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

import sys

cap_path = "NEXUS-AI-CAPABILITIES.md"
road_path = "NEXUS-AI-ROADMAP.md"

add_cap = """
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
"""

add_road = """
## 18 December 2026 — free platform module commands (gateway v29)

- [x] Added `platform-tools.js` with read-only deterministic commands for free Nexus modules: `Nexus modules: help`, `Nexus feedback: list|top|roadmap [keyword]`, `Nexus dev: queue|mine`, `Nexus community: snapshot` and `Nexus ai: usage`. Each uses the caller's JWT with existing RPC/RLS rules. No model reservation, no writes, no new SQL permissions or credentials. The commands never read other users' private messages; Developer submission source is not returned.
- [x] Gateway prompt, capability report and capability answer list the new commands. Responses are marked private work, so later AI recall excludes them.
- [x] Deno 2.9.9 checks passed: `deno check index.ts` and tests `platform_tools_test.js`, `capabilities_test.js`, `owner_tasks_test.js` (3 passed). A bundled single-file gateway harness passed with mocked authentication and RPC services (no model calls, strict filtering, no leaked source, error paths, calculator and capability regressions).
- [x] [GitHub Actions run 50292163892](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/50292163892) succeeded and pushed the source to main plus bundle `9f854b4b8127c4a30c829284a645eb4147f87e68ad7bf69772cdb0147bbbb312` to the `ai-bundle` branch.
- [x] Supabase `nexus-ai-research` v29 is ACTIVE with JWT verification. Live OPTIONS returned 204; anonymous and invalid-token POST returned 401. No app version change; the frontend stays 19.1.15.
- [ ] Signed-in owner acceptance of the live commands (feedback, dev queue/mine, community snapshot, AI usage) is pending; no owner session was available. Two pre-existing Deno tests (`reader_test.ts`, `web_search_test.ts`) fail on the earlier unfiltered-routing candidate and were not changed here.
- Rollback: redeploy the v28 bundle or revert this commit and redeploy; no database change is needed.
"""

for path, marker, text in [
    (cap_path, "## Free platform module commands", add_cap),
    (road_path, "## 18 December 2026 — free platform module commands", add_road),
]:
    s = open(path, encoding="utf-8").read()
    if marker in s:
        sys.exit("already present: " + path)
    if not s.endswith("\n"):
        s += "\n"
    open(path, "w", encoding="utf-8").write(s + text)
print("AI docs updated")

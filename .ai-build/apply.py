import sys

p = "NEXUS-AI-ROADMAP.md"
s = open(p, encoding="utf-8").read()
old = "Two pre-existing Deno tests (`reader_test.ts`, `web_search_test.ts`) fail on the earlier unfiltered-routing candidate and were not changed here."
new = "Two pre-existing Deno tests (`reader_test.ts`, `web_search_test.ts`) were repaired in gateway v30."
assert old in s
s = s.replace(old, new)
if "gateway v30" not in s.split("## 18 December 2026 — legacy test repair")[-1]:
    s += '''
## 18 December 2026 — legacy test repair (gateway v30)

- [x] Repaired `reader_test.ts` and `web_search_test.ts` to match the intended gateway design from commit b302fd1: chat answers directly and web research runs only when requested (Research mode or an explicit search command). Private and casual questions still make no search.
- [x] Test fixes only: valid `NEXUS_AI_BASE_URL` in fixtures, explicit search wording for research flows, renamed response codes (`credential_detected`, `scope_notice`), engineering mode for draft revision checks, and revised partial-draft expectations. No protection was removed.
- [x] Restored the conflicting-memory instruction in the gateway system prompt. The frontend still sends `memoryConflict`; when memories conflict they are withheld and the model asks the owner to confirm the current preference. No data change.
- [x] Deno 2.9.9: all 53 gateway tests passed, plus `tests/nexus-direct.test.ts` and `tests/nexus-recovery.test.ts` (2 passed). `deno check index.ts` passed.
- [x] [GitHub Actions run 50298039742](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/50298039742) succeeded and pushed the source to main plus bundle `e8d32f5654725706d3403bbd5c44bb6d4e07f7d5c722d992b5802cf5feec2374` to the `ai-bundle` branch.
- [x] Supabase `nexus-ai-research` v30 is ACTIVE with JWT verification; source SHA-256 `ffb18b51eabe28ff0546e8518987930f79526ba01add8c74325b2c1156909bd8`. Live OPTIONS returned 204 and anonymous POST returned 401. No frontend or database change.
- [ ] Signed-in owner acceptance is still pending (owner session unavailable). It covers the v29 module commands and the conflicting-memory question flow.
- Rollback: redeploy the v29 bundle or revert the source commit and redeploy; no database change is needed.
'''
open(p, "w", encoding="utf-8").write(s)
print("AI roadmap notes applied")

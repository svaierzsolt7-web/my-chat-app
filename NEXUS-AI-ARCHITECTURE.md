# Nexus AI architecture and verification

19 December 2026 · Interface v5.1

## Local and hosted answers

Use [3D Studio](integrations/blender/README.md) to pair this PC. Pairing preserves the conversation, draft and answer source. Only the Studio button and explicit `Blender:` or `/blender` commands open the scene builder. General chat has no scene instructions. Explicitly switching answer source starts a separate conversation. Previously saved hosted chats remain in Chats. Local mode sends ordinary questions to an installed Ollama model, keeps examples in tab memory and does not fail over to hosted inference. Public evidence lookup is separate. The optional reviewer can nominate passages but its free text is discarded. Neither examples nor feedback automatically change model weights.

Hosted mode uses OpenRouter for final generation. Authenticated owner answers have no Nexus daily gate or explicit output-token setting. The legacy usage table can count only the first 45 attempts. A public caller never inherits owner permissions, even when it asks for them. Existing pilot database access stays owner-only. If a public account becomes eligible, its 45-attempt allowance and tier budgets still apply. Provider quotas and physical context windows remain finite. Debug lists per-attempt outcome codes without the prompt or reply.

## Historical review

13 December 2026 · Interface v4.0 · Supabase gateway v22 · [Implementation fafab78](https://github.com/svaierzsolt7-web/my-chat-app/commit/fafab78)

## What the owner can do

- Choose **Engineer** for the next software question. Supply the goal, environment, constraints and a small example. Open the engineering report beneath the answer to see available diagnostics, documentation and missing checks. A proposal has no authority to run commands.
- Attach a complete JavaScript or JSON file and send **Check syntax**. Nexus parses it in the authenticated gateway without an AI call. Unsupported or truncated input stops there. Other attachment questions can send the selected text to the AI provider.
- Open **Memory → Project memory → New project**. Add a decision or requirement, give it one topic and confirm it is current. Choose **Use for this chat**. The visible project button indicates that public search is off. Selecting **Find public sources** leaves project mode. Ask a separate, non-sensitive research question there.
- Use **Edit or renew** to correct a decision. **Forget entry** deletes the saved record after confirmation. Existing chat transcripts are separate and can be deleted in Chats. **Stop using project**, switching projects, disabling recall, starting or restoring a chat and signing out end the active selection. Reselect the project in a new session to use its saved decisions.

## Architecture review

The review covered the Nexus AI entry points, request path, tools, persistence, verification, cost controls, tests and deployment. It used repository source, the deployed gateway bundle and database metadata. It did not inspect personal conversations or run offensive tests.

| Component | Finding in v3.9 | v4.0 behaviour |
| --- | --- | --- |
| [Browser workspace](nexus-ai-research.js) | Generic formatting could change operators and array indexes inside examples. Development mode only drafted changes to Nexus. | Fenced code uses literal text. The engineering path supports other projects. Development lab remains proposal-only. |
| [Personal memory](nexus-memory.mjs) and [projects](nexus-projects.mjs) | No explicit project boundary. Earlier work could become a generic memory candidate. | Separate confirmed entries, fresh per-selection conversation scope and exclusion of project turns and marked engineering requests from cross-chat recall. Personal recall remains independently editable. |
| [Authenticated gateway](supabase/functions/nexus-ai-research/index.ts) | Automatic discovery could consume a programming request and clear the context. Any nonempty completion could look complete. | The gateway distinguishes engineering work, ordinary chat, public research, explicit saves, arithmetic and attachments. A selected project and engineering tasks stay out of public tools. Partial completions and provider refusals are treated separately. |
| [Technical assessment](supabase/functions/nexus-ai-research/engineering.ts) and [artifact checks](supabase/functions/nexus-ai-research/artifacts.ts) | No independent check of a code proposal. | A work plan, source-line observations and reviewed reference notes guide drafting. Local checks can reject a broken example, an incomplete response or a claim of execution. A single separately budgeted revision is possible for a completed faulty draft. Only fixed diagnostic labels go into the revision instruction. |
| [Web discovery](supabase/functions/nexus-ai-research/web-search.ts) and [reader](supabase/functions/nexus-ai-research/reader.ts) | Public search and retrieval already had privacy and website restrictions. | The existing current-question query filter, public HTTPS checks, DNS and redirect validation, robots handling and reading limits remain. Project history, saved notes and files are excluded from public queries. |
| [Evidence verification](supabase/functions/nexus-ai-research/verification.ts) | Raw adviser comments went to the writer. | On explicit public research, up to two eligible advisers receive public evidence. Nexus checks their proposals separately. Only IDs of supported, undisputed passages survive. The writer's claims are checked again. Model agreement does not increase source counts. |
| [Knowledge store](supabase/functions/nexus-ai-research/knowledge.ts) | Raw references were saved before answer verification. An ordinary chat could mix old cached text and personal context. | Automatic storage follows a successful evidence check. Only a complete, attributed Wikipedia sentence with corroborating wording from another eligible domain can qualify. Reuse is limited to public searches with no fresh relevant results and goes through verification again. |
| Provider and budget | Free generation and a 45-reservation daily database limit already existed. | Both remain. A provider decline is labelled as such. A decline, authentication failure or rate limit does not trigger automated provider switching. Recovery is reserved for transient or incomplete responses. |

The older [nexus-ai entry point](supabase/functions/nexus-ai/index.ts) is a paused 410 handler in the repository. The current browser calls **nexus-ai-research**. The ordinary chat application's direct messages are outside this workflow.

## Trust, privacy and persistence

The browser owner check controls visibility. The gateway verifies the bearer token via Supabase Auth and checks the pilot owner before model or research operations. Database requests use the caller's authorization under row-level security. No service-role key is needed in the browser. Credentials and common credential-shaped values are screened before a new message or file is submitted and at the gateway. This pattern check cannot detect every secret. Use redacted examples.

The scope checks consider requested actions and context. Security terminology alone does not establish misuse. Ambiguous remote access can prompt a request for ownership and permission. The workspace supports defensive design, consent-based support, compatibility analysis and debugging. It has no remote control, arbitrary command runner, tool execution from model text, automatic deployment or ability to grant permissions. Natural-language checks cannot prove authorization or guarantee the safety of generated code.

| Owner-scoped storage | Purpose and limits |
| --- | --- |
| nx_ai_conversations | Transcript, timestamps, source proofs and bounded reports. One question can contain 3,000 characters. The gateway sees at most eight earlier messages of 1,500 characters each. Attachment contents are omitted from the saved file field, but generated replies can quote them. |
| nx_ai_personal_memory and nx_ai_memory_cutoffs | Saved notes and project records share a 500-row read window. The project format binds a version and row ID to the confirmed entry. Duplicate topics and records older than 180 days are withheld. Up to three selected project entries replace ordinary recall for that request. Personal recall otherwise uses up to five selected memories, up to 40 recent chats and the [local English model](assets/memory/README.md). Project selection is opt-in. Edits and deletion use nx_ai_revise_memory with the displayed revision. |
| nx_ai_knowledge | Automatic writes require an immutable Wikipedia revision, CC BY-SA 4.0 attribution, topic relevance and a second domain. The record includes the corroborating domain. Only the latest eligible revision per title among the 80 most recent rows is considered. Reuse expires in seven days and excludes time-sensitive, conflicting and unmarked legacy rows. No bulk deletion of old material occurred. |
| nx_ai_research_sources and nx_ai_feedback | User-managed bookmarks and feedback for review. A rating does not train a model or authorize a change. |
| nx_ai_daily_usage | nx_ai_reserve_attempt enforces the daily reservation limit. The legacy nx_ai_pilot_quota and nx_ai_claim_pilot_request are outside the active path. |

Live metadata showed row-level security enabled on all eight AI tables. Both active RPCs run with caller privileges and deny anonymous execution. The existing schema was reused without a migration. Recreating the environment needs a verified schema backup or the original base definitions. The [memory migration](supabase/migrations/20261212171500_nexus_memory_revisions.sql) alone does not bootstrap the database.

## Dependencies and cost boundaries

- GitHub Pages serves the static app, ES modules and checksum-verified Model2Vec asset. The app supplies the Supabase JS client, authenticated user, project URL and public client key. Failed model loading leaves keyword and category matching available.
- The Supabase Edge runtime needs Deno, outbound HTTPS and TLS capabilities, SUPABASE_URL, SUPABASE_ANON_KEY and NEXUS_RESEARCH_OPENROUTER_KEY. NEXUS_RESEARCH_FREE_MODELS optionally prioritises eligible free models. npm dependencies are pinned to acorn 8.15.0, ipaddr.js 2.2.0, robots-parser 3.0.1, htmlparser2 10.0.0 and http-parser-js 0.5.10.
- OpenRouter supplies language generation. Requests use zero prompt and completion price ceilings and deny provider data collection. Adviser selection requires free text routes and the distillable-text setting. Model availability, quality, response time, context limits, moderation, licences and provider quotas still apply. No paid fallback or additional service purchase was enabled.
- One ordinary model request uses a reservation. Engineering can use a second for recovery or revision. Explicit research can reserve up to four including the writer and recovery. A reservation occurs before online retrieval, so failed or metadata-only lookups can consume allowance. Static syntax-only checks and arithmetic use no AI reservation. The 45-reservation UTC limit does not measure hosting or network usage.
- Public discovery uses Mwmbl and Wiby. Google Public DNS, publisher access rules and the runtime network affect reading. Specialist sources include GDELT, GOV.UK, Wikipedia, Wikidata, Crossref, Europe PMC, npm, PyPI and Open Library. Headlines, descriptions and catalogue entries have narrower evidentiary value than full public text. Public links and licences remain visible in the interface.

## Verification limits and technical references

The engineering route plans and checks language-model proposals. It still needs an external model to generate a general solution. Input is one supported plain-text file under the 100,000-byte cap with up to 6,000 characters sent. Acorn parses complete labelled ES2025 JavaScript blocks and the JSON parser checks JSON and basic package manifest structure. Up to five checks per input are reported. There is no compilation, package resolution, runtime execution, isolated test runner or repository checkout inside Nexus. Other languages receive text review only. An error marker indicates a line to inspect and does not establish the root cause. Missing-step and execution-claim detection use wording heuristics.

The following fixed references were checked on 13 December 2026. The gateway uses original summaries with a small set of diagnostic triggers. The browser supplies links from an allowlist. A private question does not trigger a request to these sites.

- [Node.js errors](https://nodejs.org/api/errors.html), [HTTP 429 in RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.txt) and [Python exceptions](https://docs.python.org/3/library/exceptions.html)
- [Data leakage in scikit-learn](https://scikit-learn.org/stable/common_pitfalls.html) and [Linux KUnit](https://docs.kernel.org/dev-tools/kunit/index.html)
- [npm manifest](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/) and [JSON.parse](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)

The evidence verifier is conservative. It may miss paraphrases, subtle contradictions, source dependencies or newer developments. Independent domains can repeat one original report. A checked passage is evidence of what pages say. It cannot guarantee factual truth. Source retention is deliberately narrow. Model output, user files and raw research results are never promoted automatically to project decisions. Source and project retrieval provide persistent context without model training.

## Release evidence and reproduction

- [Pages run 49109069932](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/49109069932) succeeded. The served entry point selected v4.0.0. The workspace, personal-memory and project scripts and the model binary matched the tested files byte for byte.
- The active v22 gateway had JWT verification enabled. All eight downloaded production files matched the tested source. Live OPTIONS returned 204 and anonymous POST returned 401. The older v5 deployment of nexus-ai still returns the paused 410 response for non-OPTIONS requests.
- Local tests passed with Deno 2.9.9, Node 24, Playwright 1.62.1, Chromium and PGlite 0.3.14. The 43 Deno tests included gateway routing, quotation support, contradictory evidence, eligible writes, fallback reuse, privacy, quotas, rejected drafts and correction. All 22 project and personal memory tests passed. The separate local PostgreSQL test covered stale revisions, deletion, transaction rollback and role isolation.
- Local browser tests passed for project activation, editing, deletion, isolation, opt-out, code rendering, fallback, citations and reload. The project and memory fixture was repeated at 375 × 750 and 1366 × 900 using the live Pages scripts and model. The fixture used synthetic authentication, database rows and model responses. No production owner data was read or changed for tests.

The following commands reproduce the local checks in a disposable checkout with Node, Playwright, Chromium, PGlite and Deno available. Deno needs access to its pinned npm packages on first use. The release ran with a staged dependency directory and manual module resolution. For a fresh checkout Deno can populate it automatically.

```sh
node --test --test-isolation=none tests/nexus-memory.test.mjs tests/nexus-projects.test.mjs
node tests/nexus-memory-db.cjs
node tests/nexus-memory-browser.cjs
node tests/nexus-search.cjs
cd supabase/functions/nexus-ai-research
deno test --node-modules-dir=auto
```

The repository-wide stability workflow does not provision these Node dependencies or run the full Deno suite. Run the checks explicitly for release. The optional web_search_smoke.ts makes public network requests and is separate from these fixtures.

**Open acceptance.** No signed-in owner session was available for a live generated answer. Verify an authenticated engineering request and usage change, a project restored on a second device and a permitted, genuinely corroborated knowledge write followed by fallback reuse. Benchmark quality across the owner's real projects before drawing conclusions about general reasoning accuracy.

**Rollback.** The previous baseline was f27cda2 with gateway v21. Keep v22's project isolation and reserved-note filtering if reverting any UI changes. A full downgrade to v3.9 would misclassify the new project records as ordinary notes. Before such a downgrade, backport the exclusion to both clients and gateway, disable project recall, verify with synthetic records, and preserve owner entries. No database rollback is required.

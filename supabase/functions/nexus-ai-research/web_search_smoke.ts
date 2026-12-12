// Optional live integration check. No account, database or model access.
// Run with deno run --allow-net web_search_smoke.ts
import { searchQuery, searchWeb } from "./web-search.ts";
import { prepareEvidence, verifyAnswer } from "./verification.ts";
import { target } from "./reader.ts";
import assert from "node:assert/strict";

for (
  const question of [
    "How does a solar eclipse work?",
    "How does photosynthesis work?",
  ]
) {
  const query = searchQuery(question, "chat");
  assert(query);
  const { pages, report } = await searchWeb(query);
  console.log(query, report);
  if (!pages.length) continue;
  const page = pages[0];
  assert.equal(target(page.source_url).href, page.source_url);
  assert.equal(page.source_type, "website");
  assert(page.excerpt.length >= 60);
  const review = prepareEvidence(pages, query);
  const found = review.passages.find((p) => p.relevant && p.text.length >= 30);
  if (!found) continue;
  // Simulate selection only. Both the discovery and the text below are live.
  const selected = { text: found.text, support: [found.id] };
  const invented = {
    text: found.text + " Costs £987654.",
    support: [found.id],
  };
  const { answer, report: checks, proofs } = verifyAnswer(
    review,
    JSON.stringify({ claims: [selected, invented] }),
    question,
  );
  assert.equal(checks.checked, 1);
  assert.equal(checks.withheld, 1);
  assert(!answer.includes("987654"));
  assert(answer.includes("[" + found.number + "]"));
  assert.equal(proofs[found.number - 1][0], found.text);
  console.log(
    "Passage check:",
    checks.checked,
    "invented claim withheld:",
    checks.withheld,
  );
  console.log(
    "First source host:",
    new URL(page.source_url).hostname,
    "excerpt characters:",
    page.excerpt.length,
  );
  Deno.exit(0);
}
throw Error(
  "No relevant permitted page could be read for either public topic.",
);

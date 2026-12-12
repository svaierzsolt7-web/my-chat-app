// Optional live integration check. No account, database or model access.
// Run with deno run --allow-net web_search_smoke.ts
import { searchAnswer, searchQuery, searchWeb } from "./web-search.ts";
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
  assert.match(searchAnswer("", pages.length, pages.length), /\[1\]/);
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

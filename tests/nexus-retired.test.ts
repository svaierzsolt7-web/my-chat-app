import assert from "node:assert/strict";
Deno.test("The website no longer exposes the AI workspace", async () => {
  const page = await Deno.readTextFile(new URL("../index.html", import.meta.url));
  assert.doesNotMatch(page, /nxResearchAi|nexus-ai[.-]|nexus-studio[.-]/i);
});

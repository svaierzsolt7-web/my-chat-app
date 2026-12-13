import assert from "node:assert/strict";
import { inspectArtifacts } from "./artifacts.ts";

Deno.test("static checks parse module and JSON fences without executing imports or calls", () => {
  const result = inspectArtifacts([
    "An example:",
    "```JavaScript",
    'import x from "./unavailable.mjs";',
    'throw new Error("must never run");',
    "```",
    "~~~json",
    '{"value":7}',
    "~~~",
  ].join("\r\n"));
  assert.deepEqual(result.checks.map((c) => c.kind), ["JavaScript", "JSON"]);
  assert.equal(result.invalid, false);
  assert.match(result.checks[0].detail, /module/);
});

Deno.test("line numbers refer to supplied text and diagnostics never quote input", () => {
  const marker = "restricted_marker";
  const result = inspectArtifacts([
    "Example",
    "```js",
    "const " + marker + " = 1;",
    "const " + marker + " = 2;",
    "```",
    "```json",
    marker,
    "```",
  ].join("\n"));
  assert.equal(result.invalid, true);
  assert.equal(result.checks.length, 2);
  assert.match(result.checks[0].detail, /line 4, column/);
  assert.match(result.checks[1].detail, /Invalid JSON/);
  assert(!JSON.stringify(result).includes(marker));
});

Deno.test("manifest checks distinguish schema errors from version ranges requiring review", () => {
  const check = (s: string) => inspectArtifacts(s, "package.json").checks[0];
  assert.equal(check('{"type":"module","dependencies":{"lib":"1"}}').ok, true);
  assert.equal(check('{"type":"module","dependencies":{"lib":1}}').ok, false);
  assert.equal(check('{"type":null}').ok, false);
  assert.equal(check('{"scripts":[]}').ok, false);
  assert.equal(check("null").ok, false);
  assert.equal(check('{"scripts":{"test":" "}}').ok, false);
  assert.match(
    check(
      '{"dependencies":{"private-lib":"1"},"devDependencies":{"private-lib":"^1"}}',
    ).detail,
    /different version ranges/,
  );
  assert.equal(
    inspectArtifacts('```json package.json\n{"scripts":[]}\n```').invalid,
    true,
  );
  assert.equal(
    inspectArtifacts('{"scripts":[]}', "generic.json").invalid,
    false,
  );
});

Deno.test("only complete attachments and labelled blocks receive supported checks", () => {
  assert.equal(
    inspectArtifacts("export const count=1;", "x.MJS").invalid,
    false,
  );
  assert.equal(
    inspectArtifacts("export const count=1;", "x.cjs").invalid,
    true,
  );
  assert.equal(inspectArtifacts("const = 2;", "x.js").invalid, true);
  assert.equal(
    inspectArtifacts("{", "x.json (first 6000 characters)").checks.length,
    0,
  );
  assert.equal(inspectArtifacts("const = 2;").checks.length, 0);
  assert.equal(
    inspectArtifacts("````md\n```js\nconst = ;\n```\n````").checks.length,
    0,
  );
  assert.equal(inspectArtifacts("```js\nconst x = 1;").invalid, true);
  assert.equal(
    inspectArtifacts("```typescript\ntype T=string;\n```").checks.length,
    0,
  );
});

Deno.test("static checks bound input, report count and nesting failures", () => {
  const report = inspectArtifacts("```js\nconst x = 1;\n```\n".repeat(20));
  assert.equal(report.checks.length, 5);
  assert.equal(report.invalid, true);
  assert.equal(inspectArtifacts(" ".repeat(16_001), "x.json").invalid, true);
  const nested = inspectArtifacts("(".repeat(6900) + ")".repeat(6900), "x.js");
  assert.equal(nested.invalid, true);
  assert(nested.checks[0].detail.length < 120);
});

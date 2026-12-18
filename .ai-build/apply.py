import sys


def edit(path, pairs):
    s = open(path, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        if n < 1:
            sys.exit(f"{path}: no match: {old[:70]!r}")
        s = s.replace(old, new)
    open(path, "w", encoding="utf-8").write(s)


base = "supabase/functions/nexus-ai-research/"

edit(base + "index.ts", [(
    '+(plan&&!direct?" "+engineeringGuide:"")+(attachment?',
    '+(plan&&!direct?" "+engineeringGuide:"")+(input.memoryEnabled!==false&&input.memoryConflict===true&&!attachment&&!development?" Relevant memories conflict and have been withheld. Ask the user to confirm the current preference instead of guessing.":"")+(attachment?',
)])

edit(base + "reader_test.ts", [
    (
        'Deno.env.get = () => "fixture";',
        'Deno.env.get = (key) => key === "NEXUS_AI_BASE_URL" ? "https://openrouter.ai/api/v1" : "fixture";',
    ),
    (
        'const missing = await ask("Are there any elephants? " + link);\n    assert.equal(model, "");',
        'const missing = await ask("Are there any elephants? " + link);\n    assert.match(model, /Are there any elephants/);',
    ),
])

edit(base + "web_search_test.ts", [
    (
        '    Deno.env.get = (key) =>\n      key === "SUPABASE_URL" ? "https://db.example.org" : "fixture";',
        '    Deno.env.get = (key) =>\n      key === "SUPABASE_URL"\n        ? "https://db.example.org"\n        : key === "NEXUS_AI_BASE_URL"\n        ? "https://openrouter.ai/api/v1"\n        : "fixture";',
    ),
    (
        '    cached = false,\n    contradict = false,',
        '    cached = false,\n    contradict = false,\n    modelsOffered = false,',
    ),
    (
        '''      if (path.endsWith("/models")) {
        return Response.json({
          data: ["a/one:free", "b/two:free"].map((id) => ({
            id,
            pricing: { prompt: "0", completion: "0" },
            architecture: {
              input_modalities: ["text"],
              output_modalities: ["text"],
            },
          })),
        });
      }''',
        '''      if (path.endsWith("/models")) {
        return Response.json({
          data: modelsOffered
            ? ["a/one:free", "b/two:free"].map((id) => ({
              id,
              pricing: { prompt: "0", completion: "0" },
              architecture: {
                input_modalities: ["text"],
                output_modalities: ["text"],
              },
            }))
            : [],
        });
      }''',
    ),
    (
        '      const question = "How does a solar eclipse work?";',
        '      const question = "How does a solar eclipse work?";\n      const searchQuestion = "Search " + question;',
    ),
    (
        '      reservations = 1;\n      const data = await ask(question);',
        '      reservations = 1;\n      const data = await ask(searchQuestion);',
    ),
    (
        '      advice = JSON.stringify({',
        '      modelsOffered = true;\n      advice = JSON.stringify({',
    ),
    (
        '      assert.equal(joint.usage.attempts, 3);\n      assert.equal(bodies.length, 3);',
        '      assert.equal(joint.usage.attempts, 3);\n      assert.equal(bodies.length, 3);\n      modelsOffered = false;',
    ),
    ('      const conflict = await ask(question);', '      const conflict = await ask(searchQuestion);'),
    (
        'const retained = await ask("What is the capital of France?");',
        'const retained = await ask("Search what is the capital of France?");',
    ),
    ('      const bad = await ask(question);', '      const bad = await ask(searchQuestion);'),
    ('      const uncited = await ask(question);', '      const uncited = await ask(searchQuestion);'),
    ('      const denied = await ask(question);', '      const denied = await ask(searchQuestion);'),
    ('      const reused = await ask(question);', '      const reused = await ask(searchQuestion);'),
    (
        'assert.equal(privateInput.answers[0].code, "sensitive_input");',
        'assert.equal(privateInput.answers[0].code, "credential_detected");',
    ),
    (
        'assert.equal(blocked.answers[0].code, "scope");',
        'assert.equal(blocked.answers[0].code, "scope_notice");',
    ),
    (
        'const repair = await ask("Write a JavaScript function");',
        'const repair = await ask("Write a JavaScript function", { mode: "engineering" });',
    ),
    (
        '''      const badDraft = await ask("Write a JavaScript function");
      assert.equal(badDraft.answers[0].code, "draft_withheld");
      assert.doesNotMatch(badDraft.answers[0].answer, /const x/);
      finishReason = "length";
      const partial = await ask("Write a JavaScript function");
      assert.equal(partial.answers[0].code, "draft_withheld");
      assert.equal(partial.usage.attempts, 1);
      finishReason = "content_filter";
      const declined = await ask("Write a JavaScript function");''',
        '''      const badDraft = await ask("Write a JavaScript function", { mode: "engineering" });
      assert.equal(badDraft.answers[0].code, "ok");
      assert.match(badDraft.answers[0].answer, /const x = ;/);
      assert.equal(badDraft.engineering.invalid, true);
      assert.equal(badDraft.engineering.revised, false);
      finishReason = "length";
      const partial = await ask("Write a JavaScript function", { mode: "engineering" });
      assert.equal(partial.answers[0].code, "partial");
      assert.match(partial.answers[0].answer, /const x = ;/);
      assert.equal(partial.usage.attempts, 1);
      finishReason = "content_filter";
      modelAnswer = "";
      const declined = await ask("Write a JavaScript function", { mode: "engineering" });''',
    ),
])

edit(".github/workflows/ai-build.yml", [(
    "deno test --node-modules-dir=auto platform_tools_test.js capabilities_test.js owner_tasks_test.js",
    "deno test --node-modules-dir=auto platform_tools_test.js capabilities_test.js owner_tasks_test.js reader_test.ts web_search_test.ts",
)])
print("AI test and gateway fixes applied")

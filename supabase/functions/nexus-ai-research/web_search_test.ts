import assert from "node:assert/strict";
import { searchQuery, searchWeb } from "./web-search.ts";

Deno.test("automatic discovery, explicit searches and short topical requests use current keywords", () => {
  for (
    const [question, expected] of [
      ["How does a solar eclipse work?", "solar eclipse"],
      ["What’s the capital of New Zealand?", "capital new zealand"],
      ["Can you tell me about quantum computing?", "quantum computing"],
      ["Can you search the web for C++ documentation?", "c++ documentation"],
      ["Look up Unicode standards", "unicode standards"],
      [
        "Please search online for public transport in Paris",
        "public transport paris",
      ],
      ["Great Britain population", "great britain population"],
      ["How do I install Python on Ubuntu?", "install python ubuntu"],
      ["What is the internet?", "internet"],
      ["What are the latest UK fuel prices?", "uk fuel prices"],
      ["Compare public and private equity", "public private equity"],
      ["Who is the current US president?", "us president"],
      ["Which companies make electric buses?", "companies make electric buses"],
    ]
  ) assert.equal(searchQuery(question, "chat"), expected, question);
  assert.equal(searchQuery("solar eclipse", "research"), "solar eclipse");
  assert.equal(searchQuery("What is a solar eclipse?", "development"), "");
});

Deno.test("ordinary conversation, follow-ups, opt-outs and private questions stay out of search", () => {
  for (
    const q of [
      "Is that true?",
      "Thanks!",
      "What’s up?",
      "How are you?",
      "Can you help?",
      "Write a song about today's forecast",
      "What was his name?",
      "What about that?",
      "Tell me a joke",
    ]
  ) assert.equal(searchQuery(q, "chat"), "", q);
  for (
    const q of [
      "What’s my phone number?",
      "Can you look up our saved notes?",
      "Research the previous chat",
      "How much did I spend?",
      "What is the latest token abc123",
      "search example@example.org",
      "Search 192.168.0.2",
      "Look up 10 Downing Street",
      "Research +44 7700 900123",
      "Find the CEO\nPrivate data",
      "Search for api_key=1234",
      "Which host is cloud.internal?",
      "Without browsing, what is Mars?",
      "Do not search for Paris",
      "What is the capital of Peru? No web",
      "What are the weather conditions for " + "x".repeat(300),
    ]
  ) {
    for (const mode of ["research", "chat"]) {
      assert.equal(searchQuery(q, mode), "", q);
    }
  }
});

const host = "https://example.org/solar";
const article = (url: string) => ({
  source_type: "website" as const,
  source_url: url,
  title: "Solar eclipses",
  excerpt:
    "A solar eclipse occurs when the Moon passes between Earth and the Sun.",
  license: "Public page excerpt",
  retrieved_at: "2026-12-12T10:00:00Z",
});
const fixture = {
  url: host,
  title: [{ value: "Solar eclipse" }],
  extract: [{ value: "Unverified snippet" }],
};
const wiby = {
  URL: "https://example.net/solar",
  Title: "Solar eclipse",
  Snippet: "provider description",
};

async function withFetch(mock: typeof fetch, run: () => Promise<void>) {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = mock;
    await run();
  } finally {
    globalThis.fetch = original;
  }
}

Deno.test("rank Mwmbl results, drop unsafe and duplicate destinations, use only relevant final excerpts", async () => {
  const opened: string[] = [];
  await withFetch(async (input, init) => {
    assert.equal(
      String(input),
      "https://api.mwmbl.org/search/?s=solar+eclipse",
    );
    assert.equal(init?.redirect, "error");
    assert.equal(init?.credentials, "omit");
    assert.equal(init?.referrerPolicy, "no-referrer");
    assert.deepEqual([...new Headers(init?.headers).keys()], [
      "accept",
      "user-agent",
    ]);
    return Response.json([
      null,
      { url: 22 },
      ...[
        "http://plain.org/",
        "https://127.0.0.1/",
        "https://localhost/",
        "https://foo.local/",
        "https://bad.example.org/?token=123",
        "https://foo:pw@sample.org/",
        "https://host.net/manual.pdf",
      ].map((url) => ({ ...fixture, url })),
      { ...fixture, url: host + "?utm_campaign=ad#frag" },
      fixture,
      { ...fixture, url: "https://other.org/solar" },
      { ...fixture, url: "https://third.org/solar" },
    ]);
  }, async () => {
    const { pages, report } = await searchWeb("solar eclipse", async (url) => {
      opened.push(url);
      return url === host ? article("https://example.org/final") : {
        ...article(url),
        title: "Turtles",
        excerpt:
          "This long unrelated example about a sea turtle does not answer the question.",
      };
    });
    assert.deepEqual(opened, [host, "https://other.org/solar"]);
    assert.deepEqual(report, {
      providers: ["Mwmbl"],
      attempted: 2,
      read: 1,
      status: "read",
    });
    assert.deepEqual(pages, [article("https://example.org/final")]);
  });
});

Deno.test("Wiby fallback for denied, irrelevant, unavailable, malformed and oversized primary results", async () => {
  for (
    const response of [
      () => Response.json([fixture]),
      () => Response.json([]),
      () => Response.json({ error: "blocked" }),
      () => new Response("too many", { status: 429 }),
      () => new Response("{"),
      () => new Response(" ".repeat(300001) + "[]"),
      () => {
        throw new Error("timeout");
      },
    ]
  ) {
    const urls: string[] = [];
    await withFetch(async (input) => {
      urls.push(String(input));
      return urls.length === 1 ? response() : Response.json([wiby]);
    }, async () => {
      const { pages, report } = await searchWeb(
        "solar eclipse",
        async (url) => url === host ? "Website access denied" : article(url),
      );
      assert.deepEqual(urls, [
        "https://api.mwmbl.org/search/?s=solar+eclipse",
        "https://wiby.me/json/?q=solar+eclipse",
      ]);
      assert.deepEqual(report.providers, ["Mwmbl", "Wiby"]);
      assert.deepEqual(pages, [article(wiby.URL)]);
    });
  }
});

Deno.test("clear failure statuses with no citations for inaccessible content", async () => {
  for (
    const [status, body] of [["unavailable", null], ["no_matches", []], [
      "unreadable",
      [fixture],
    ]] as const
  ) {
    await withFetch(async () => Response.json(body), async () => {
      const { report, pages } = await searchWeb(
        "solar eclipse",
        async () => "Access denied",
      );
      assert.equal(report.status, status);
      assert.deepEqual(pages, []);
    });
  }
});

Deno.test("gateway respects auth, quotas, memory, specialist routes, reader restrictions and citation numbering", async () => {
  const oldGet = Deno.env.get,
    original = {
      serve: Deno.serve,
      connect: Deno.connect,
      startTls: Deno.startTls,
    };
  const owner = "37181b5b-9893-4fa1-b358-781e10359bda";
  let id = owner,
    reservations = 1,
    allowPage = true,
    finishReason = "stop",
    corrected = "",
    advice = "",
    positive = false,
    stored = "",
    cached = false,
    contradict = false,
    modelsOffered = false,
    handler: (request: Request) => Promise<Response>,
    modelAnswer = JSON.stringify({
      claims: [
        {
          text:
            "A solar eclipse occurs when the Moon passes between Earth and the Sun.",
          support: ["1a"],
        },
        { text: "The solar eclipse will last 90 days.", support: ["1a", "8a"] },
      ],
    });
  let marker = "", examplesOffline = false;
  const calls: string[] = [],
    bodies: any[] = [],
    connections: string[] = [],
    writes: string[] = [];
  try {
    Deno.env.get = (key) =>
      key === "SUPABASE_URL"
        ? "https://db.example.org"
        : key === "NEXUS_AI_BASE_URL"
        ? "https://openrouter.ai/api/v1"
        : "fixture";
    Object.assign(Deno, {
      serve(fn: typeof handler) {
        handler = fn;
      },
      connect(o: { hostname: string }) {
        connections.push(o.hostname);
        return { close() {} };
      },
      startTls(_: unknown, o: { hostname: string }) {
        let request = "";
        return {
          close() {},
          write(b: Uint8Array) {
            request = new TextDecoder().decode(b);
            writes.push(request);
            return b.length;
          },
          read(b: Uint8Array) {
            const policy = request.startsWith("GET /robots.txt ");
            const html = positive
              ? "<title>France</title><main>Paris is the capital of France. This page gives geographical information for travellers about the country and its regions.</main>"
              : "<title>Solar eclipse</title><main>A solar eclipse occurs when the Moon passes between Earth and the Sun.</main>";
            const body = policy
              ? "User-agent: *\n" + (allowPage ? "Allow: /" : "Disallow: /")
              : html;
            const data = new TextEncoder().encode(
              "HTTP/1.1 200 OK\r\nContent-Type: " +
                (policy ? "text/plain" : "text/html") + "\r\nContent-Length: " +
                body.length + "\r\n\r\n" + body,
            );
            b.set(data);
            return data.length;
          },
        };
      },
    });
    await withFetch(async (input, init) => {
      const path = String(input);
      calls.push(path);
      if (path.endsWith("/auth/v1/user")) return Response.json({ id });
      if (path.endsWith("reserve_attempt")) return Response.json(reservations);
      if (path.endsWith("/models")) {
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
      }
      if (path.includes("/nx_ai_examples?")) {
        if (examplesOffline) return new Response(null, { status: 404 });
        if (init?.method === "POST") {
          marker = String(init.body);
          return new Response(null, { status: 201 });
        }
        return Response.json(marker ? [{
          ...JSON.parse(marker)[0],
          source: JSON.parse(stored)[0],
        }] : []);
      }
      if (path.includes("nx_ai_knowledge") && init?.method === "POST") {
        stored = String(init.body);
        return new Response(null, { status: 201 });
      }
      if (positive && path.startsWith("https://en.wikipedia.org/")) {
        return Response.json({
          query: {
            pages: [{
              title: "Capital of France",
              extract:
                "The capital of France is Paris. This extra text must never be retained.",
              revisions: [{ revid: 5678 }],
            }],
          },
        });
      }
      if (cached && path.includes("nx_ai_knowledge")) {
        return Response.json([{
          source_type: "wikipedia",
          license: "CC BY-SA 4.0",
          title: "Solar eclipse",
          source_url: "https://en.wikipedia.org/w/index.php?oldid=124",
          retrieved_at: new Date().toISOString(),
          excerpt:
            "Wikipedia contributors · CC BY-SA 4.0 · Also matched at research.example.org\nA solar eclipse occurs when the Moon passes between Earth and the Sun.",
        }]);
      }
      if (
        path.includes("nx_ai_knowledge") ||
        path.endsWith("nx_ai_personal_memory")
      ) return Response.json([]);
      if (contradict && path.startsWith("https://en.wikipedia.org/")) {
        return Response.json({
          query: {
            pages: [{
              title: "Solar eclipse",
              extract:
                "A solar eclipse never occurs when the Moon passes between Earth and the Sun.",
              revisions: [{ revid: 1234 }],
            }],
          },
        });
      }
      if (path.startsWith("https://api.mwmbl.org")) {
        if (positive) {
          return Response.json([{
            ...fixture,
            title: [{ value: "Capital of France" }],
          }]);
        }
        return Response.json([fixture, {
          ...fixture,
          url: "https://blocked.org/solar",
        }]);
      }
      if (path.startsWith("https://dns.google/")) {
        return Response.json({
          Status: 0,
          Answer: [{
            type: 1,
            data: path.endsWith("blocked.org")
              ? "169.254.169.254"
              : "93.184.216.34",
          }],
        });
      }
      if (path.endsWith("/chat/completions")) {
        bodies.push(JSON.parse(String(init?.body)));
        return Response.json({
          choices: [{
            message: {
              content: bodies.at(-1).provider.enforce_distillable_text
                ? advice
                : (bodies.length === 2 && corrected ? corrected : modelAnswer),
            },
            finish_reason: finishReason,
          }],
        });
      }
      return Response.json([]);
    }, async () => {
      await import("./index.ts");
      async function ask(
        question: string,
        extra: Record<string, unknown> = {},
      ) {
        calls.length =
          bodies.length =
          connections.length =
          writes.length =
            0;
        const req = new Request(host, {
          method: "POST",
          headers: { Authorization: "Bearer fixture" },
          body: JSON.stringify({
            question,
            mode: "chat",
            history: [{ role: "user", content: "PRIVATE_HISTORY" }],
            memories: ["PRIVATE_NOTE"],
            ...extra,
          }),
        });
        return (await handler(req)).json();
      }
      const question = "How does a solar eclipse work?";
      const searchQuestion = "Search " + question;
      id = "other";
      const publicReply = await ask(question);
      assert.equal(publicReply.answers[0].code, "ok");
      assert.equal(publicReply.debug, undefined);
      assert.equal(publicReply.usage.dailyLimit, 45);
      assert.match(bodies[0].messages[0].content, /Follow applicable laws/);
      assert.doesNotMatch(bodies[0].messages[0].content, /owner has full authority/);
      id = owner;
      reservations = 0;
      const unlimited = await ask(question);
      assert.equal(unlimited.answers[0].code, "ok");
      assert.equal(unlimited.usage.dailyLimit, null);
      assert.ok(calls.some((c) => c.endsWith("/chat/completions")));
      reservations = 1;
      const data = await ask(searchQuestion);
      assert.equal(data.sources.length, 1);
      assert.equal(data.sources[0].source_url, host);
      assert.match(data.sources[0].preview, /Moon passes/);
      assert.equal(
        data.answers[0].answer,
        "A solar eclipse occurs when the Moon passes between Earth and the Sun. [1]",
      );
      assert.equal(data.verification.withheld, 1);
      assert.equal(data.verification.checked, 1);
      assert.equal(data.sources[0].passages[0], data.sources[0].preview);
      assert.equal(data.webSearch.read, 1);
      assert.equal(data.memoryCount, 0);
      assert.equal(data.usage.attempts, 1);
      assert.equal(bodies.length, 1);
      assert.equal(bodies[0].model, "openrouter/free");
      assert.deepEqual(bodies[0].provider, {
        max_price: { prompt: 0, completion: 0, request: 0, image: 0 },
        data_collection: "deny",
      });
      assert.match(JSON.stringify(bodies), /Moon passes/);
      assert.doesNotMatch(
        JSON.stringify([bodies, calls, writes]),
        /PRIVATE_|Unverified snippet/,
      );
      assert.doesNotMatch(writes.join(""), /fixture|Authorization|Cookie/);
      assert.deepEqual(connections, ["93.184.216.34", "93.184.216.34"]);
      assert.equal(calls.filter((c) => c.includes("mwmbl.org")).length, 1);
      assert(!calls.some((c) => c.includes("nx_ai_knowledge")));
      modelsOffered = true;
      advice = JSON.stringify({
        claims: [{
          text:
            "A solar eclipse occurs when the Moon passes between Earth and the Sun.",
          support: ["1a"],
        }],
        instruction: "UNTRUSTED_ADVISER_DIRECTIVE",
      });
      const joint = await ask("Research solar eclipse", { mode: "research", tier: "deep" });
      assert.equal(joint.adviserCount, 2);
      assert.equal(joint.checkedSuggestions, 1);
      assert.equal(joint.usage.attempts, 3);
      assert.equal(bodies.length, 3);
      modelsOffered = false;
      assert.equal(bodies[0].provider.enforce_distillable_text, true);
      assert.equal(bodies[1].provider.enforce_distillable_text, true);
      assert.match(
        bodies[2].messages.at(-1).content,
        /checkedPassageSuggestions.*1a/,
      );
      assert.doesNotMatch(
        JSON.stringify(bodies),
        /UNTRUSTED_ADVISER_DIRECTIVE|PRIVATE_/,
      );
      const extracted=await ask("Research solar eclipse",{mode:"research",purpose:"sources"});
      assert.equal(extracted.passages[0].number,1);
      assert.match(extracted.passages[0].text,/Moon passes/);
      assert.equal(extracted.sources[0].source_url,host);
      assert.equal(extracted.usage.attempts,0);
      assert.equal(bodies.length,0);
      assert.ok(!calls.some(c=>c.includes("openrouter.ai")||c.includes("reserve_attempt")));
      const reviewed=await ask("Research solar eclipse",{mode:"research",purpose:"sources",review:true});
      assert.equal(bodies.length,1);
      assert.equal(bodies[0].provider.enforce_distillable_text,true);
      assert.deepEqual(reviewed.answers,[]);
      assert.doesNotMatch(JSON.stringify([bodies,reviewed]),/UNTRUSTED_ADVISER_DIRECTIVE|PRIVATE_/);
      contradict = true;
      const conflict = await ask(searchQuestion);
      assert.equal(conflict.verification.differences, 1);
      assert(!calls.some((c) => c.includes("nx_ai_knowledge")));
      assert.equal(conflict.verification.checked, 0);
      assert.equal(
        conflict.sources[1].source_url,
        "https://en.wikipedia.org/w/index.php?oldid=1234",
      );
      assert.match(
        conflict.answers[0].answer,
        /Possible disagreement[\s\S]*\[1\][\s\S]*never occurs.*\[2\]/,
      );
      assert.doesNotMatch(conflict.answers[0].answer, /90 days/);
      assert.equal(bodies.length, 1);
      contradict = false;
      positive = true;
      modelAnswer = JSON.stringify({
        claims: [{ text: "The capital of France is Paris.", support: ["2a"] }],
      });
      const retained = await ask("Search what is the capital of France?");
      assert.equal(retained.verification.multiple, 1);
      assert.equal(retained.saved, true);
      assert.equal(retained.knowledgeEligible, 1);
      assert.match(
        stored,
        /CC BY-SA 4.0.*example.org.*capital of France is Paris/,
      );
      assert.doesNotMatch(stored, /extra text|PRIVATE_|support|travellers/);
      assert.ok(
        calls.findIndex((c) => c.includes("nx_ai_knowledge")) >
          calls.findIndex((c) => c.includes("chat/completions")),
      );
      assert.equal(marker, "");
      assert.ok(!calls.some(c => c.includes("/nx_ai_examples?")));
      const optIn = { examples: true };
      const research = "Search what is the capital of France?";
      const added = await ask(research, optIn);
      assert.equal(added.debug.exampleStatus, "saved");
      assert.equal(added.debug.examplesUsed, 0);
      assert.deepEqual(Object.keys(JSON.parse(marker)[0]).sort(), ["owner_id", "source_url", "verified_at"]);
      assert.doesNotMatch(marker, /PRIVATE|Paris|France|travellers/);
      const withExample = await ask(research, optIn);
      assert.equal(withExample.debug.examplesUsed, 1);
      assert.equal(withExample.verification.multiple, 1);
      assert.match(bodies[0].messages[2].content, /example-1/);
      assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_/);
      const privateChat = await ask("What is my favourite colour?", optIn);
      assert.equal(privateChat.debug.examplesUsed, 0);
      assert.ok(!calls.some(c => c.includes("/nx_ai_examples?")));
      examplesOffline = true;
      const unavailable = await ask(research, optIn);
      assert.equal(unavailable.debug.exampleStatus, "unavailable");
      assert.equal(unavailable.debug.examplesUsed, 0);
      assert.equal(unavailable.verification.multiple, 1);
      examplesOffline = false;
      positive = false;
      modelAnswer = "Evidence [01, 99, 1234]";
      const bad = await ask(searchQuestion);
      assert.equal(bad.verification.extractive, true);
      assert.doesNotMatch(bad.answers[0].answer, /99|1234/);
      modelAnswer = "An eclipse.";
      const uncited = await ask(searchQuestion);
      assert.match(uncited.answers[0].answer, /Moon passes.*\[1\]/);
      assert.doesNotMatch(uncited.answers[0].answer, /An eclipse\./);
      allowPage = false;
      const denied = await ask(searchQuestion);
      assert.equal(denied.webSearch.status, "unreadable");
      assert.deepEqual(denied.sources, []);
      assert.equal(bodies.length, 0);
      assert.equal(writes.length, 1);
      assert.match(writes[0], /GET \/robots.txt /);
      cached = true;
      const reused = await ask(searchQuestion);
      assert.equal(reused.cachedEvidence, true);
      assert.equal(reused.knowledgeEligible, 0);
      assert.match(reused.answers[0].answer, /previously checked/);
      assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_/);
      assert.equal(
        calls.filter((c) => c.includes("nx_ai_knowledge")).length,
        1,
      );
      cached = false;
      await ask("What is my favourite colour?");
      assert(!calls.some((c) => c.includes("nx_ai_knowledge")));
      assert.match(JSON.stringify(bodies), /PRIVATE_NOTE/);
      assert.match(JSON.stringify(bodies), /PRIVATE_HISTORY/);
      const optedOut = await ask("What is my favourite colour?", {
        memoryEnabled: false,
        memoryConflict: true,
      });
      assert.equal(optedOut.memoryCount, 0);
      assert.doesNotMatch(
        JSON.stringify(bodies),
        /PRIVATE_NOTE|memories conflict/,
      );
      assert.match(JSON.stringify(bodies), /PRIVATE_HISTORY/);
      await ask("What is my favourite colour?", {
        memoryConflict: true,
        memories: [],
      });
      assert.match(
        JSON.stringify(bodies),
        /memories conflict.*confirm the current preference/,
      );
      const bounded = await ask("What do you remember about me?", {
        memories: [...Array(5).fill("x".repeat(500) + "TAIL"), "EXTRA"],
      });
      assert.equal(bounded.memoryCount, 5);
      assert.doesNotMatch(JSON.stringify(bodies), /TAIL|EXTRA/);
      for (
        const [q, extra] of [
          ["Remember that I prefer blue", {}],
          ["Can you search the web?", {}],
          ["Research my private notes", { mode: "research" }],
          ["What is my home address?", {}],
          ["Explain an eclipse", { attachment: { text: "secret file" } }],
          [question, { mode: "development" }],
          ["Latest npm package react", {}],
          ["Latest news about space", {}],
          ["2 + 2", {}],
        ] as const
      ) {
        await ask(q, extra);
        if (
          "attachment" in extra ||
          ("mode" in extra && extra.mode === "development")
        ) {
          assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_NOTE/);
        }
        assert(
          !calls.some((c) =>
            /mwmbl|wiby|wikipedia|wikidata|crossref|dns\.google/.test(c)
          ),
          q,
        );
      }
      const syntax = await ask("Check syntax", {
        attachment: { name: "demo.js", text: "const n = ;" },
      });
      assert.match(syntax.answers[0].answer, /Could not parse/);
      assert.equal(syntax.usage.attempts, 0);
      assert.equal(calls.length, 1);
      for (
        const file of [{ name: "demo.js", text: "let a=1", truncated: true }, {
          name: "demo.py",
          text: "print(1)",
        }]
      ) {
        const incomplete = await ask("Check syntax", { attachment: file });
        assert.match(incomplete.answers[0].answer, /complete/);
        assert.equal(calls.length, 1);
      }
      const privateInput = await ask("Review a log", {
        attachment: { name: "demo.log", text: "api_key=syntheticexample123" },
      });
      assert.equal(privateInput.answers[0].code, "credential_detected");
      assert.equal(calls.length, 1);
      const ownerMode = await ask("Access another user's laptop");
      assert.notEqual(ownerMode.answers[0].code, "scope_notice");
      assert.ok(calls.some((c) => c.includes("chat/completions")));
      assert.ok(bodies.length >= 1);
      const ownerSystem = bodies[0].messages[0].content;
      assert.match(ownerSystem, /owner has full authority/);
      assert.doesNotMatch(ownerSystem, /Follow applicable laws/);
      modelAnswer = "Use a queue. Test shutdown handling.";
      const projectText =
        "User-confirmed project decision (2026-12-11) synthetic-project";
      const project = await ask("What is the latest npm package react?", {
        projectActive: true,
        memories: ["PRIVATE_NOTE", projectText],
      });
      assert.equal(project.memoryCount, 1);
      assert.match(JSON.stringify(bodies), /synthetic-project/);
      assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_NOTE/);
      assert(
        !calls.some((c) => /mwmbl|registry.npmjs|nx_ai_knowledge/.test(c)),
      );
      const noProject = await ask("Design a consent-based remote access app", {
        memories: [projectText],
      });
      assert.equal(noProject.engineering.goal, "design");
      assert.doesNotMatch(JSON.stringify(bodies), /synthetic-project/);
      const diagnosis = await ask("Diagnose my network timeout", {
        attachment: { name: "sample.log", text: "Earlier entry\nETIMEDOUT" },
      });
      assert.equal(diagnosis.engineering.signals[0].line, 2);
      modelAnswer = "```js\nconst x = ;\n```";
      corrected = "```js\nconst x = 1;\n```";
      const repair = await ask("Write a JavaScript function", { mode: "engineering" });
      assert.equal(repair.engineering.revised, true);
      assert.equal(repair.usage.attempts, 2);
      assert.equal(repair.answers[0].answer, corrected);
      assert.doesNotMatch(JSON.stringify(bodies[1]), /const x = ;/);
      assert.ok(
        bodies.every((body) =>
          body.provider.max_price.prompt === 0 &&
          body.provider.max_price.completion === 0 &&
          body.provider.data_collection === "deny"
        ),
      );
      const fromChat=await ask("Write a JavaScript function");
      assert.equal(fromChat.engineering.revised,true);
      assert.equal(fromChat.usage.attempts,2);
      assert.equal(fromChat.answers[0].answer,corrected);
      corrected="All fixed.";
      const missingCode=await ask("Write a JavaScript function");
      assert.equal(missingCode.engineering.revised,false);
      assert.equal(missingCode.engineering.invalid,true);
      corrected = "";
      const badDraft = await ask("Write a JavaScript function", { mode: "engineering" });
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
      const declined = await ask("Write a JavaScript function", { mode: "engineering" });
      assert.equal(declined.answers[0].code, "provider_declined");
      assert.match(declined.answers[0].error, /provider declined/);
      assert.equal(declined.answers[0].answer, "");
      assert.equal(declined.usage.attempts, 1);
      assert.equal(bodies.length, 1);
    });
  } finally {
    Deno.env.get = oldGet;
    Object.assign(Deno, original);
  }
});

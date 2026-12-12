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
    contradict = false,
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
  const calls: string[] = [],
    bodies: any[] = [],
    connections: string[] = [],
    writes: string[] = [];
  try {
    Deno.env.get = (key) =>
      key === "SUPABASE_URL" ? "https://db.example.org" : "fixture";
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
            const html =
              "<title>Solar eclipse</title><main>A solar eclipse occurs when the Moon passes between Earth and the Sun.</main>";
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
            message: { content: modelAnswer },
            finish_reason: "stop",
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
      id = "other";
      assert.equal((await ask(question)).error, "Owner-only pilot");
      assert.equal(calls.length, 1);
      id = owner;
      reservations = 0;
      assert.equal((await ask(question)).answers[0].code, "daily_limit");
      assert.equal(calls.length, 2);
      reservations = 1;
      const data = await ask(question);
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
        max_price: { prompt: 0, completion: 0 },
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
      contradict = true;
      const conflict = await ask(question);
      assert.equal(conflict.verification.differences, 1);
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
      modelAnswer = "Evidence [01, 99, 1234]";
      const bad = await ask(question);
      assert.equal(bad.verification.extractive, true);
      assert.doesNotMatch(bad.answers[0].answer, /99|1234/);
      modelAnswer = "An eclipse.";
      const uncited = await ask(question);
      assert.match(uncited.answers[0].answer, /Moon passes.*\[1\]/);
      assert.doesNotMatch(uncited.answers[0].answer, /An eclipse\./);
      allowPage = false;
      const denied = await ask(question);
      assert.equal(denied.webSearch.status, "unreadable");
      assert.deepEqual(denied.sources, []);
      assert.equal(bodies.length, 0);
      assert.equal(writes.length, 1);
      assert.match(writes[0], /GET \/robots.txt /);
      await ask("What is my favourite colour?");
      assert.match(JSON.stringify(bodies), /PRIVATE_NOTE/);
      assert.match(JSON.stringify(bodies), /PRIVATE_HISTORY/);
      const optedOut = await ask("What is my favourite colour?", {
        memoryEnabled: false,
        memoryConflict: true,
      });
      assert.equal(optedOut.memoryCount, 0);
      assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_NOTE|memories conflict/);
      assert.match(JSON.stringify(bodies), /PRIVATE_HISTORY/);
      await ask("What is my favourite colour?", { memoryConflict: true, memories: [] });
      assert.match(JSON.stringify(bodies), /memories conflict.*confirm the current preference/);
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
        if ("attachment" in extra || ("mode" in extra && extra.mode === "development")) {
          assert.doesNotMatch(JSON.stringify(bodies), /PRIVATE_NOTE/);
        }
        assert(
          !calls.some((c) =>
            /mwmbl|wiby|wikipedia|wikidata|crossref|dns\.google/.test(c)
          ),
          q,
        );
      }
    });
  } finally {
    Deno.env.get = oldGet;
    Object.assign(Deno, original);
  }
});

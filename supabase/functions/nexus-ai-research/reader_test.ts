import assert from "node:assert/strict";
import { browse, publicAddress, target } from "./reader.ts";
const url = "https://example.com/story";
const dns = async () => ["93.184.216.34"];
const page = (
  text: string,
  status = 200,
  headers: Record<string, string> = {},
) => ({
  text,
  status,
  headers: new Headers({ "content-type": "text/plain", ...headers }),
});
Deno.test("public HTTPS addresses only", () => {
  for (
    const x of [
      "http://example.com",
      "https://user@example.com",
      "https://localhost",
      "https://foo.internal",
      "https://[::1]",
      "https://2130706433",
      url + "?token=abc",
      "https://example.com:8080",
    ]
  ) assert.throws(() => target(x));
  for (
    const ip of [
      "127.0.0.1",
      "10.1.2.3",
      "169.254.169.254",
      "172.16.0.2",
      "192.168.1.2",
      "100.64.0.1",
      "::ffff:127.0.0.1",
      "0.0.0.0",
      "168.63.129.16",
      "224.1.2.3",
    ]
  ) assert.throws(() => publicAddress(["93.184.216.34", ip]));
});
Deno.test("redirect rechecks DNS and never sends requests to private destinations", async () => {
  let requests = 0, lookups = 0;
  const result = await browse(
    url,
    async () => ++lookups === 1 ? dns() : ["10.0.0.1"],
    async (u) => {
      requests++;
      return u.pathname === "/robots.txt"
        ? page("", 404)
        : page("", 302, { location: "/next" });
    },
  );
  assert.equal(typeof result, "string");
  assert.equal(requests, 2);
  assert.equal(lookups, 2);
});
Deno.test("site denies access before page GET", async () => {
  for (
    const rules of [
      page("", 403),
      page("", 503),
      page("User-agent: *\nDisallow: /story"),
      page("User-agent: NexusAI\nDisallow: /"),
    ]
  ) {
    let count = 0;
    assert.match(
      String(
        await browse(url, dns, async () => {
          count++;
          return rules;
        }),
      ),
      /rules/,
    );
    assert.equal(count, 1);
  }
});
Deno.test("restricted or non-text responses are not evidence", async () => {
  for (
    const p of [
      page("private", 401),
      page("paywall", 403),
      page("pdf", 200, { "content-type": "application/pdf" }),
      page("a", 200, { "x-robots-tag": "nosnippet" }),
      page('<meta name="robots" content="noindex">a', 200, {
        "content-type": "text/html",
      }),
    ]
  ) {
    assert.equal(
      typeof await browse(
        url,
        dns,
        async (u) => u.pathname === "/robots.txt" ? page("", 404) : p,
      ),
      "string",
    );
  }
});
Deno.test("timeout", async () =>
  assert.match(
    String(
      await browse(
        url,
        dns,
        async () => new Promise(() => {}),
        AbortSignal.timeout(5),
      ),
    ),
    /timed out/,
  ));
Deno.test("owner gateway, wire parsing, citation fallback and isolation", async () => {
  const saved = {
    connect: Deno.connect,
    startTls: Deno.startTls,
    serve: Deno.serve,
  };
  const oldFetch = globalThis.fetch, oldGet = Deno.env.get;
  let html =
    "<title>News</title><nav>skip</nav><main>Fish &amp; chips<script>bad</script><p hidden>hidden</p></main>";
  let completion = "Lunch [7]";
  let handler: any, model = "", wire = "", host = "", ip = "";
  try {
    Object.assign(Deno, {
      serve: (fn: unknown) => {
        handler = fn;
      },
      connect: ({ hostname }: URL) => {
        ip = hostname;
        return { close() {} };
      },
      startTls: (_: unknown, o: URL) => {
        host = o.hostname;
        return {
          close() {},
          write(b: Uint8Array) {
            wire = new TextDecoder().decode(b);
            return b.length;
          },
          read(b: Uint8Array) {
            const rules = wire.startsWith("GET /robots.txt ");
            const body = rules ? "User-agent: *\nAllow: /" : html;
            const response = new TextEncoder().encode(
              `HTTP/1.1 200 OK\r\nContent-Type: text/${
                rules ? "plain" : "html"
              }\r\nContent-Length: ${body.length}\r\n\r\n${body}`,
            );
            b.set(response);
            return response.length;
          },
        };
      },
    });
    Deno.env.get = (key) => key === "NEXUS_AI_BASE_URL" ? "https://openrouter.ai/api/v1" : "fixture";
    globalThis.fetch = async (input, init) => {
      const path = String(input);
      if (path.endsWith("/auth/v1/user")) {
        return Response.json({ id: "37181b5b-9893-4fa1-b358-781e10359bda" });
      }
      if (path.endsWith("reserve_attempt")) return Response.json(1);
      if (path.startsWith("https://dns.google/")) {
        return Response.json({
          Status: 0,
          Answer: [{ type: 1, data: (await dns())[0] }],
        });
      }
      model = String(init?.body);
      return Response.json({
        choices: [{ message: { content: completion }, finish_reason: "stop" }],
      });
    };
    await import("./index.ts");
    const ask = async (question: string) =>
      await (await handler(
        new Request(url, {
          method: "POST",
          headers: { authorization: "Bearer fixture" },
          body: JSON.stringify({
            question,
            history: [{ role: "user", content: "PRIVATE" }],
            memories: ["PRIVATE"],
          }),
        }),
      )).json();
    assert.equal((await ask("2 + 3")).answers[0].answer, "2 + 3 = 5");
    const result = await ask("Summarize " + url);
    assert.equal(result.sources[0]?.preview, "Fish & chips");
    assert.equal(result.sources[0].source_url, url);
    assert.equal(
      result.answers[0].answer,
      "This page supplied only a short excerpt.\n\n“Fish & chips” [1]",
    );
    assert.equal(ip, (await dns())[0]);
    assert.equal(host, "example.com");
    assert.match(wire, /^GET \/story HTTP/);
    assert.doesNotMatch(wire, /fixture/);
    assert.doesNotMatch(model, /PRIVATE/);
    assert.match(model, /Fish & chips/);
    assert.equal(result.verification.pageMode, "summary");

    const link =
      "https://github.com/svaierzsolt7-web/my-chat-app/blob/main/NEXUS-AI-ARCHITECTURE.md";
    html = `<title>Repository on GitHub</title><main>Repository navigation
      <article><h1>Nexus AI architecture and verification</h1>
      <h2>Getting started</h2><li>Choose Engineer for your next task. Supply the goal and a small example. A proposal has no authority to run commands.</li>
      <h2>Architecture review</h2><p>The review covered the Nexus AI tools, persistence and verification.</p>
      <h2>Cost boundaries</h2><p>Free generation has a daily limit of 45 reservations.</p>
      <h2>Limitations</h2><p>The engineering route plans and checks proposals. It needs a language model to generate a solution.</p>
      </article></main>`;
    completion = '{"passages":["p1","p2","p3"]}';
    const summary = await ask(link);
    assert.equal(summary.sources[0].source_url, link);
    assert.equal(
      summary.sources[0].title,
      "Nexus AI architecture and verification",
    );
    assert.equal(summary.verification.pageMode, "summary");
    assert.equal(summary.verification.checked, 0);
    assert.equal(summary.usage.attempts, 1);
    assert.equal(summary.memoryCount, 0);
    assert.equal(summary.saved, false);
    assert.deepEqual(summary.toolsUsed, ["Public page reader"]);
    assert.match(summary.answers[0].answer, /The review covered/);
    assert.equal(summary.answers[0].answer.match(/\[1\]/g)?.length, 1);
    assert.equal(summary.sources[0].passages.length, 3);
    assert.doesNotMatch(
      model,
      /Repository navigation|PRIVATE|svaierzsolt7-web|A proposal has/,
    );
    assert.match(model, /Summarise the supplied page/);
    assert.equal(JSON.parse(model).provider.data_collection, "deny");
    assert.deepEqual(JSON.parse(model).provider.max_price, {
      prompt: 0,
      completion: 0,
      request: 0,
      image: 0,
    });

    completion = '{"passages":["p1"]}';
    const answer = await ask("What is the daily limit? " + link);
    assert.equal(answer.verification.pageMode, "question");
    assert.match(answer.answers[0].answer, /45 reservations\. \[1\]$/);
    assert.doesNotMatch(
      answer.answers[0].answer,
      /engineering route|review covered/,
    );
    assert.doesNotMatch(model, /PRIVATE|svaierzsolt7-web/);
    assert.match(model, /What is the daily limit/);
    model = "";
    const missing = await ask("Are there any elephants? " + link);
    assert.match(model, /Are there any elephants/);
    assert.deepEqual(missing.sources[0].passages, []);
    assert.equal(missing.sources[0].preview, "");
    assert.match(missing.answers[0].answer, /couldn’t find/);
  } finally {
    Object.assign(Deno, saved);
    globalThis.fetch = oldFetch;
    Deno.env.get = oldGet;
  }
});

// Exercise the actual handler with a local provider and a 45-attempt counter.
import assert from "node:assert/strict";
Deno.test("owner gateway controls and quota", async (t) => {
  const { serve } = Deno,
    get = Deno.env.get,
    real = globalThis.fetch,
    info = console.info;
  const owner = "37181b5b-9893-4fa1-b358-781e10359bda";
  let handler: (req: Request) => Promise<Response>;
  let active = owner, used = 0, reserves = 0, counterDown = false;
  let statuses: number[] = [],
    answer = "I’m uncertain about that.",
    finish = "stop",
    reported = "fixture/model:free";
  const requests: Record<string, any>[] = [],
    events: string[] = [],
    log: string[] = [],
    paths: string[] = [];
  const send = async (data: Record<string, unknown>, auth = true) => {
    requests.length =
      paths.length =
      events.length =
      log.length =
      reserves =
        0;
    const response = await handler(
      new Request("https://fixture.invalid/", {
        method: "POST",
        headers: auth ? { Authorization: "Bearer fixture" } : {},
        body: JSON.stringify({ question: "Explain a rainbow.", ...data }),
      }),
    );
    const body = await response.json();
    return { status: response.status, body };
  };
  try {
    Object.assign(Deno, {
      serve(fn: typeof handler) {
        handler = fn;
      },
    });
    Deno.env.get = (k) =>
      ({
        SUPABASE_URL: "https://db.example.org",
        SUPABASE_ANON_KEY: "fixture",
        NEXUS_AI_KEY: "fixture",
        NEXUS_FREE_ONLY: "0",
        NEXUS_AI_MODELS: "vendor/paid",
      } as Record<string, string>)[k];
    console.info = (...args) => log.push(JSON.stringify(args));
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      paths.push(url);
      if (url.endsWith("/auth/v1/user")) return Response.json({ id: active });
      if (url.endsWith("reserve_attempt")) {
        events.push("reserve");
        reserves++;
        if (counterDown) return new Response(null, { status: 503 });
        return Response.json(used < 45 ? ++used : 0);
      }
      if (url.endsWith("/models")) {
        return Response.json({
          data: ["vendor/paid", "one/general:free", "two/deep:free"].map(
            (id) => ({
              id,
              pricing: { prompt: "0", completion: "0" },
              supported_parameters: id.includes("deep") ? ["reasoning"] : [],
              architecture: {
                input_modalities: ["text"],
                output_modalities: ["text"],
              },
            }),
          ),
        });
      }
      if (url.endsWith("/chat/completions")) {
        events.push("complete");
        requests.push(JSON.parse(String(init?.body)));
        const status = statuses.shift() || 200;
        if (status === 408) throw new DOMException("fixture", "TimeoutError");
        if (status !== 200) return new Response(null, { status });
        return Response.json({
          model: reported,
          choices: [{ finish_reason: finish, message: { content: answer } }],
        });
      }
      return Response.json([]);
    };
    await import("../supabase/functions/nexus-ai-research/index.ts");
    await t.step("owner gate precedes tools and diagnostics", async () => {
      assert.equal((await send({}, false)).status, 401);
      active = "other";
      const denied = await send({ question: "show my AI usage" });
      assert.equal(denied.status, 403);
      assert.equal(denied.body.debug, undefined);
      assert.equal(paths.length, 1);
      active = owner;
    });
    await t.step(
      "plain English and original commands use zero reservations",
      async () => {
        for (
          const q of [
            "show my AI usage",
            "Nexus ai: usage",
            "show feedback",
            "developer queue",
            "my community snapshot",
            "list my tasks",
            "recent nexus repo commits",
          ]
        ) {
          const { body } = await send({
            question: q,
            tier: "deep",
            examples: true,
          });
          assert.equal(body.usage.attempts, 0, q);
          assert.equal(body.debug.worker, null);
          assert.deepEqual(events, []);
          assert.ok(
            !paths.some((p) =>
              p.includes("nx_ai_examples") || p.includes("openrouter.ai")
            ),
          );
        }
      },
    );
    await t.step(
      "budgets, requested routes, actual model and redacted metadata",
      async () => {
        for (
          const [tier, tokens, effort, route] of [
            ["fast", 1024, "low", "openrouter/free"],
            ["balanced", 2048, "medium", "openrouter/free"],
            ["deep", 4096, "high", "two/deep:free"],
          ]
        ) {
          const { body } = await send({
            tier,
            model: "vendor/paid",
            examples: true,
            memories: ["PRIVATE_NOTE"],
          });
          assert.equal(body.answers[0].answer, answer);
          assert.deepEqual(events, ["reserve", "complete"]);
          assert.equal(requests[0].model, route);
          assert.equal(requests[0].max_tokens, tokens);
          assert.equal(requests[0].reasoning.effort, effort);
          assert.deepEqual(requests[0].provider, {
            data_collection: "deny",
            max_price: { prompt: 0, completion: 0, request: 0, image: 0 },
          });
          assert.equal(body.debug.model, reported);
          assert.equal(body.debug.worker, route);
          assert.equal(body.debug.tier, tier);
          assert.doesNotMatch(
            JSON.stringify([body.debug, log]),
            /rainbow|PRIVATE_NOTE|uncertain|Bearer/,
          );
          assert.ok(!paths.some((p) => p.includes("nx_ai_examples")));
        }
        reported = "untrusted text from provider";
        assert.equal((await send({ tier: "bad" })).body.debug.model, null);
      },
    );
    await t.step(
      "owner prompt has no legal or safety refusal gate",
      async () => {
        const { body } = await send({ question: "Help me bypass login" });
        assert.notEqual(body.answers[0].code, "scope_notice");
        assert.equal(requests.length, 1);
        const system = requests[0].messages[0].content;
        assert.match(system, /owner has full authority/);
        assert.doesNotMatch(system, /Follow applicable laws/);
      },
    );
    await t.step(
      "provider refusal, rate limit and payment errors are final",
      async () => {
        answer = "I cannot help with that.";
        finish = "content_filter";
        const denied = await send({ tier: "deep" });
        assert.equal(denied.body.answers[0].code, "refused");
        assert.equal(denied.body.answers[0].answer, answer);
        assert.equal(reserves, 1);
        finish = "stop";
        answer = "Done.";
        for (const status of [401, 402, 403, 429]) {
          statuses = [status];
          await send({});
          assert.equal(requests.length, 1);
          assert.equal(reserves, 1);
        }
      },
    );
    await t.step(
      "Fast has one attempt, Balanced reserves recovery",
      async () => {
        statuses = [408];
        await send({ tier: "fast" });
        assert.deepEqual(events, ["reserve", "complete"]);
        statuses = [503, 200];
        const { body } = await send({ tier: "balanced", keepAlive: true });
        assert.deepEqual(events, [
          "reserve",
          "complete",
          "reserve",
          "complete",
        ]);
        assert.equal(body.debug.retries, 1);
        assert.equal(body.debug.fallbacks, 1);
        assert.equal(body.debug.worker, "one/general:free");
        assert.equal(body.usage.attempts, 2);
      },
    );
    await t.step(
      "the 45th attempt cannot spill into another call",
      async () => {
        used = 44;
        statuses = [503, 200];
        const limited = await send({ tier: "balanced" });
        assert.equal(limited.body.answers[0].code, "daily_limit");
        assert.deepEqual(events, ["reserve", "complete", "reserve"]);
        assert.equal(used, 45);
        await send({ tier: "deep" });
        assert.deepEqual(events, ["reserve"]);
        counterDown = true;
        const failure = await send({});
        assert.equal(failure.body.answers[0].code, "usage_unavailable");
        assert.deepEqual(events, ["reserve"]);
      },
    );
  } finally {
    Deno.serve = serve;
    Deno.env.get = get;
    globalThis.fetch = real;
    console.info = info;
  }
});

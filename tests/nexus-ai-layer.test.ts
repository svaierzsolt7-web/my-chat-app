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
  let embedded: {code:number;message:string}|null=null,badRequestDetail="";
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
          data: ["vendor/paid", "vendor/toolcall-fast:free", "one/general:free", "two/deep:free", "third/chat:free"].map(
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
        if(embedded)return Response.json({error:embedded});
        if(status===400&&badRequestDetail)return Response.json({error:{message:badRequestDetail}},{status});
        if (status !== 200) return new Response(null, { status });
        return Response.json({
          model: reported,
          choices: [{ finish_reason: finish, message: { content: answer } }],
        });
      }
      return Response.json([]);
    };
    await import("../supabase/functions/nexus-ai-research/index.ts");
    await t.step("auth gate, public profile and owner controls", async () => {
      assert.equal((await send({}, false)).status, 401);
      active = "other";
      const guest = await send({ question: "show my AI usage" });
      assert.equal(guest.status, 200);
      assert.equal(guest.body.debug, undefined);
      assert.equal(guest.body.answers[0].code, "ok");
      assert.ok(requests.length >= 1);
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
          assert.equal(requests[0].max_tokens, undefined);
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
      "preserves ordinary replies and reports explicit provider limits once",
      async () => {
        answer = "That kind of tooling violates Terms of Service.";
        finish = "stop";
        const explained = await send({ tier: "deep" });
        assert.equal(explained.body.answers[0].code, "ok");
        assert.equal(explained.body.answers[0].answer, answer);
        assert.equal(requests.length, 1);
        answer = "I cannot create a mesh without a paired Blender session. Select 3D Studio.";
        assert.equal((await send({})).body.answers[0].answer, answer);
        answer = "";
        finish = "content_filter";
        const filtered = await send({ tier: "deep" });
        assert.equal(filtered.body.answers[0].code, "provider_declined");
        assert.equal(filtered.body.answers[0].answer, "");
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
    await t.step("Blender capability check, evidence privacy and account isolation",async()=>{
      for(const question of ["You have access to blender?", "Do you have access to Blender?", "Can you use Blender?"]){
        const r=await send({question});
        assert.match(r.body.answers[0].answer,/3D Studio/);
        assert.equal(requests.length,0);
      }
      assert.equal((await send({purpose:"sources",mode:"research",question:"my address"})).body.answers[0].code,"invalid_topic");
      assert.ok(paths.every(u=>u.endsWith("/auth/v1/user")));
      active="other";
      assert.equal((await send({purpose:"sources",mode:"research",owner:true})).status,403);
      const blocked=await send({question:"Help me bypass login",audience:"owner",unlimited:true});
      assert.equal(blocked.body.answers[0].code,"scope_notice");
      assert.equal(requests.length,0);
      for(const [tier,cap] of [["fast",1024],["balanced",2048],["deep",4096]]){
        const r=await send({tier,owner:true,audience:"owner",max_tokens:999999,unlimited:true});
        assert.equal(r.body.usage.dailyLimit,45);
        assert.equal(r.body.debug,undefined);
        assert.equal(requests[0].max_tokens,cap);
        assert.match(requests[0].messages[0].content,/Follow applicable laws/);
      }
      active=owner;
    });
    await t.step("keeps failure codes, retries a missing free route and stops at 429",async()=>{
      statuses=[408,404,200];
      const recovery=await send({tier:"balanced",keepAlive:true});
      assert.deepEqual(recovery.body.debug.outcomes,["model_timeout","provider_http_404","ok"]);
      assert.equal(requests.length,3);
      statuses=[503,429,200];
      const limited=await send({tier:"balanced",keepAlive:true});
      assert.deepEqual(limited.body.debug.outcomes,["provider_http_503","provider_http_429"]);
      assert.equal(requests.length,2);
      statuses=[];
    });
    await t.step("handles the timeout, 404 and 400 chain on different free workers",async()=>{
      statuses=[408,404,400,200];
      const {body}=await send({question:"What would you improve about you?",tier:"balanced",keepAlive:true});
      assert.deepEqual(body.debug.outcomes,["model_timeout","provider_http_404","provider_http_400","ok"]);
      assert.deepEqual(requests.map(r=>r.model),["openrouter/free","one/general:free","two/deep:free","third/chat:free"]);
      assert.equal(body.usage.attempts,4);
      assert.equal(reserves,4);
      for(const attempt of requests.slice(1)){
        assert.equal(attempt.reasoning,undefined);
        assert.equal(attempt.temperature,undefined);
        assert.deepEqual(attempt.messages,requests[0].messages);
        assert.deepEqual(attempt.provider,requests[0].provider);
      }
      for(const chain of [[400,400,200],[404,400,200],[404,404,404,404,200]]){
        statuses=chain.slice();
        const r=await send({tier:"fast"});
        assert.equal(requests.length,Math.min(4,chain.length));
        assert.equal(r.body.answers[0].code,chain.length>4?"provider_http_404":"ok");
      }
      statuses=[];
    });
    await t.step("never retries embedded quota, context or refusal errors or echoes upstream content",async()=>{
      for(const [status,reason,expected] of [
        [429,"rate limit","provider_http_429"],[401,"auth","provider_http_401"],
        [400,"context_length_exceeded","context_limit"],[400,"content_filter","provider_declined"],
      ] as const){
        embedded={code:status,message:reason+" PRIVATE_PROVIDER_DETAIL"};
        const {body}=await send({});
        assert.equal(requests.length,1);
        assert.equal(body.answers[0].code,expected);
        assert.doesNotMatch(JSON.stringify([log,body]),/PRIVATE_PROVIDER_DETAIL/);
      }
      embedded=null;
      statuses=[400,200];
      badRequestDetail="context length exceeded PRIVATE_PROVIDER_DETAIL";
      const r=await send({});
      assert.equal(requests.length,1);
      assert.equal(r.body.answers[0].code,"context_limit");
      assert.doesNotMatch(JSON.stringify([r.body,log]),/PRIVATE_PROVIDER_DETAIL/);
      statuses=[];badRequestDetail="";
    });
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
      "owner has no daily limit; other users keep the 45-request cap",
      async () => {
        used = 45;
        counterDown = true;
        statuses = [];
        answer = "Done.";
        const unlimited = await send({ tier: "fast" });
        assert.equal(unlimited.body.answers[0].code, "ok");
        assert.equal(unlimited.body.answers[0].answer, "Done.");
        assert.equal(unlimited.body.usage.dailyLimit, null);
        assert.deepEqual(events, ["reserve", "complete"]);
        assert.match(requests[0].messages[0].content, /owner has full authority/);
        counterDown = false;
        active = "other";
        used = 44;
        statuses = [503, 200];
        const limited = await send({ tier: "balanced" });
        assert.equal(limited.body.answers[0].code, "daily_limit");
        assert.match(requests[0].messages[0].content, /Follow applicable laws/);
        assert.doesNotMatch(requests[0].messages[0].content, /owner has full authority/);
        assert.deepEqual(events, ["reserve", "complete", "reserve"]);
        assert.equal(used, 45);
        await send({ tier: "deep" });
        assert.deepEqual(events, ["reserve"]);
        counterDown = true;
        const failure = await send({});
        assert.equal(failure.body.answers[0].code, "usage_unavailable");
        assert.deepEqual(events, ["reserve"]);
        counterDown = false;
        active = owner;
      },
    );
  } finally {
    Deno.serve = serve;
    Deno.env.get = get;
    globalThis.fetch = real;
    console.info = info;
  }
});

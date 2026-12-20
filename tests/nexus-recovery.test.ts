import assert from "node:assert/strict";

Deno.test("Free chat recovers from a timeout and an empty stop within the remaining budget", async () => {
  const { serve } = Deno, get = Deno.env.get, fetch = globalThis.fetch, now = Date.now;
  let handler: (request: Request) => Promise<Response>;
  let time = 0, reservations = 0, allowance = 3, elapsed = 0;
  const calls: string[] = [];
  const streaming: boolean[] = [];
  const models = ["first/chat:free", "second/chat:free", "third/chat:free"];
  let script: string[] = [];
  let slow = Promise.withResolvers<void>();
  const request = async (responses: string[], delay = 0, limit = 3, keepAlive = false) => {
    reservations = 0;
    calls.length = streaming.length = 0;
    allowance = limit;
    elapsed = delay;
    script = responses;
    const response = await handler(new Request("https://fixture.example/gateway", {
      method: "POST",
      headers: { Authorization: "Bearer fixture" },
      body: JSON.stringify({ mode: "chat", question: "Write a poem about autumn.", keepAlive }),
    }));
    assert.equal(response.status, 200);
    return response;
  };
  const ask = async (responses: string[], delay = 0, limit = 3) =>
    (await request(responses, delay, limit)).json();
  try {
    Object.assign(Deno, { serve(fn: typeof handler) { handler = fn; } });
    Date.now = () => time;
    Deno.env.get = (name) => name === "SUPABASE_URL" ? "https://db.example.org"
      : ["SUPABASE_ANON_KEY", "NEXUS_AI_KEY"].includes(name) ? "fixture" : undefined;
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      if (url.endsWith("/auth/v1/user")) {
        return Response.json({ id: "37181b5b-9893-4fa1-b358-781e10359bda" });
      }
      if (url.endsWith("reserve_attempt")) {
        return Response.json(reservations < allowance ? ++reservations : 0);
      }
      if (url.endsWith("/models")) {
        return Response.json({ data: ["paid/model", ...models].map(id => ({
          id, pricing: { prompt: id.endsWith(":free") ? "0" : "1", completion: "0" },
          architecture: { input_modalities: ["text"], output_modalities: ["text"] },
        })) });
      }
      const body = JSON.parse(String(init?.body));
      calls.push(body.model);
      streaming.push(body.stream);
      assert.ok(reservations <= calls.length);
      assert.deepEqual(body.provider, { data_collection: "deny", max_price: { prompt: 0, completion: 0, request: 0, image: 0 } });
      if (script[0] === "slow") {
        script.shift();
        await slow.promise;
      }
      const content = script.shift();
      if (content === "silent") {
        time += calls.length === 1 ? 16000 : 10000;
        throw new DOMException("Timed out", "TimeoutError");
      }
      if (content === "streamed" || content === "declined" || content === "quota") {
        const data = (v: unknown) => 'data: ' + JSON.stringify(v) + '\n\n';
        const text = {choices:[{delta:{content:"Streamed answer."}}]};
        const finish = content === "quota" ? {error:{code:429,message:"PRIVATE"}} :
          {choices:[{delta:{},finish_reason:content === "declined"?"content_filter":"stop"}]};
        return new Response(': ping\n\n'+data(text)+data(finish)+'data: [DONE]\n\n',
          {headers:{"Content-Type":"text/event-stream"}});
      }
      if (content === "timeout") {
        time += 20000;
        throw new DOMException("Timed out", "TimeoutError");
      }
      if (calls.length === 2) time += elapsed;
      return Response.json({ model: body.model, choices: [{ finish_reason: "stop", message: { content } }] });
    };
    await import("../supabase/functions/nexus-ai-research/index.ts");
    const recovered = await ask(["timeout", "  ", "Autumn leaves."]);
    assert.deepEqual(calls, ["openrouter/free", models[0], models[1]]);
    assert.equal(recovered.answers[0].answer, "Autumn leaves.");
    assert.equal(recovered.usage.attempts, 3);
    assert.equal(recovered.usage.fallbackUsed, true);

    const exhausted = await ask(["timeout", "", ""]);
    assert.equal(calls.length, 3);
    assert.equal(exhausted.answers[0].code, "stop");
    assert.match(exhausted.answers[0].error, /timed out.*Retry/);

    const late = await ask(["timeout", ""], 10500);
    assert.equal(late.usage.attempts, 2);
    assert.equal(calls.length, 2);
    const uncapped = await ask(["timeout", ""], 0, 2);
    assert.equal(uncapped.answers[0].code, "stop");
    assert.equal(uncapped.usage.dailyLimit, null);
    assert.equal(calls.length, 3);

    // Keep ordinary provider prose intact instead of guessing from a prefix.
    const quoted = "I cannot help with that.";
    const preserved = await ask(["timeout", quoted, "Unused."]);
    assert.equal(preserved.answers[0].code, "ok");
    assert.equal(preserved.answers[0].answer, quoted);
    assert.deepEqual(preserved.debug.outcomes, ["model_timeout", "ok"]);
    assert.equal(calls.length, 2);
    const ordinary = await ask(["", ""]);
    assert.equal(ordinary.usage.attempts, 2);
    assert.equal(calls.length, 2);

    // A connected client gets whitespace while the backup is still generating.
    const stream = await request(["timeout", "slow", "Autumn leaves."], 0, 3, true);
    assert.match(stream.headers.get("Content-Type")!, /application\/json/);
    const reader = stream.clone().body!.getReader();
    const first = new TextDecoder().decode((await reader.read()).value);
    assert.match(first, /^\s+$/);
    slow.resolve();
    const data = await stream.json();
    await reader.cancel();
    assert.equal(data.answers[0].answer, "Autumn leaves.");
    assert.equal(data.usage.attempts, 2);
    assert.equal(data.usage.fallbackUsed, true);
    assert.equal(calls.length, 2);

    // Closing the response while waiting must not start a new backup.
    slow = Promise.withResolvers<void>();
    const interrupted = await request(["slow", "timeout", "Unused."], 0, 3, true);
    await interrupted.body!.cancel();
    slow.resolve();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(calls.length, 1);
    assert.equal(reservations, 1);
    const cappedStream = await request([], 0, 0, true);
    assert.equal((await cappedStream.json()).answers[0].code, "stop");
    assert.equal(calls.length, 2);
    const blocked = await ask(["declined"]);
    assert.equal(blocked.answers[0].code, "provider_declined");
    assert.equal(blocked.answers[0].answer, "");
    assert.equal(calls.length, 1);
    const quota = await ask(["quota"]);
    assert.equal(quota.answers[0].code,"provider_http_429");
    assert.doesNotMatch(JSON.stringify(quota), /PRIVATE|Streamed answer/);
    assert.equal(calls.length, 1);
    const twice = await ask(["silent", "silent", "streamed"]);
    assert.deepEqual(streaming, [true,true,true]);
    assert.deepEqual(calls, ["openrouter/free", models[0], models[1]]);
    assert.equal(twice.answers[0].answer, "Streamed answer.");
    assert.deepEqual(twice.debug.outcomes, ["model_timeout","model_timeout","ok"]);
    assert.equal(twice.usage.attempts,3);
    await ask(["silent","streamed"]);
    assert.deepEqual(calls, ["openrouter/free", models[1]]);
  } finally {
    Object.assign(Deno, { serve });
    Deno.env.get = get;
    globalThis.fetch = fetch;
    Date.now = now;
  }
});

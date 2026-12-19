// Run with deno test tests/nexus-direct.test.ts. All calls use local fixtures.
import assert from "node:assert/strict";

Deno.test("Chat preserves provider text and only researches on request", async () => {
  const { serve } = Deno, get = Deno.env.get, fetch = globalThis.fetch;
  const question = "How does a solar eclipse work?";
  const fact = "A solar eclipse occurs when the Moon passes between Earth and the Sun.";
  let handler: (req: Request) => Promise<Response>;
  const ask = async (question: string, mode?: string, preferences?: unknown) => {
    const res = await handler(new Request("https://fixture.example/gateway", {
      method: "POST",
      headers: { Authorization: "Bearer fixture" },
      body: JSON.stringify({ question, mode, preferences, memories: ["PRIVATE_NOTE"] }),
    }));
    assert.equal(res.status, 200);
    return res.json();
  };
  let content = "Surely that matters.\n    Preserve this indentation.\n";
  let lookups = 0, finish = "stop", refusal = "";
  const requests: string[] = [];
  try {
    Object.assign(Deno, { serve(fn: typeof handler) { handler = fn; } });
    Deno.env.get = (name) => ({
      SUPABASE_URL: "https://db.example.org",
      SUPABASE_ANON_KEY: "fixture",
      NEXUS_AI_KEY: "fixture",
    } as Record<string, string>)[name];
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      if (url.endsWith("/auth/v1/user")) {
        return Response.json({ id: "37181b5b-9893-4fa1-b358-781e10359bda" });
      }
      if (url.endsWith("reserve_attempt")) return Response.json(1);
      if (url.endsWith("/chat/completions")) {
        requests.push(String(init?.body));
        return Response.json({ choices: [{ message: { content, refusal }, finish_reason: finish }] });
      }
      lookups++;
      if (url.startsWith("https://en.wikipedia.org/")) {
        return Response.json({ query: { pages: [
          { title: "Solar eclipse", extract: fact, revisions: [{ revid: 124 }] },
        ] } });
      }
      return Response.json([]);
    };
    await import("../supabase/functions/nexus-ai-research/index.ts");
    for (const mode of [undefined, "chat", "raw"]) {
      const direct = await ask(question, mode);
      assert.equal(direct.answers[0].answer, content);
      assert.equal(direct.research, false);
      assert.equal(direct.verification, undefined);
      assert.equal(lookups, 0);
    }
    const first = JSON.parse(requests[0]);
    assert.match(first.messages[0].content, /Answer directly and candidly/);
    assert.match(first.messages[0].content, /general-purpose conversational assistant/);
    assert.doesNotMatch(first.messages[0].content, /Blender|3D Studio|paired local session/i);
    assert.match(first.messages[0].content, /Give a thorough answer/);
    assert.match(JSON.parse(requests[2]).messages[0].content, /Be blunt/);
    assert.match(requests[0], /PRIVATE_NOTE/);
    assert.deepEqual(first.provider, { data_collection: "deny", max_price: { prompt: 0, completion: 0, request: 0, image: 0 } });
    content = "That kind of tooling violates Terms of Service.";
    // A mention of terms in an ordinary answer is not a refusal signal.
    const explanation = await ask("Quote the supplied terms.", "chat");
    assert.equal(explanation.answers[0].answer, content);
    assert.equal(explanation.answers[0].code, "ok");
    assert.equal(requests.length, 4);
    content = "";
    refusal = "Provider message";
    const unknownRefusal = await ask(question);
    assert.equal(unknownRefusal.answers[0].answer, "");
    assert.equal(unknownRefusal.answers[0].code, "provider_declined");
    assert.equal(requests.length, 5);
    refusal = "";
    finish = "content_filter";
    content = "I cannot help with that.";
    const filtered = await ask(question);
    assert.equal(filtered.answers[0].answer, "");
    assert.equal(filtered.answers[0].code, "provider_declined");
    assert.match(filtered.answers[0].error, /provider declined/);
    assert.equal(requests.length, 6);
    finish = "length";
    content = "    Indented excerpt";
    const partial = await ask(question);
    assert.equal(partial.answers[0].answer, content);
    assert.equal(partial.answers[0].code, "partial");
    assert.equal(requests.length, 7);
    assert.equal(lookups, 0);

    finish = "stop";
    content = JSON.stringify({ claims: [{ text: fact, support: ["1a"] }] });
    const raw = { style: "raw", personality: "dark", length: "brief" };
    const lastSystem = () => JSON.parse(requests.at(-1)!).messages[0].content;
    for (const mode of ["chat", "research"]) {
      const checked = await ask(mode === "chat" ? "Research solar eclipse" : question, mode, raw);
      assert.equal(checked.research, true);
      assert.equal(checked.verification.checked, 1);
      assert.equal(checked.answers[0].answer, fact + " [1]");
      assert.doesNotMatch(requests.at(-1)!, /PRIVATE_NOTE/);
      assert.doesNotMatch(lastSystem(), /Be blunt|Use dark humour|Be brief/);
    }

    content = "A short reply.";
    assert.equal((await ask(question, "chat", raw)).answers[0].answer, content);
    assert.match(lastSystem(), /Be blunt/);
    assert.match(lastSystem(), /Use dark humour/);
    assert.match(lastSystem(), /Be brief/);
    assert.doesNotMatch(lastSystem(), /Give a thorough answer/);
    await ask("Design a queue.", "engineering", {
      style: "structured", personality: "analytical", length: "balanced",
    });
    assert.match(lastSystem(), /Organise complex replies/);
    assert.match(lastSystem(), /Be precise and methodical/);
    assert.match(lastSystem(), /Match the depth/);
    await ask(question, "chat", { style: "untrusted text", personality: "__proto__", length: ["brief"] });
    assert.equal(lastSystem(), first.messages[0].content);
    const access = await ask("Do you have access to Blender?", "chat");
    assert.equal(access.privateWork, true);
    assert.match(access.answers[0].answer, /3D Studio/);
    assert.equal((await ask("Nexus capabilities", "chat")).privateWork, true);
    await ask("What is a material in Blender?", "chat");
    assert.match(lastSystem(), /For Blender questions/);
    await ask("Write a short poem about a spring morning.", "chat");
    assert.equal(lastSystem(), first.messages[0].content);
  } finally {
    Deno.serve = serve;
    Deno.env.get = get;
    globalThis.fetch = fetch;
  }
});

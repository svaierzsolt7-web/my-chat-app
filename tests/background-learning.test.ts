import { runLearningBatch, type LearningStore } from "../src/ai/background-learning.ts";

Deno.test("disabled worker does not claim jobs", async () => {
  const store: LearningStore = {
    claim: async () => { throw new Error("unexpected claim"); },
    complete: async () => {},
    fail: async () => {},
  };
  const count = await runLearningBatch(store, async () => "unused", { enabled: false });
  if (count !== 0) throw new Error("expected zero");
});

Deno.test("research results require review", async () => {
  let claimed = false;
  let status = "";
  const store: LearningStore = {
    claim: async () => {
      if (claimed) return null;
      claimed = true;
      return { id: "1", source: "test", attempts: 0 };
    },
    complete: async (_job, candidate) => { status = candidate.status; },
    fail: async () => { throw new Error("unexpected failure"); },
  };
  const count = await runLearningBatch(store, async () => "verified candidate", { enabled: true });
  if (count !== 1 || status !== "pending_review") throw new Error("invalid result");
});

// Pure worker logic; scheduling and private persistence are supplied by the server.
export interface LearningJob {
  id: string;
  source: string;
  attempts: number;
}
export interface LearningCandidate {
  jobId: string;
  source: string;
  summary: string;
  status: "pending_review";
}
export interface LearningStore {
  // Must atomically lease a job from the private owner queue.
  claim(): Promise<LearningJob | null>;
  // Must atomically save candidate and complete the leased job.
  complete(job: LearningJob, candidate: LearningCandidate): Promise<void>;
  fail(job: LearningJob, retry: boolean): Promise<void>;
}
export async function runLearningBatch(
  store: LearningStore,
  research: (job: LearningJob, signal: AbortSignal) => Promise<string>,
  options: { enabled: boolean; maxJobs?: number; timeoutMs?: number },
): Promise<number> {
  if (!options.enabled) return 0;
  const limit = Math.min(5, Math.max(0, Math.floor(options.maxJobs ?? 1)));
  const timeout = Math.min(15000, Math.max(1000, options.timeoutMs ?? 10000));
  let completed = 0;
  for (let i = 0; i < limit; i++) {
    const job = await store.claim();
    if (!job) break;
    try {
      const summary = (await research(job, AbortSignal.timeout(timeout))).trim();
      if (!summary || summary.length > 12000) throw new Error("Invalid candidate");
      await store.complete(job, {
        jobId: job.id, source: job.source, summary, status: "pending_review",
      });
      completed++;
    } catch {
      await store.fail(job, job.attempts < 2);
    }
  }
  return completed;
}

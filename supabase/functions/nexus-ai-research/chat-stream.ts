// A silent worker must leave time for two other free routes. Once the worker
// starts answering, it can use the rest of the existing request budget.
export const chatDeadlineMs = 39000;
export function firstTextBudget(elapsed: number, attempt: number) {
  const left = chatDeadlineMs - elapsed;
  const cap = attempt === 0 ? 16000 : attempt === 1 ? 10000 : 14000;
  const reserve = attempt === 0 ? 22000 : attempt === 1 ? 11500 : 0;
  return Math.max(1, Math.min(cap, Math.max(3000, left - reserve), left));
}

// Record only route IDs from the eligible catalogue. Forget slow backups on
// cold start or after two minutes. Parallel requests never share a transcript.
const stalled = new Map<string, number>();
export function noteBackupTimeout(id: string) {
  stalled.delete(id);
  if (stalled.size >= 64) stalled.delete(stalled.keys().next().value!);
  stalled.set(id, Date.now() + 120000);
}
export function selectBackup<T extends {id: string}>(pool: T[], tried: Set<string>) {
  const now = Date.now();
  for (const [id, until] of stalled) if (until <= now) stalled.delete(id);
  const available = pool.filter(w => !tried.has(w.id));
  return available.find(w => !stalled.has(w.id)) ?? available[0];
}

// This stream stays inside the gateway. Only pass a completed message to
// the usual refusal, syntax and privacy checks. Ignore reasoning and comments.
export async function readChatStream(res: Response, onFirstText: () => void) {
  if (!res.body) throw new SyntaxError('Empty provider stream');
  const reader = res.body.getReader(), decoder = new TextDecoder();
  let pending = '', content = '', finish = '', model: unknown;
  let started = false, size = 0;
  const complete = () => {
    if (!finish) throw new SyntaxError('Missing finish event');
    return {model, choices: [{finish_reason: finish, message: {content}}]};
  };
  try {
    for (;;) {
      const {value, done} = await reader.read();
      size += value?.byteLength ?? 0;
      if (size > 8 * 1024 * 1024) throw new SyntaxError('Provider stream too large');
      pending += done ? decoder.decode() + '\n\n' : decoder.decode(value, {stream: true});
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop()!;
      if (pending.length > 131072) throw new SyntaxError('Invalid provider event');
      for (const frame of frames) {
        const data = frame.split(/\r?\n/).filter(s => s.startsWith('data:'))
          .map(s => s.slice(5).trimStart()).join('\n').trim();
        if (!data) continue;
        if (data === '[DONE]') return complete();
        const event = JSON.parse(data);
        const choice = event?.choices?.[0];
        const error = event?.error || choice?.error;
        if (error) return {error};
        if (event?.model) model = event.model;
        if (!choice) continue;
        const delta = choice.delta ?? choice.message;
        const reason = choice.finish_reason;
        const refusal = delta?.refusal;
        if (reason === 'content_filter' || refusal === true ||
            (typeof refusal === 'string' && refusal.trim())) {
          return {model, choices: [{finish_reason: 'content_filter', message: {content: ''}}]};
        }
        if (reason === 'error' || reason === 'tool_calls' || delta?.tool_calls?.length) {
          return {model, choices: [{finish_reason: reason === 'error' ? 'error' : 'tool_calls', message: {content: ''}}]};
        }
        if (finish && delta?.content) throw new SyntaxError('Unexpected provider text');
        const piece = delta?.content;
        if (typeof piece === 'string') {
          if (!started && piece.trim()) { started = true; onFirstText(); }
          if (content.length < 32001) content += piece.slice(0, 32001 - content.length);
        }
        if (reason === 'stop' || reason === 'length') finish = reason;
      }
      if (done) return complete();
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

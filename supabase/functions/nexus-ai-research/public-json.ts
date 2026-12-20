export const AGENT =
  "NexusAI/3.7 (https://svaierzsolt7-web.github.io/my-chat-app/)";
export async function boundedJson(url: string, ms = 4500, limit = 1500000) {
  const r = await fetch(url, {
    headers: { "Accept": "application/json", "User-Agent": AGENT },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    signal: AbortSignal.timeout(ms),
  });
  if (!r.ok || !r.body) {
    await r.body?.cancel();
    return null;
  }
  return await readBoundedJson(r, limit);
}

export async function readBoundedJson(r: Response, limit: number) {
  if (!r.body) return null;
  const reader = r.body.getReader();
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const all = new Uint8Array(size);
    let pos = 0;
    for (const c of chunks) {
      all.set(c, pos);
      pos += c.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(all));
  } finally {
    reader.releaseLock();
  }
}

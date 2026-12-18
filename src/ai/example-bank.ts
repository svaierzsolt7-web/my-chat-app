import { reusableKnowledge } from "../../supabase/functions/nexus-ai-research/knowledge.ts";
import type { Evidence } from "../../supabase/functions/nexus-ai-research/verification.ts";

// Use the existing licence, provenance, freshness, conflict and topic checks.
// Store references only. Deleting a source deletes its example automatically.
type Context = { url: string; owner: string; headers: Record<string, string> };
const endpoint = (ctx: Context) => ctx.url + "/rest/v1/nx_ai_examples";
const revision =
  /^https:\/\/en\.wikipedia\.org\/w\/index\.php\?oldid=[1-9]\d{0,15}$/;

export async function markExamples(ctx: Context, sources: Evidence[]) {
  const refs = sources.filter((s) =>
    s.source_type === "wikipedia" && revision.test(s.source_url)
  )
    .map((s) => ({
      owner_id: ctx.owner,
      source_url: s.source_url,
      verified_at: s.retrieved_at,
    }));
  if (!refs.length) return false;
  try {
    const res = await fetch(
      endpoint(ctx) + "?on_conflict=owner_id,source_url",
      {
        method: "POST",
        headers: {
          ...ctx.headers,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(refs),
        redirect: "error",
        signal: AbortSignal.timeout(1500),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function readExamples(ctx: Context, topic: string) {
  try {
    const query = new URLSearchParams({
      select:
        "verified_at,source:nx_ai_knowledge!inner(source_url,source_type,title,license,excerpt,retrieved_at)",
      order: "verified_at.desc",
      limit: "80",
      owner_id: "eq." + ctx.owner,
    });
    const result = await fetch(endpoint(ctx) + "?" + query, {
      headers: ctx.headers,
      redirect: "error",
      signal: AbortSignal.timeout(1500),
    });
    if (!result.ok) return null;
    const rows = await result.json();
    if (!Array.isArray(rows)) return null;
    const checked = rows.filter((r) =>
      r?.source &&
      Date.parse(r.verified_at) === Date.parse(r.source.retrieved_at)
    ).map((r) => r.source);
    return reusableKnowledge(checked, topic).slice(0, 2);
  } catch {
    return null;
  }
}

// Demo IDs cannot resolve to passages in the current verification packet.
export function demonstrations(rows: Evidence[]) {
  return rows.slice(0, 2).flatMap(({ excerpt, source_url, license }, i) => {
    const id = "example-" + (i + 1);
    return [
      {
        role: "user",
        content: JSON.stringify({
          exampleOnly: true,
          id,
          excerpt,
          source_url,
          license,
        }),
      },
      {
        role: "assistant",
        content: JSON.stringify({ claims: [{ text: excerpt, support: [id] }] }),
      },
    ];
  });
}

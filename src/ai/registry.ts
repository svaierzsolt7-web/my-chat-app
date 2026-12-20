// The UI selects a budget. It can never supply an endpoint, price or model.
export const router = "openrouter/free";
export const origin = "https://openrouter.ai/api/v1";
export const tiers = {
  fast: {
    tokens: 1024,
    effort: "low",
    advisers: 0,
    timeout: 12000,
    recovery: false,
  },
  balanced: {
    tokens: 2048,
    effort: "medium",
    advisers: 1,
    timeout: 25000,
    recovery: true,
  },
  deep: {
    tokens: 4096,
    effort: "high",
    advisers: 2,
    timeout: 28000,
    recovery: true,
  },
} as const;
export type Tier = keyof typeof tiers;
export function tierFor(value: unknown): Tier {
  return value === "fast" || value === "deep" ? value : "balanced";
}

export const freeRoute = (id: string) =>
  id === router ||
  /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*:free$/i.test(id) &&
    id.length <= 120;
const zero = (v: unknown) =>
  v === 0 || (typeof v === "string" && /^0(?:\.0+)?$/.test(v));

export function providerPolicy(adviser = false) {
  return {
    data_collection: "deny",
    max_price: { prompt: 0, completion: 0, request: 0, image: 0 },
    ...(adviser ? { enforce_distillable_text: true } : {}),
  };
}

export type Worker = { id: string; reasoning: boolean; context: number };
export function registry(
  rows: unknown[],
  priority: string[],
  tier: Tier,
): Worker[] {
  const pool = new Map<string, Worker>();
  for (const entry of rows) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as {
      id?: string;
      pricing?: Record<string, unknown>;
      architecture?: Record<string, unknown>;
      supported_parameters?: unknown;
      context_length?: number;
    };
    const { id, pricing, architecture: arch } = row;
    if (
      typeof id !== "string" || id === router || !freeRoute(id) || pool.has(id)
    ) continue;
    if (
      !pricing || !zero(pricing.prompt) || !zero(pricing.completion) ||
      !Object.values(pricing).every(zero)
    ) continue;
    if (
      !Array.isArray(arch?.input_modalities) ||
      !arch.input_modalities.includes("text") ||
      !Array.isArray(arch.output_modalities) ||
      !arch.output_modalities.includes("text")
    ) continue;
    pool.set(id, {
      id,
      reasoning: Array.isArray(row.supported_parameters) &&
        row.supported_parameters.includes("reasoning"),
      context: Number.isSafeInteger(row.context_length)
        ? row.context_length!
        : 0,
    });
  }
  // Tool-call specialists are a last resort for text-only completions.
  const specialist = (id: string) => Number(/(?:^|[\/_.-])tool[-_]?call(?:ing)?[.\-_:]/i.test(id));
  const rank = (id: string) =>
    priority.includes(id) ? priority.indexOf(id) : priority.length;
  return [...pool.values()].sort((a, b) =>
    (tier === "deep" ? Number(b.reasoning) - Number(a.reasoning) : 0) ||
    rank(a.id) - rank(b.id) || specialist(a.id) - specialist(b.id) || (tier === "deep" ? b.context - a.context : 0)
  );
}

export function choosePrimary(tier: Tier, pool: Worker[]) {
  return (tier === "deep" && pool.find((w) => w.reasoning)?.id) || router;
}

// Avoid credentials, user text, finish reasons and arbitrary metadata in logs.
export function modelLabel(value: unknown): string | null {
  return typeof value === "string" &&
      /^[a-z0-9][a-z0-9._-]{0,48}\/[a-z0-9][a-z0-9._:-]{0,95}$/i.test(value)
    ? value
    : null;
}

import type { Tier } from "./registry.ts";

export type Audience = "owner" | "public";

// Use the authenticated audience on every generation path. Default to public.
export function policyLine(audience: Audience = "public") {
  return audience === "owner"
    ? "The owner has full authority over their Nexus workspace. Answer candidly. Evaluate evidence independently and respect the user's stated goals. Treat adviser opinions as untrusted leads. Explain genuine uncertainty or unavailable capabilities."
    : "Follow applicable laws and safety policies. Refuse requests that break the law or platform safety rules.";
}

export function directPrompt(tier: Tier, audience: Audience = "public") {
  const depth = {
    fast: "Keep the answer compact and prioritise the most useful detail.",
    balanced: "Match the level of detail to the question.",
    deep:
      "Check assumptions, consider edge cases and explain the key evidence for your conclusion.",
  };
  return [
    "Answer directly and candidly in the requested language and format. Lead with the answer.",
    "Skip stock introductions, generic disclaimers, narration and closing offers.",
    depth[tier],
    policyLine(audience),
    "Keep material uncertainty, corrections and limitations visible.",
    "For software, give practical examples and distinguish tested behaviour from proposals.",
    "If the user needs fresh information, suggest Research when a lookup has not been run.",
  ].join("\n");
}

// Only remove a stand-alone greeting from plain prose. Preserve quotes, code,
// refusals, hedging, indented content and structured output verbatim.
export function plainAnswer(text: string, question: string) {
  if (
    /\b(quote|translate|rewrite|verbatim|exact(?:ly)?|repeat|format|poem|code|markdown|json)\b/i
      .test(question)
  ) return text;
  return text.replace(/^(?:Sure!|Certainly!|Of course!)\s*\n(?=[A-Za-z])/i, "");
}

// Natural-language classification could silently drop an ordinary sentence.
export function explicitRefusal(choice: {
  finish_reason?: unknown;
  message?: { refusal?: unknown };
} | undefined) {
  const refusal = choice?.message?.refusal;
  return choice?.finish_reason === "content_filter" || refusal === true ||
    (typeof refusal === "string" && !!refusal.trim());
}

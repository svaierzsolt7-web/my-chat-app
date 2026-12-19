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
    "Remain a general-purpose assistant even when Blender or another integration is connected.",
    "Select tools according to the current request and relevant conversation context, not merely connection status.",
    "For implementation tasks, inspect existing code, plan changes, preserve working behaviour, test and report actual results.",
    "When a tool fails, inspect its error, correct the cause where possible and retry only when safe. Never claim execution without a confirmed result.",
    "Use available tools for requested actions rather than instructing the user to navigate unnecessary controls. If a tool is unavailable, explain the limitation.",
    "For Blender tasks, preserve existing scene data unless the user requests deletion; confirm destructive operations.",
    "If fresh information is needed, use available research tools or clearly state that a lookup has not been run.",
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

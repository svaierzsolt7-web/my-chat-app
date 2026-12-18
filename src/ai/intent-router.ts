// Whole utterances only. No guessed writes, destructive actions or free-text arguments.
const commands: [RegExp, string][] = [
  [/^(?:my )?(?:nexus )?ai (?:usage|allowance|quota)$/, "Nexus ai: usage"],
  [
    /^(?:nexus )?(?:module commands|modules|available modules)$/,
    "Nexus modules: help",
  ],
  [
    /^(?:(?:latest|recent|new|community) )?(?:nexus )?feedback$/,
    "Nexus feedback: list",
  ],
  [
    /^(?:top|most popular|highest rated) (?:nexus )?feedback$/,
    "Nexus feedback: top",
  ],
  [/^(?:nexus |feedback )?roadmap$/, "Nexus feedback: roadmap"],
  [
    /^(?:nexus )?(?:developer|dev)(?: studio)?(?: review)? queue$/,
    "Nexus dev: queue",
  ],
  [/^my (?:bot|developer) submissions$/, "Nexus dev: mine"],
  [
    /^(?:my )?(?:nexus )?community (?:snapshot|summary)$/,
    "Nexus community: snapshot",
  ],
  [/^my (?:nexus )?tasks$/, "Nexus tasks: list"],
  [
    /^(?:(?:recent|latest) )?nexus (?:repo(?:sitory)? |github )?commits$/,
    "Nexus repo: commits",
  ],
  [/^(?:my )?nexus (?:repo|repository) overview$/, "Nexus repo: overview"],
];
export function readCommand(input: string): string | null {
  if (input.length > 100 || /[\r\n]/.test(input)) return null;
  const phrase = input.trim().toLowerCase().replace(/\s+/g, " ")
    .replace(
      /^(?:(?:can|could|would) you )?(?:please )?(?:(?:show|list|give|open|check|display)(?: me)? |what(?:'s| is) )?(?:the )?/,
      "",
    )
    .replace(/(?: please)?[.?!]*$/, "");
  return commands.find(([match]) => match.test(phrase))?.[1] ?? null;
}

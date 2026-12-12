import { boundedJson } from "./public-json.ts";
import { browse, target } from "./reader.ts";

// Only the current user message is eligible. Never build a query from a
// conversation, file, model suggestion, search result or page instruction.
const command =
  /^(?:research|look\s+up|search(?:\s+(?:the\s+)?(?:web|internet|online))?(?:\s+for)?|browse\s+(?:the\s+)?(?:web|internet)(?:\s+for)?|find\s+(?:public\s+)?sources\s+(?:on|for|about))\b\s*:?\s*/i;
const questionStart =
  /^(?:what|who|whose|which|when|where|how|why|does|do|did|is|are|has|have|was|were|will|can|should|compare|explain|define|describe|find|list|tell (?:more )?about|give (?:facts|details|information) (?:on|about)|show|check|whereabouts|suggest|recommend|name)\b/i;
const topical =
  /\b(?:latest|today|yesterday|upcoming|current|recent|prices?|launch date|technical data|technical specs|tutorials?|official website|costs?|release date|release notes|specs|specifications|documentation|official docs|availability|schedule|results|forecast|reviews?|vs|comparison|statistics|opening hours|exchange rate|standings|population|weather)\b/i;
const casual =
  /^(?:(?:hi|hello|hey|thanks?|ok|yes|no|sorry|good (?:morning|evening)|sounds good|that sounds|help|anything else)\b|what(?:'s| is) (?:up|new|going on)$|(?:write|compose|create|draft|imagine|generate|rewrite|translate|summarise|summarize|proofread|roleplay|remember|forget|repeat|continue)\b|(?:what|how) (?:about|if) (?:that|it|those|this|these)|(?:is|was|does|did|can) (?:it|that|this|he|she|they)\b)/i;
const stop = new Set(
  "a an the of for in on at by from to and or with into as than between about what whats which whom whose how why where who when is are was were will would should could can did does do has have had be been being there please explain define describe compare tell find show give list information facts details latest currently current recent today now best most more much many"
    .split(" "),
);

function simplify(q: string) {
  return q.normalize("NFKC").trim().replace(/’/g, "'").replace(/\s+/g, " ")
    .replace(
      /^(?:please[ ,]+)?(?:(?:can|could|would|will) you (?:please )?)?(?:please )?/i,
      "",
    )
    .replace(/^(tell|show|give|find) me /i, "$1 ")
    .replace(
      /^how (?:do|can) I (install|update|configure|make|create|cook|calculate|convert|use) /i,
      "how to $1 ",
    );
}

export function requestedSearch(question: string, mode: string) {
  return mode === "research" || command.test(simplify(question));
}

// Check the entire request before extracting or shortening any keywords.
const privateContext =
  /\b(?:i|me|mine|my|myself|our|ours|we|us|you|your|yourself|yours|remember|recall|forgot|conversation|chat history|saved (?:chats?|notes?|memories)|previous (?:chat|message)|personal (?:data|details)|private (?:key|message|data|details|chat|note|account|link|address|file|information)|confidential)\b/i;
const sensitive =
  /\b(?:passwords?|passphrase|secrets?|tokens?|api[ _-]?key|bearer|credentials?|authorization|access key|auth code|otp|pin code|email|e-mail|phone number|address|postcode|zip code|social security|ssn|iban|bank account|card number|account number|medical record|patient|date of birth|national insurance|passport number)\b/i;
const identifiers =
  /(?:\d[ ().+-]*){7,}|\b\d{1,3}(?:\.\d{1,3}){3}\b|\b[\w-]{25,}\b|\b(?:sk-|ghp_|gho_|xoxb-|xoxp-|eyJ)[\w-]{8,}|\b[\w-]*[a-z]\d[\w-]{14,}\b/i;
const location =
  /\b\d+[a-z]? (?:[\p{L}.'-]+ ){1,4}(?:st|street|road|rd|avenue|ave|lane|ln|drive|dr|way|close|place|pl|blvd)\b|\b[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}\b/iu;
const optOut =
  /\b(?:don'?t|do not|never|without|no|avoid|skip) (?:use |using |a |the )*(?:web|internet|search|brows|online|look ?up)|\boffline\b/i;

export function privateSearch(question: string) {
  const q = simplify(question).replace(/\bUS\b/g, "USA");
  return question.length > 300 || /[\p{Cc}\p{Cf}]/u.test(question) ||
    /[@{}<>\x60\\=]|:\/\/|\b(?:localhost|intranet|https?|www)\b|\.(?:local|lan|internal|localhost|home|corp|private)\b/i
      .test(q) ||
    [privateContext, sensitive, identifiers, location, optOut].some((rule) =>
      rule.test(q)
    );
}

// Used for both discovery and checking that the text actually answers the topic.
function words(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/['’]s\b/g, "").match(
    /[\p{L}\p{N}]+(?:[.-][\p{L}\p{N}]+)*(?:\+\+|#)?/gu,
  ) || [];
}

export function searchQuery(question: string, mode: string) {
  if (mode === "development" || privateSearch(question)) return "";
  const q = simplify(question).replace(/[?!.]+$/, "");
  const explicit = requestedSearch(question, mode);
  if (
    !explicit &&
    (casual.test(q) ||
      (!questionStart.test(q) && !topical.test(q)))
  ) return "";
  const topic = q.replace(command, "").replace(
    /^(?:check (?:whether |if )?|information (?:on|about) |who (?:wrote|is the author of) )/i,
    "",
  )
    .replace(/^how (?:do|does) (.+) (?:work|happen)$/i, "$1")
    .replace(/\bright now\b/gi, "").replace(
      /^(?:tell|show|give|find) (?:about )?/i,
      "",
    );
  const unique = [...new Set(words(topic).filter((w) => !stop.has(w)))];
  if (
    !unique.length ||
    unique.every((w) =>
      /^(?:this|that|it|they|them|these|those|he|she|him|her|his|their|name|so|true|good|help|sure|else|again|next|anything|something|better|ok|hello|hi|fine|yet|doing|going|s|please|[0-9]+)$/
        .test(w)
    )
  ) return "";
  return unique.slice(0, 7).join(" ").slice(0, 100).trim();
}

type Provider = "Mwmbl" | "Wiby";
type Page = Exclude<Awaited<ReturnType<typeof browse>>, string>;
export type SearchReport = {
  providers: Provider[];
  attempted: number;
  read: number;
  status: "read" | "unavailable" | "no_matches" | "unreadable";
};
type Hit = { url: string; host: string; score: number };

function displayText(value: unknown) {
  // Mwmbl returns highlighted fragments. Wiby returns a plain string.
  if (typeof value === "string") return value.slice(0, 700);
  if (!Array.isArray(value)) return "";
  return value.slice(0, 80).map((p) =>
    typeof p?.value === "string" ? p.value.slice(0, 300) : ""
  ).join("").slice(0, 700);
}

function terms(text: string) {
  return new Set(
    words(text.replace(/[.-]/g, " ")).map((w) =>
      w.length > 4 ? w.replace(/s$/, "") : w
    ),
  );
}
function matches(keywords: Set<string>, text: string) {
  const content = terms(text);
  let n = 0;
  for (const key of keywords) if (content.has(key)) n++;
  return n;
}

function candidates(results: unknown[], keywords: Set<string>): Hit[] {
  const hits: Hit[] = [];
  for (const [index, row] of results.slice(0, 80).entries()) {
    if (!row || typeof row !== "object") continue;
    const record = row as Record<string, unknown>;
    const url = record.url ?? record.URL;
    if (
      typeof url !== "string" || url.length > 500 || !/^https:\/\//i.test(url)
    ) continue;
    try {
      const u = target(url);
      if (
        /\.(?:pdf|zip|jpg|jpeg|png|gif|mp[34]|exe|xml|rss|json|svg|docx?)$/i
          .test(u.pathname)
      ) continue;
      for (const k of [...u.searchParams.keys()]) {
        if (/^(?:utm_.*|fbclid|gclid|msclkid)$/i.test(k)) {
          u.searchParams.delete(k);
        }
      }
      const host = u.hostname.replace(/^www\./, "");
      const title = displayText(record.title ?? record.Title);
      const snippet = displayText(record.extract ?? record.Snippet);
      const address = host + " " + decodeURIComponent(u.pathname);
      const overlap = matches(keywords, [title, snippet, address].join(" "));
      if (overlap < Math.ceil(keywords.size * 0.5)) continue;
      const primary = /\.(?:gov|gov\.uk|edu|ac\.uk|int)$/.test(host) ||
        matches(keywords, host) > 0;
      const score = overlap * 4 + matches(keywords, title) * 2 +
        matches(keywords, address) + (primary ? 3 : 0) - index / 25;
      hits.push({ url: u.href, host, score });
    } catch {
      /* Ignore malformed or restricted links, even in otherwise valid responses. */
    }
  }
  return hits.sort((a, b) => b.score - a.score);
}

function passage(page: Page, keywords: Set<string>): Page | null {
  // Rerank on retrieved content. Provider snippets never enter model context.
  const text = page.excerpt;
  if (
    text.length < 30 || !matches(keywords, text) ||
    matches(keywords, page.title + " " + text) <
      Math.min(keywords.size, Math.max(2, Math.ceil(keywords.size * 0.5)))
  ) return null;
  let best = 0, score = 0;
  for (let i = 0; i < text.length; i += 550) {
    const n = matches(keywords, text.slice(i, i + 1200));
    if (n > score) {
      score = n;
      best = i;
    }
  }
  const start = Math.max(0, best - 200);
  return {
    ...page,
    excerpt: (start ? "… " : "") + text.slice(start, start + 2400),
  };
}

// Both APIs accept public, keyless queries. Use a second provider only if
// the first supplied no readable matches. Never follow API redirects.
export async function searchWeb(query: string, open = browse) {
  const pages: Page[] = [];
  const report: SearchReport = {
    providers: [],
    attempted: 0,
    read: 0,
    status: "unavailable",
  };
  if (!query) return { pages, report };
  const keywords = terms(query),
    seen = new Set<string>(),
    finalHosts = new Set<string>();
  const deadline = Date.now() + 14000;
  for (const provider of ["Mwmbl", "Wiby"] as const) {
    const remaining = deadline - Date.now();
    if (pages.length || remaining < 500) break;
    const endpoint = provider === "Mwmbl"
      ? "https://api.mwmbl.org/search/?" + new URLSearchParams({ s: query })
      : "https://wiby.me/json/?" + new URLSearchParams({ q: query });
    report.providers.push(provider);
    const rows = await boundedJson(endpoint, Math.min(6500, remaining), 300000)
      .catch(() => null);
    if (!Array.isArray(rows)) continue;
    if (!report.attempted) report.status = "no_matches";
    const batch: Hit[] = [];
    for (const hit of candidates(rows, keywords)) {
      if (seen.has(hit.host)) continue;
      seen.add(hit.host);
      batch.push(hit);
      if (batch.length === 2) break;
    }
    const ms = Math.min(5000, deadline - Date.now());
    if (!batch.length || ms <= 0) continue;
    report.attempted += batch.length;
    report.status = "unreadable";
    const signal = AbortSignal.timeout(ms);
    const retrieved = await Promise.allSettled(
      batch.map((hit) => open(hit.url, undefined, undefined, signal)),
    );
    for (const result of retrieved) {
      if (result.status !== "fulfilled" || typeof result.value === "string") {
        continue;
      }
      const page = passage(result.value, keywords);
      if (!page) continue;
      const host = target(page.source_url).hostname.replace(/^www\./, "");
      if (finalHosts.has(host)) continue;
      finalHosts.add(host);
      pages.push(page);
    }
  }
  report.read = pages.length;
  if (pages.length) report.status = "read";
  return { pages, report };
}

// Older specialised sources can supplement a search, even if web access fails.
export function related(query: string, title: string, excerpt: string) {
  const keywords = terms(query);
  return matches(keywords, title + " " + excerpt) >=
    Math.ceil(keywords.size * 0.5);
}

// Never silently attach a specific claim to a page when the model omitted
// attribution. Identify the pages that were actually opened separately.
export function searchAnswer(answer: string, read: number, total: number) {
  const text = answer.replace(/\[(\d+)\]\(https?:\/\/[^\s)]+\)/gi, "[$1]");
  const cited = [...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  const count = read || total;
  if (!count || cited.some((n) => n > 0 && n <= count)) return text;
  const numbers = Array.from({ length: count }, (_, i) => "[" + (i + 1) + "]");
  return text + "\n\n" + (read ? "Pages read " : "References retrieved ") +
    numbers.join(" ");
}

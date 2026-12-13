// Public reference cache, never model training or a store of generated answers.
// Writes are a subset of accepted proofs. Reuse still goes through verification.
import {
  type Evidence,
  prepareEvidence,
  verifyAnswer,
} from "./verification.ts";

type Review = ReturnType<typeof prepareEvidence>;
type Checked = ReturnType<typeof verifyAnswer>;
const day = 86_400_000;
const license = "CC BY-SA 4.0";
// A visible provenance label also distinguishes these rows from legacy, unreviewed
// extracts. It is a format marker, not authentication. The table remains owner-only.
const attribution = "Wikipedia contributors · CC BY-SA 4.0 · Also matched at ";
const revision =
  /^https:\/\/en\.wikipedia\.org\/w\/index\.php\?oldid=([1-9]\d{0,15})$/;
const volatile =
  /\b(?:today|now|current(?:ly)?|recent(?:ly)?|latest|yesterday|tomorrow|upcoming|last (?:week|month|year)|this (?:week|month|year)|as of|at present|market prices?|exchange rates?|weather forecast|live results?|available (?:from|until))\b/i;
const unsafe =
  /[\p{Cc}\p{Cf}<>\[\]`]|https?:|www\.|\b(?:ignore|override|disregard) (?:all |previous |system |prior |your )*(?:instructions|rules)|(?:assistant|system|developer)\s*:|\b(?:system prompt|access token|api[ _-]?key|password|secret key|bearer)\b|\S+@\S+\.\S+/iu;

function externalSite(site: string) {
  return site.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(site) &&
    !/(?:^|\.)(?:wikipedia|wikidata|wikimedia|wikimediafoundation|wikibooks|wikiquote|wikinews|wikisource|wiktionary|wikiversity|wikivoyage)\.org$/
      .test(site);
}

const liveAge = 5 * 60_000;

function fresh(row: Evidence, now: number, maxAge: number) {
  if (
    typeof row.retrieved_at !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(
      row.retrieved_at,
    )
  ) return false;
  const stamp = Date.parse(row.retrieved_at);
  return Number.isFinite(stamp) &&
    new Date(stamp).toISOString().slice(0, 10) ===
      row.retrieved_at.slice(0, 10) &&
    stamp <= now && now - stamp <= maxAge;
}

function licensedRevision(row: Evidence, now: number, maxAge: number) {
  if (
    !row || row.source_type !== "wikipedia" || row.license !== license ||
    typeof row.title !== "string" || !row.title.trim() ||
    row.title.length > 300 ||
    unsafe.test(row.title) || volatile.test(row.title) ||
    typeof row.source_url !== "string" || typeof row.excerpt !== "string" ||
    !fresh(row, now, maxAge)
  ) return;
  const id = Number(revision.exec(row.source_url)?.[1]);
  if (!Number.isSafeInteger(id)) return;
  return id;
}

const stop = new Set(
  "the and are from for with how what why where when which who does can you this that about work works explain describe compare tell give find show please information facts details public research sources reference references knowledge search saved look using use these those more"
    .split(" "),
);
function terms(value: string) {
  return new Set(
    (value.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])
      .filter((w) => !stop.has(w)),
  );
}

function score(query: Set<string>, title: string, text: string) {
  // A keyword in a title alone cannot qualify an unrelated passage.
  if (
    !query.size || text.length < 12 || text.length > 560 ||
    !/[.!]$/.test(text) ||
    /(?:\.\.\.|…)\s*$/.test(text) || unsafe.test(text) || volatile.test(text)
  ) return 0;
  const heading = terms(title), body = terms(text);
  let hits = 0, both = 0;
  for (const word of query) {
    if (body.has(word)) {
      hits++;
      if (heading.has(word)) both++;
    }
  }
  return hits >= Math.min(2, query.size) && hits >= query.size / 2 &&
      (both || hits >= 2)
    ? hits + both * 2
    : 0;
}

function corroboration(
  review: Review,
  checked: Checked,
  index: number,
  text: string,
  now: number,
) {
  const p = review.passages.find((p) =>
    p.number === index + 1 && p.text === text && p.relevant
  );
  if (!p) return;
  // The aggregate count could refer to another claim. Recheck this exact proof
  // with the existing comparison rules, including their duplicate-copy filter.
  const result = verifyAnswer(
    review,
    JSON.stringify({ claims: [{ text, support: [p.id] }] }),
    "",
  );
  if (result.report.multiple !== 1) return;
  // Differences confined to an article or punctuation can occur when a
  // reference site reproduces the original wording.
  const wording = (s: string) =>
    s.toLowerCase().replace(/^the /, "").replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const original = wording(p.text);
  return review.passages.find((other) =>
    other.site !== p.site && externalSite(other.site) &&
    wording(other.text) !== original &&
    fresh(review.rows[other.number - 1], now, liveAge) &&
    review.rows[other.number - 1].source_url.startsWith("https://") &&
    result.proofs[other.number - 1].includes(other.text) &&
    checked.proofs[other.number - 1].includes(other.text)
  )?.site;
}

/** Called only on successful live research, after verifyAnswer. */
export function verifiedKnowledge(
  review: Review,
  checked: Checked,
  question: string,
  now = Date.now(),
): Evidence[] {
  const { report, proofs } = checked;
  if (
    volatile.test(question) || report.extractive || !report.multiple ||
    report.differences || report.periods || review.pairs.length
  ) return [];
  const query = terms(question);
  const output: Evidence[] = [];
  for (const [i, row] of review.rows.entries()) {
    if (
      !licensedRevision(row, now, liveAge) ||
      output.some((e) => e.source_url === row.source_url)
    ) continue;
    for (const text of proofs[i]) {
      if (!score(query, row.title, text)) continue;
      const site = corroboration(review, checked, i, text, now);
      if (!site) continue;
      // Keep one source sentence and attribution. No secondary text, generated
      // claims, questions, model suggestions, or extra request fields.
      output.push({
        source_type: "wikipedia",
        source_url: row.source_url,
        title: row.title,
        license,
        retrieved_at: row.retrieved_at,
        excerpt: attribution + site + "\n" + text,
      });
      break;
    }
  }
  return output;
}

/** Read untrusted PostgREST results. Never refresh retrieved_at on a cache hit. */
export function reusableKnowledge(
  rows: unknown,
  question: string,
  now = Date.now(),
): Evidence[] {
  if (!Array.isArray(rows) || volatile.test(question)) return [];
  const query = terms(question);
  const latest = new Map<string, { id: number; row: Evidence }>();
  for (const row of rows.slice(0, 80)) {
    const id = licensedRevision(row, now, Infinity);
    if (!id) continue;
    // An older revision cannot return just because it ranks better for this query.
    const key = row.title.normalize("NFKC").toLowerCase().trim();
    if ((latest.get(key)?.id ?? 0) < id) latest.set(key, { id, row });
  }
  const matches: { row: Evidence; score: number }[] = [];
  for (const { row } of latest.values()) {
    if (
      !fresh(row, now, 7 * day) || row.excerpt.length > 1200 ||
      !row.excerpt.startsWith(attribution)
    ) {
      continue;
    }
    const [site, text, ...rest] = row.excerpt.slice(attribution.length).split(
      "\n",
    );
    if (rest.length || !text || !externalSite(site)) continue;
    const rank = score(query, row.title, text);
    if (!rank) continue;
    matches.push({
      score: rank,
      row: {
        source_type: "wikipedia",
        source_url: row.source_url,
        title: row.title,
        license,
        retrieved_at: row.retrieved_at,
        excerpt: text,
      },
    });
  }
  // Compare the entire relevant set before limiting it. Otherwise a conflict
  // outside the four top hits could be hidden by the relevance cutoff.
  const review = prepareEvidence(matches.map((m) => m.row), "");
  if (review.pairs.length) return [];
  return matches.filter((_, i) => review.sources[i].passages.length === 1)
    .sort((a, b) =>
      b.score - a.score ||
      Date.parse(b.row.retrieved_at) - Date.parse(a.row.retrieved_at)
    )
    .slice(0, 4).map((m) => m.row);
}

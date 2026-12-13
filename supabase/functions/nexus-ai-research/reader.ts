import ipaddr from "npm:ipaddr.js@2.2.0";
import robots from "npm:robots-parser@3.0.1";
import { Parser } from "npm:htmlparser2@10.0.0";
import { HTTPParser } from "npm:http-parser-js@0.5.10";
import { Buffer } from "node:buffer";

const agent = "NexusAI";
const restricted =
  "The site's access or reuse rules prevent reading this page.";
const unavailable =
  "I couldn't retrieve this page safely. Try another public HTTPS link.";
class Refusal extends Error {}

export function target(raw: string) {
  const u = new URL(raw);
  u.hash = "";
  if (
    u.protocol !== "https:" || u.port || u.username || u.password ||
    u.href.length > 500 ||
    !/^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/.test(u.hostname) ||
    /\.(localhost|local|lan|internal|home|test|invalid|example|arpa|onion|corp|private)$/
      .test(u.hostname) ||
    /[\\\s]/.test(raw) || /%(?:00|0a|0d|2f|5c)/i.test(u.pathname) ||
    [...u.searchParams.keys()].some((k) =>
      /token|key|auth|password|signature|secret|session|^sig$|^code$/i.test(k)
    )
  ) {
    throw new Refusal(
      "Use a public HTTPS hostname without credentials, private parameters or custom ports.",
    );
  }
  return u;
}

export function publicAddress(ips: string[]) {
  if (
    !ips.length || ips.some((ip) =>
      !ipaddr.IPv4.isValidFourPartDecimal(ip) ||
      ipaddr.parse(ip).range() !== "unicast" || ip === "168.63.129.16" ||
      /^192\.88\.99\./.test(ip)
    )
  ) {
    throw new Refusal(unavailable);
  }
  return ips[0];
}

async function resolve(host: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch(
    "https://dns.google/resolve?type=A&name=" + host,
    { signal, redirect: "error" },
  );
  if (!response.ok) throw Error();
  const data = await response.json();
  if (data.Status !== 0 || data.TC) throw Error();
  return (data.Answer || []).filter((r: any) => r.type === 1).map((r: any) =>
    r.data
  );
}

type Page = { status: number; headers: Headers; text: string };
// Connect only to the validated numeric address. TLS verifies the original
// hostname on that same socket. No second DNS lookup or automatic redirects.
async function request(u: URL, ip: string, signal: AbortSignal): Promise<Page> {
  signal.throwIfAborted();
  let socket: Deno.Conn = await Deno.connect({ hostname: ip, port: 443 });
  const close = () => {
    try {
      socket.close();
    } catch { /* already closed */ }
  };
  signal.addEventListener("abort", close, { once: true });
  try {
    signal.throwIfAborted();
    socket = await Deno.startTls(socket as Deno.TcpConn, {
      hostname: u.hostname,
    });
    signal.throwIfAborted();
    const bytes = new TextEncoder().encode(
      `GET ${
        u.pathname + u.search
      } HTTP/1.1\r\nHost: ${u.hostname}\r\nUser-Agent: ${agent}/1.0\r\nAccept: text/html,text/plain\r\nAccept-Encoding: identity\r\nConnection: close\r\n\r\n`,
    );
    for (let n = 0; n < bytes.length;) {
      n += await socket.write(bytes.subarray(n));
    }
    const parser = new HTTPParser(HTTPParser.RESPONSE);
    const headers = new Headers(), chunks: Buffer[] = [];
    let status = 0, done = false, total = 0;
    parser[HTTPParser.kOnHeadersComplete] = (info) => {
      if (status || info.upgrade) throw Error();
      status = info.statusCode;
      for (let i = 0; i < info.headers.length; i += 2) {
        headers.append(info.headers[i], info.headers[i + 1]);
      }
      if (
        (headers.get("content-encoding") || "identity") !== "identity" ||
        Number(headers.get("content-length")) > 800000
      ) throw Error();
    };
    parser[HTTPParser.kOnBody] = (b) => {
      chunks.push(Buffer.from(b));
    };
    parser[HTTPParser.kOnMessageComplete] = () => {
      done = true;
    };
    const buf = Buffer.alloc(16384);
    while (!done) {
      const n = await socket.read(buf);
      if (n === null) {
        if (parser.finish() || !done) throw Error();
        break;
      }
      total += n;
      if (total > 820000 || parser.execute(buf.subarray(0, n)) !== n) {
        throw Error();
      }
    }
    return {
      status,
      headers,
      text: new TextDecoder("utf-8", { fatal: true }).decode(
        Buffer.concat(chunks),
      ),
    };
  } finally {
    signal.removeEventListener("abort", close);
    close();
  }
}

const blocked =
  /\b(none|noindex|nosnippet|noai|noarchive|nocache)\b|max-snippet\s*:\s*\d/i;
export type Block = { tag: string; text: string };
const blockTag =
  /^(?:main|article|section|header|div|h[1-6]|p|li|dt|dd|pre|blockquote|tr|br|hr)$/;
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export function extract(page: Page, u: URL): {
  source_url: string;
  source_type: "website";
  title: string;
  excerpt: string;
  blocks?: Block[];
  license: string;
  retrieved_at: string;
} {
  const type = page.headers.get("content-type")?.split(";")[0].trim()
    .toLowerCase();
  if (
    blocked.test(page.headers.get("x-robots-tag") || "") ||
    page.headers.has("content-disposition")
  ) throw new Refusal(restricted);
  let title = "";
  let blocks: Block[] = [];
  if (type === "text/plain") {
    for (const line of page.text.split(/\r?\n/)) {
      const text = clean(line);
      if (!text) continue;
      const heading = /^(#{1,6}) (.+)$/.exec(text);
      blocks.push(
        heading
          ? { tag: "h" + heading[1].length, text: heading[2] }
          : { tag: "p", text },
      );
      if (blocks.length >= 2000) break;
    }
  } else if (type === "text/html") {
    const body: Block[] = [], main: Block[] = [], article: Block[] = [];
    let depth = 0,
      skip = 0,
      focus = 0,
      inArticle = 0,
      articles = 0,
      inTitle = false;
    let tag = "", buffer = "";
    function flush() {
      const text = clean(buffer);
      buffer = "";
      if (!text) return;
      const block = { tag, text };
      if (body.length < 2000) body.push(block);
      if (focus && main.length < 2000) main.push(block);
      if (inArticle && article.length < 2000) article.push(block);
    }
    new Parser({
      onopentag(name, a) {
        if (++depth > 150) throw Error();
        if (
          name === "meta" &&
          /^(robots|nexusai|googlebot)$/i.test(a.name || "") &&
          blocked.test(a.content || "")
        ) throw new Refusal(restricted);
        if (name === "title" && !title) inTitle = true;
        if (
          !skip &&
          (/^(head|title|script|style|noscript|template|svg|iframe|nav|footer|aside|form|dialog|canvas|button)$/
            .test(name) ||
            "hidden" in a || "data-nosnippet" in a ||
            a["aria-hidden"] === "true" ||
            /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style || ""))
        ) skip = depth;
        if (skip) return;
        if (blockTag.test(name) || a.role === "main") {
          flush();
          tag = name;
        }
        if (!focus && (name === "main" || a.role === "main")) focus = depth;
        if (!inArticle && name === "article") {
          inArticle = depth;
          articles++;
        }
        if (name === "td" || name === "th") {
          if (name === "th") tag = "th";
          if (/\S/.test(buffer)) buffer += " · ";
        }
      },
      ontext(t) {
        if (inTitle) title += t;
        // Preserve inline formatting boundaries without injecting spaces
        // before punctuation or between pieces of the same word.
        if (!skip) buffer += t;
      },
      onclosetag(name) {
        if (name === "title") inTitle = false;
        if (!skip && (blockTag.test(name) || focus === depth)) {
          flush();
          tag = "";
        }
        if (inArticle === depth) inArticle = 0;
        if (focus === depth) focus = 0;
        if (skip === depth) skip = 0;
        depth--;
      },
    }).end(page.text);
    flush();
    // A document viewer can wrap its single article in several screens of
    // controls. On feeds with multiple articles, keep the main region.
    blocks = articles === 1 && article.length
      ? article
      : main.length
      ? main
      : body;
  } else throw new Refusal("Only HTML and plain-text pages are supported.");

  const excerpt = blocks.map((b) => b.text).join(" ").slice(0, 6000);
  if (
    !excerpt ||
    /^(just a moment|access denied|sign in|captcha|verify you are human)/i.test(
      clean(title) || excerpt,
    )
  ) throw new Refusal("No readable public text was available.");
  const headline = blocks.find((b) => b.tag === "h1" && b.text.length <= 160)
    ?.text;
  return {
    source_url: u.href,
    source_type: "website" as const,
    title: headline || clean(title).slice(0, 200) || u.hostname,
    excerpt,
    // For local ranking only. The whole block list is never sent to providers.
    blocks,
    license: "Public page excerpt",
    retrieved_at: new Date().toISOString(),
  };
}

export async function browse(
  raw: string,
  dns = resolve,
  get = request,
  signal = AbortSignal.timeout(9000),
) {
  // A pending TCP connect cannot be cancelled. Close it on arrival after timeout.
  const timeout = new Promise<string>((resolve) => {
    if (signal.aborted) resolve("The page timed out.");
    else {signal.addEventListener("abort", () =>
        resolve("The page timed out."), { once: true });}
  });
  return await Promise.race([timeout, read(raw, dns, get, signal)]);
}
async function read(
  raw: string,
  dns: typeof resolve,
  get: typeof request,
  signal: AbortSignal,
) {
  try {
    let u = target(raw);
    for (let hop = 0; hop <= 3; hop++) {
      const ip = publicAddress(await dns(u.hostname, signal));
      const rulesURL = new URL("/robots.txt", u);
      const policy = await get(rulesURL, ip, signal);
      if (policy.status === 200) {
        if (
          !/^text\/plain\b/i.test(policy.headers.get("content-type") || "") ||
          /^\s*</.test(policy.text)
        ) throw new Refusal(restricted);
        // CommonJS package exposes the factory directly in Deno.
        const parseRules = robots as unknown as (
          url: string,
          text: string,
        ) => {
          isAllowed: (url: string, agent: string) => boolean;
          getCrawlDelay: (agent: string) => number | undefined;
        };
        const rules = parseRules(rulesURL.href, policy.text);
        if (
          !rules.isAllowed(u.href, agent) ||
          !rules.isAllowed(decodeURI(u.href), agent) ||
          rules.getCrawlDelay(agent)
        ) {
          throw new Refusal(restricted);
        }
      } else if (![404, 410].includes(policy.status)) {
        throw new Refusal(restricted);
      }
      const page = await get(u, ip, signal);
      if (
        [301, 302, 303, 307, 308].includes(page.status) &&
        page.headers.has("location")
      ) {
        u = target(new URL(page.headers.get("location")!, u).href);
        continue;
      }
      if (page.status !== 200) {
        throw new Refusal(
          [401, 403, 429, 451].includes(page.status) ? restricted : unavailable,
        );
      }
      return extract(page, u);
    }
    throw Error();
  } catch (e) {
    return signal.aborted
      ? "The page timed out."
      : e instanceof Refusal
      ? e.message
      : unavailable;
  }
}

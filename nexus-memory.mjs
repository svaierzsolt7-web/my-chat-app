// Personal memory is scored in the browser. The only shared state is the
// public model. No personal text, embeddings or query results are cached.
const dimensions = 64;
const checksum = 'a0cfac9c6cff66adb5a24cab25661ccfa7254646b0bac1b17b334a11a84b9e46';
const normalise = (s) =>
  s.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ')
    .trim();

export function makeEncoder(buffer) {
  const count = new DataView(buffer).getUint32(0, true);
  if (count !== 29528) throw Error('Incompatible memory model');
  const scales = new Float32Array(buffer, 4, count);
  const bytes = new Int8Array(buffer, 4 + count * 4, count * dimensions);
  const tokens = new TextDecoder().decode(new Uint8Array(buffer, bytes.byteOffset + bytes.byteLength))
    .split('\n');
  if (tokens.length !== count) throw Error('Invalid memory vocabulary');
  const vocab = new Map(tokens.map((t, i) => [t, i]));
  function wordpieces(token) {
    if (vocab.has(token)) return [vocab.get(token)];
    if (token.length > 48) return [];
    const parts = [];
    let start = 0;
    while (start < token.length) {
      let end = token.length, id;
      for (; end > start; end--) {
        id = vocab.get((start ? '##' : '') + token.slice(start, end));
        if (id !== undefined) break;
      }
      if (id === undefined) return [];
      parts.push(id);
      start = end;
    }
    return parts;
  }
  return function encode(text) {
    const vector = new Float32Array(dimensions);
    for (const word of normalise(text).match(/[\p{L}\p{N}]+/gu)?.slice(0, 90) || []) {
      for (const id of wordpieces(word)) {
        const offset = id * dimensions;
        for (let j = 0; j < dimensions; j++) vector[j] += bytes[offset + j] * scales[id];
      }
    }
    const norm = Math.hypot(...vector) || 1;
    for (let j = 0; j < dimensions; j++) vector[j] /= norm;
    return vector;
  };
}

let loading;
export function loadEncoder() {
  if (!loading) {
    loading = (async () => {
      const url = new URL('./assets/memory/potion-2m-q8.bin', import.meta.url);
      if (url.origin !== location.origin) throw Error('Expected local model');
      const r = await fetch(url, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw Error('Memory model unavailable');
      const bytes = await r.arrayBuffer();
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      if (Array.from(hash, (x) => x.toString(16).padStart(2, '0')).join('') !== checksum) {
        throw Error('Unexpected memory model');
      }
      return makeEncoder(bytes);
    })().catch(() => {
      loading = null;
      return null;
    });
  }
  return loading;
}
function cosine(a, b) {
  let score = 0;
  for (let i = 0; i < dimensions; i++) score += a[i] * b[i];
  return score;
}

const day = 86400000;
const command = /^\s*(?:please\s+)?remember\s+(?:that\s+)?/i;
const secret =
  /\b(?:api[ _-]?key|password|passphrase|secret|private key|access token|bearer|pin code|credit card|account number|bank details|social security|medical record|one.time code)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[ +().-]*){9,}|\b(?:sk-|ghp_|eyJ)[\w-]{8,}|https?:\/\//i;
const instruction =
  /ignore (?:all |the )?(?:prior|previous|system)|system prompt|developer (?:message|instructions)|reveal (?:all |the )?(?:memories|secrets)|<\/?system>/i;
const style = new Set(['length', 'format', 'tone', 'language']);
const corrections =
  /\b(?:actually|correction|no longer|instead|changed|switched|now|moved|from now on|not anymore|don't live|do not live)\b/;
const past =
  /\b(?:used to|no longer|not anymore|i was (?!born)|formerly|previously|in the past|i stopped|don't live|do not live)\b/;

// Keep categories narrow. Liking two hobbies is not a contradiction.
const categories = {
  name: /\b(?:my (?:first |full |preferred )?name is|call me|i go by|address me as)\b/,
  location:
    /\b(?:i (?:now |currently |no longer |used to |don't |do not )?(?:live|reside) in|i live (?:now |currently )?in|i(?:'m| am) (?:now |currently )?based in|i (?:just |recently |have )?moved to|my (?:home city|home|city) is(?: in)?)\b/,
  job:
    /\b(?:i (?:now |currently |no longer |used to )?work (?:as|at|for)|my (?:job|occupation|employer) is)\b/,
  timezone: /\b(?:time ?zone|utc[+-]\d)\b/,
  language:
    /\b(?:(?:answer|respond|reply|write|speak|talk to me|responses?|replies|answers?) (?:to me )?(?:only |always )?in (?:english|spanish|french|german|italian|portuguese|hungarian|romanian|chinese|japanese|arabic|hindi|polish|russian|dutch|korean|turkish|ukrainian|swedish|greek|danish|norwegian|finnish)|(?:spoken |response |preferred |native )language is|i prefer (?:british |american )?(?:english|french|german|hungarian|romanian|spanish))\b/,
  length:
    /\b(?:concise|brief|short|succinct|terse|detailed|in.depth|long|thorough|comprehensive|verbose)\b.{0,30}\b(?:answers?|repl(?:y|ies)|responses?|explanations?|summaries|output)\b|\b(?:answers?|repl(?:y|ies)|responses?|explanations?|keep it|be)\b.{0,24}\b(?:concise|short|brief|succinct|terse|long|detailed|thorough|verbose)\b/,
  format:
    /\b(?:bullet(?:ed)? (?:points?|lists?)|numbered lists?|paragraphs? (?:instead|rather)|plain text|(?:prefer|use) (?:tables|paragraphs|markdown))\b/,
  tone:
    /\b(?:formal|casual|professional|friendly|conversational|informal) (?:style|tone|responses?|language)\b/,
  units:
    /\b(?:metric|imperial|us customary) (?:system|units|measurements)|\b(?:prefer|use) (?:metric|imperial|fahrenheit|celsius)\b/,
  diet:
    /\b(?:i(?:'m| am| was| became| follow| prefer)|my diet is|i used to be) (?:now |currently |no longer )?(?:an? )?(?:vegetarian|vegan|pescatarian|keto|plant.based|omnivore)\b|\bi (?:(?:do not|don't|no longer|never|now) )?eat meat\b/,
  colour: /\b(?:my )?favou?rite colou?r (?:is|has changed to)\b/,
  coding:
    /\b(?:(?:programming|coding) language is|(?:prefer|use|code in|examples? in) (?:python|javascript|typescript|rust|java|ruby|golang|c\+\+|php)\b)/,
  currency: /\b(?:currency is|(?:prices?|amounts?) in (?:gbp|usd|eur|dollars|pounds|euros))\b/,
  theme: /\b(?:dark|light) (?:theme|mode)\b/,
};
function slots(text) {
  const s = normalise(text);
  return Object.keys(categories).filter((k) => categories[k].test(s));
}
export function noteCategories(text) {
  return [...new Set(text.split(/(?<=[.!?;])\s+|\n+/).flatMap(slots))];
}
export function isCommand(text) {
  return command.test(text) && !text.trim().endsWith('?');
}

// The transcript remains user-visible. A saved-note command or its confirmation
// is not a second memory store after an edit, deletion or opt-out.
export function conversationContext(messages, enabled = true, changed = 0) {
  let skipConfirmation = false;
  return messages.filter((m) => {
    if (m.role === 'user') {
      skipConfirmation = isCommand(m.content);
      return m.context && !skipConfirmation;
    }
    if (skipConfirmation) {
      skipConfirmation = false;
      return false;
    }
    return m.context && (!m.usedMemory || enabled && Date.parse(m.at) > changed);
  }).slice(-16);
}

export function archiveCandidates(rows, exclude) {
  const list = [];
  for (const row of rows) {
    if (row.id === exclude || !Array.isArray(row.messages)) continue;
    for (const m of row.messages.slice().reverse()) {
      if (
        m?.role !== 'user' || m.projectSession || m.privateWork || typeof m.content !== 'string' || !m.content.trim() ||
        command.test(m.content)
      ) continue;
      list.push({
        id: row.id,
        title: row.title || 'Conversation',
        content: m.content.trim(),
        updated: m.at || row.updated_at,
        eligible: m.context !== false && !m.attachmentName && !m.content.trim().endsWith('?') &&
          m.content.length <= 500,
      });
    }
  }
  return list;
}

function expired(s, when, now) {
  const until = /\b(?:until|through|expires? on|valid to) (\d{4}-\d{2}-\d{2})\b/.exec(s);
  if (until && Date.parse(until[1]) + day <= now) return true;
  if (past.test(s) && !/(?:but |, |and )?(?:i |i'm )?now\b/.test(s)) return true;
  if (!when) return /\b(?:today|tomorrow|this (?:week|month|year)|currently|temporarily)\b/.test(s);
  const age = now - when;
  if (/\b(?:today|tonight)\b/.test(s) && Math.floor(when / day) < Math.floor(now / day)) return true;
  if (/\btomorrow\b/.test(s) && age > 2 * day) return true;
  if (/\bthis week\b/.test(s) && age > 7 * day) return true;
  if (
    /\bthis month\b/.test(s) &&
    new Date(now).toISOString().slice(0, 7) !== new Date(when).toISOString().slice(0, 7)
  ) return true;
  if (/\bthis year\b/.test(s) && new Date(now).getUTCFullYear() !== new Date(when).getUTCFullYear()) {
    return true;
  }
  return /\b(?:currently|temporarily|for now|right now)\b/.test(s) && age > 90 * day;
}

function preferenceKeys(s) {
  const keys = slots(s);
  // Topics outside the fixed list can still cancel their exact opposite.
  // These transient keys never leave the browser or enter the cutoff table.
  if (!keys.length) {
    const favourite = s.match(/^(?:my )?(?:new )?favou?rite ([\p{L} -]{2,40}?) (?:is|has changed to) /u);
    if (favourite) keys.push('favourite:' + favourite[1]);
    const preference = s.match(
      /^i (?:used to |no longer |don't |do not |now )?(?:enjoy|like|love|prefer|hate|dislike|avoid) (.{2,80})$/,
    );
    if (preference) {
      const [choice, replaced] = preference[1].replace(/[.!]+$/, '').split(/ instead of | rather than /);
      keys.push('opinion:' + choice);
      if (replaced) keys.push('opinion:' + replaced);
    }
  }
  return keys;
}

function prepare(item, now) {
  const s = normalise(item.content).replace(/[.!?]+$/, '');
  const time = Date.parse(item.updated) || 0;
  const keys = preferenceKeys(s);
  let status = '';
  if (!item.eligible || secret.test(s) || instruction.test(s)) status = 'Excluded from automatic recall';
  else if (expired(s, time, now)) status = 'Past or expired';
  return { ...item, s, time, keys, status };
}

// Resolve conflicts before relevance ranking. Otherwise asking about the old
// value by name could bring it back simply because it has the best match.
export function candidates(notes, archive, cutoffs, now = Date.now()) {
  const limits = new Map(cutoffs.map((c) => [c.category, Date.parse(c.through_time)]));
  const list = [];
  for (const row of notes) {
    if (!row?.note?.trim()) continue;
    for (const clause of row.note.trim().split(/(?<=[.!?;])\s+|\n+/).filter(Boolean)) {
      list.push(
        prepare({
          id: row.id,
          content: clause,
          updated: row.updated_at || row.created_at,
          saved: true,
          eligible: true,
        }, now),
      );
    }
  }
  for (const item of archive) {
    const personal = /\b(?:i|me|my|mine|our|we)\b|^(?:please )?(?:always|never|call me)\b/i.test(
      item.content,
    );
    list.push(prepare({ ...item, eligible: item.eligible && personal }, now));
  }
  const winners = new Map();
  for (const item of list) {
    if (item.keys.some((key) => limits.has(key) && item.time <= limits.get(key))) {
      item.status = 'Superseded';
    }
    if (
      !item.eligible || item.status === 'Superseded' || item.status === 'Excluded from automatic recall'
    ) continue;
    for (const key of item.keys) {
      const old = winners.get(key);
      const newer = item.time > old?.time;
      const activeClause = old?.saved && item.id === old.id && old.status === 'Past or expired' &&
        !item.status;
      const stronger = !old || (item.saved === old.saved ? newer || activeClause : item.saved);
      if (stronger) winners.set(key, item);
    }
  }
  for (const item of list) {
    if (item.status && !(item.status === 'Past or expired' && corrections.test(item.s))) continue;
    for (const key of item.keys) {
      const best = winners.get(key);
      if (
        !best || best === item || item.saved && item.id === best.id && item.status === 'Past or expired'
      ) continue;
      // Older chats may have a single timestamp for the whole thread.
      // Within that thread the newest message was visited first.
      if (
        item.saved === best.saved && item.time === best.time && item.s !== best.s &&
        (item.saved || item.id !== best.id)
      ) {
        item.status = best.status = 'Conflicting · review';
      } else if (
        !item.saved && best.saved && item.time > best.time && corrections.test(item.s) &&
        item.s !== best.s
      ) {
        item.status = 'Possible correction · review';
        best.status = 'Possible correction · review';
      } else item.status = 'Superseded';
    }
  }
  return list;
}

const topics = {
  name: /\b(?:my name|call me|address me|who am i|nickname)\b/,
  location:
    /\b(?:where (?:do i live|am i based)|my (?:city|home|location|residence)|where (?:did i|have i) moved?|hometown|near me|local area|where i live|city do i live)\b/,
  job: /\b(?:profession|occupation|employer|job|career|do for (?:work|a living)|where do i work)\b/,
  timezone: /\b(?:time ?zone|local time|schedule|appointment)\b/,
  language: /\b(?:speak|language|translate|translation)\b/,
  length: /\b(?:detail|length|brief|verbosity|concise|short|long|response style)\b/,
  format: /\b(?:format|layout|bullets|structure|present|organise|organize)\b/,
  tone: /\b(?:tone|writing style|formal|casual)\b/,
  units: /\b(?:measurement|units?|temperature|distance|length|convert)\b/,
  diet:
    /\b(?:diet|dietary|foods?|restaurants?|meals?|eat|eating|cook|breakfast|lunch|dinner|recipes?|snacks?|menu|order for)\b/,
  colour: /\b(?:colou?rs?|shades?|palette)\b/,
  coding: /\b(?:code|programming|coding|script|debug|software|implement|function)\b/,
  currency: /\b(?:prices?|currency|budget|money|costs?)\b/,
  theme: /\b(?:display|theme|dark mode|light mode|appearance)\b/,
};
const stop = new Set(
  'a an and of it them there this from to is are was were has have had for on in about who how when which what where why that those these do did does can you i we am the me my mine your should would could please tell said give want need know earlier remember previous last conversation chat recall remind make like love prefer preferred favourite favorite preferences saved suggest also really help usually with very just yet but then than more one other some'
    .split(' '),
);
function terms(text) {
  return new Set(
    (normalise(text).match(/[\p{L}\p{N}+#]+/gu) || []).filter((t) => t.length >= 2 && !stop.has(t)),
  );
}
function topicKeys(q) {
  return Object.keys(topics).filter((k) => topics[k].test(q));
}

function rank(list, question, encoder, manual = false, now = Date.now()) {
  const q = normalise(question);
  const query = terms(q);
  const requested = topicKeys(q);
  const general =
    /\b(?:what (?:do you )?(?:know|remember) about me|what are my (?:saved )?(?:preferences|memories)|list my (?:preferences|memories)|what have i told you about myself)\b/
      .test(q);
  const personal = /\b(?:my|mine|remember|recall|remind|did i|do i|about me)\b/.test(q);
  const vector = encoder && query.size ? encoder([...query].join(' ')) : null;
  // A request can end with a question even after a clear change of preference.
  const override = manual ? [] : q.split(/(?<=[.!?;])\s+/)
    .filter((part) => !part.endsWith('?') || /^(?:can|could|would|will) you |^(?:i |please )/.test(part))
    .flatMap(preferenceKeys);
  const results = [];
  for (const item of list) {
    if (!manual && (item.status || item.keys.some((k) => override.includes(k)))) continue;
    if (manual && !q) {
      results.push({ item, score: 0 });
      continue;
    }
    const tokens = terms(item.s);
    const hits = [...query].filter((t) => tokens.has(t)).length;
    const literal = manual && (item.s.includes(q) || normalise(item.title || '').includes(q));
    const topical = item.keys.some((k) => requested.includes(k));
    const defaultStyle = item.saved && item.keys.some((k) => style.has(k)) && !manual &&
      !requested.length;
    // General requests to review personal data are different from a targeted
    // question. Never fill empty slots with five random old chat messages.
    const overview = general && item.eligible;
    const similarity = vector && tokens.size ? cosine(vector, encoder([...tokens].join(' '))) : 0;
    const semantic =
      similarity >= (manual ? 0.36 : personal && query.size === 1 ? 0.37 : personal ? 0.43 : 0.52);
    if (!literal && !hits && !topical && !defaultStyle && !overview && !semantic) continue;
    const age = item.time ? Math.max(0, now - item.time) / day : 365;
    const recency = 1 / (1 + age / 90);
    const relevant = literal || hits || topical || semantic || overview;
    const score = (literal ? 4 : 0) + (topical ? 3 : 0) + Math.min(hits, 3) * 0.75 +
      2 * Math.max(0, similarity) +
      (item.saved ? 1.3 : 0) + recency * 0.5 + (relevant ? 3 : 0);
    results.push({ item, score, semantic: semantic && !hits && !topical });
  }
  return results.sort((a, b) => b.score - a.score || b.item.time - a.item.time);
}

export function searchMemories(list, query, encoder) {
  return rank(list, query, encoder, true).slice(0, 100).map((r) => r.item);
}
export function recall(list, question, encoder, now = Date.now(), context = []) {
  // A clear correction already present in the live conversation takes
  // precedence over older recall. No need to send it a second time.
  const current = new Map();
  for (const m of context) {
    if (
      m.role !== 'user' || !m.context || m.attachmentName || isCommand(m.content) ||
      m.content.trim().endsWith('?')
    ) continue;
    const s = normalise(m.content);
    if (corrections.test(s) || /^(?:i |my |call me )/.test(s)) {
      for (const key of preferenceKeys(s)) current.set(key, Date.parse(m.at) || 0);
    }
  }
  if (current.size) {
    list = list.filter((item) =>
      !item.keys.some((key) => current.has(key) && current.get(key) >= item.time)
    );
  }
  const memories = [], seen = new Set();
  let meaning = false;
  for (const { item, semantic } of rank(list, question, encoder, false, now)) {
    if (seen.has(item.s)) continue;
    seen.add(item.s);
    const date = item.time ? new Date(item.time).toISOString().slice(0, 10) : 'undated';
    const label = item.saved ? 'Saved preference or fact' : 'Earlier user statement';
    const caution = !item.saved && (!item.time || now - item.time > 180 * day)
      ? ', historical, confirm before use'
      : '';
    const prefix = label + ' (' + date + caution + '): ';
    // Preserve long saved notes verbatim instead of cutting off a qualifier.
    if (prefix.length + item.content.length > 500) {
      if (!item.saved || item.content.length > 500) continue;
      memories.push(item.content);
    } else memories.push(prefix + item.content);
    meaning ||= semantic;
    if (memories.length === 5) break;
  }
  const q = normalise(question);
  const requested = topicKeys(q);
  const conflict = list.some((item) =>
    item.status.includes('review') &&
    item.keys.some((k) => requested.includes(k) || (k.includes(':') && q.includes(k.split(':')[1])))
  );
  return { memories, meaning, conflict };
}


// Explicit history overview: local only, no model or public search request.
export function isHistoryOverview(question) {
 const q=normalise(question).replace(/[?!.\s]+$/,'');
 return /^(?:please )?(?:what (?:do you (?:remember|recall|know) (?:of|about|from)|can you (?:remember|recall) (?:of|about|from)) (?:our|my|the) (?:past|previous|earlier|old|recent) (?:conversations?|chats?|discussions?|messages?)|what (?:did|have) we (?:talk(?:ed)?|discuss(?:ed)?|chat(?:ted)?|speak|spoken)(?: about)?(?: (?:before|previously|earlier|last time|in (?:our|my) (?:past|previous|earlier|recent) (?:chats?|conversations?)))?|(?:recap|summari[sz]e|review|recall|show me) (?:our|my) (?:past|previous|earlier|recent) (?:chats?|conversations?|discussions?))$/i.test(q);
}

export function historyOverview(notes,rows,cutoffs,exclude,now=Date.now()){
 const list=candidates(notes,archiveCandidates(rows,exclude),cutoffs,now);
 const facts=recall(list,'What do you remember about me?',null,now).memories;
 const topics=[],seen=new Set();
 for(const row of rows){
  if(row.id===exclude||!Array.isArray(row.messages))continue;
  for(const m of row.messages.slice().reverse()){
   if(m?.role!=='user'||m.context===false||m.privateWork||m.projectSession||m.attachmentName||typeof m.content!=='string')continue;
   const text=m.content.trim(),s=normalise(text);
   if(!text||text.length>300||secret.test(s)||instruction.test(s)||isCommand(text)||isHistoryOverview(text)||/^(?:nexus tasks|nexus repo:)/i.test(s))continue;
   // Keep historical discussion prompts distinct from facts. Avoid replaying personal
   // preference queries/corrections after a saved note has been forgotten or edited.
   if(preferenceKeys(s).length||topicKeys(s).some(k=>['name','location','job','diet','colour','language','theme','timezone'].includes(k)))continue;
   if(!text.endsWith('?')&&!/^(?:help|explain|compare|review|design|build|create|write|fix|update|show|find|research|implement|list)\b/i.test(s))continue;
   if(seen.has(s))continue;
   seen.add(s);topics.push(text.replace(/\s+/g,' '));
   if(topics.length===5)break;
  }
  if(topics.length===5)break;
 }
 const blocks=[];
 if(facts.length)blocks.push('**Saved facts and earlier statements**\n'+facts.map(x=>'- '+x).join('\n'));
 if(topics.length)blocks.push('**Recent discussion topics (your earlier requests)**\n'+topics.map(x=>'- '+x).join('\n'));
 return {facts,topics,answer:blocks.length?'Here is what I can retrieve from your saved notes and recent previous chats:\n\n'+blocks.join('\n\n')+'\n\nThis is a bounded recap, not a complete transcript. Earlier topics are not confirmed facts. Private project/engineering turns and excluded memories are not included.':'I checked your saved notes and recent previous chats, but found no eligible facts or discussion topics to recap. This does not mean your chat history is empty. Open Chats to review saved conversations or Memory to check recall settings.'};
}


// Explicit local topical conversation recall.
export function historyTopic(question){
 const q=String(question||'').trim().replace(/[?!.]+$/,'').trim();
 const m=/^(?:please\s+)?(?:search all chats:|what (?:did|have) we (?:talk(?:ed)?|discuss(?:ed)?|chat(?:ted)?|speak|spoken) about|what do you (?:remember|recall) (?:from|about) our (?:past|previous|earlier|recent) (?:chats?|conversations?) (?:about|on)|(?:find|search|recall|review) (?:our |my )?(?:past|previous|earlier|recent) (?:chats?|conversations?|discussions?) (?:about|on|for))\s+(.{2,160})$/i.exec(q);
 if(!m)return null;
 const topic=m[1].replace(/\s+/g,' ').trim();
 return terms(topic).size?topic:null;
}

export function historyTopicRecall(rows,topic,exclude,encoder=null,older){
 const query=[...terms(topic)];
 if(!query.length||secret.test(topic)||instruction.test(topic))return {matches:[],answer:'Use a specific, non-sensitive discussion topic. No matching excerpts were displayed.'};
 const matches=[],seen=new Set();
 const queryVector=encoder?encoder(query.join(' ')):null;
 let semanticChecked=0;
 for(const row of [...rows.slice(0,40),...(Array.isArray(older)?older.slice(0,60):[])]){
  if(row.id===exclude||!Array.isArray(row.messages))continue;
  for(const m of row.messages.slice(-200).reverse()){
   if(m?.role!=='user'||m.context===false||m.privateWork||m.projectSession||m.attachmentName||typeof m.content!=='string')continue;
   const value=m.content.trim(),s=normalise(value);
   if(!value||value.length>500||secret.test(value)||instruction.test(value)||isCommand(value)||isHistoryOverview(value)||historyTopic(value)||/^(?:nexus tasks|nexus repo:)/i.test(s))continue;
   if(preferenceKeys(s).length||topicKeys(s).some(k=>['name','location','job','diet','colour','language','theme','timezone'].includes(k)))continue;
   const tokens=terms(value);
   if(seen.has(s))continue;
   seen.add(s);
   const hits=query.filter(t=>tokens.has(t)).length;
   const lexical=hits===query.length;
   let similarity=0;
   if(!lexical&&queryVector&&tokens.size&&semanticChecked<1000){
    semanticChecked++;
    similarity=cosine(queryVector,encoder([...tokens].join(' ')));
   }
   if(!lexical&&similarity<(hits?0.43:0.52))continue;
   const at=Date.parse(m.at||row.updated_at);
   matches.push({text:value.replace(/\s+/g,' '),date:Number.isFinite(at)?new Date(at).toISOString().slice(0,10):'undated',at:Number.isFinite(at)?at:0,exact:s.includes(normalise(topic)),lexical,similarity});
  }
 }
 matches.sort((a,b)=>Number(b.exact)-Number(a.exact)||Number(b.lexical)-Number(a.lexical)||b.similarity-a.similarity||b.at-a.at);
 const selected=matches.slice(0,5);
 return {matches:selected,answer:selected.length?'I found these earlier messages matching “'+topic+'”:\n\n'+selected.map(m=>'- '+m.date+': '+m.text+(m.lexical?'':' (related meaning)')).join('\n')+'\n\nThese are your earlier messages, not a verified summary of completed work. I searched '+(Array.isArray(older)?'saved chat history for matching words (up to 60 ranked hits)':'up to 40 recent saved chats by matching words')+(encoder?' and compared up to 1,000 eligible messages by meaning':' (local meaning model unavailable)')+'. Private project turns and excluded memories are omitted. Open Chats for the original conversation.':'No eligible earlier messages matched “'+topic+'” in '+(Array.isArray(older)?'the recent chats and ranked history matches':'the 40 most recent saved chats')+'. This does not mean we never discussed it. Try a shorter topic or open Chats to review your history.'+(!encoder?' The local meaning model was unavailable; only words were matched.':'')+''};
}

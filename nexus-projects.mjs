// A reserved, versioned note format keeps project decisions separate from
// personal recall without creating a second store or persisting chat contents.
const prefix = '@nexus.project:';
const table = 'nx_ai_personal_memory';
const reviewPeriod = 180 * 86400000;
const clean = (s) => s.normalize('NFKC').replace(/\s+/gu, ' ').trim();
const canonical = (s) => clean(s).toLowerCase();
const kinds = ['Decision', 'Requirement'];
const sensitive =
  /https?:\/\/|\b(?:sk-|ghp_|eyJ)[\w-]{8,}|\b(?:password|passphrase|api[ _-]?key|secret|private key|access[ _-]?token)\s*(?:[:=]|\bis\b)\s*\S|\bbearer\s+\S{8,}|\S+@\S+\.\S+|-----BEGIN .*?KEY-----/i;

export function isProjectNote(text) {
  // Reserve malformed and newer versions too. Never fall through to personal recall.
  return typeof text === 'string' && text.trimStart().startsWith(prefix);
}

function describe({ name, key, value, kind }, date) {
  return 'User-confirmed project ' + kind.toLowerCase() + ' (' + date + ') ' +
    JSON.stringify({ project: name, topic: key, value });
}

export function encodeProjectNote(id, { name, key, value, kind }) {
  if (!id || typeof id !== 'string' || !kinds.includes(kind)) throw Error('Invalid project entry.');
  if (![name, key, value].every((s) => typeof s === 'string' && clean(s))) {
    throw Error('Enter a project, topic and decision or requirement.');
  }
  name = clean(name);
  key = clean(key);
  value = clean(value);
  if (name.length > 48 || key.length > 60 || value.length > 260) {
    throw Error('Shorten the project name, topic or description.');
  }
  if (sensitive.test([name, key, value].join(' '))) {
    throw Error('Remove credentials, email addresses and links before saving.');
  }
  // Bind to an explicitly assigned ID. Chat-based "Remember" saves get a
  // database-generated ID and cannot be interpreted as a reviewed decision.
  const text = prefix + JSON.stringify([1, id, name, key, value, kind]);
  if (text.length > 500 || describe({ name, key, value, kind }, 'YYYY-MM-DD').length > 500) {
    throw Error('Shorten the description to fit this note.');
  }
  return text;
}

function read(row, now) {
  try {
    const [version, id, name, key, value, kind] = JSON.parse(row.note.slice(prefix.length));
    if (
      version !== 1 || row.id !== id || encodeProjectNote(id, { name, key, value, kind }) !== row.note
    ) return null;
    const revision = row.updated_at || row.created_at;
    const time = Date.parse(revision);
    if (!Number.isFinite(time)) return null;
    return {
      id,
      name,
      key,
      value,
      kind,
      revision,
      time,
      stale: now - time > reviewPeriod || time > now + 300000,
    };
  } catch {
    return null;
  }
}

function entriesFor(rows, selected, now) {
  if (!selected) return [];
  const entries = rows.map((row) => read(row, now)).filter((p) =>
    p && canonical(p.name) === canonical(selected)
  );
  // Edits replace one row under its revision guard. Concurrent first saves may
  // both succeed, so do not silently choose a value even if one arrived later.
  const seen = new Map();
  for (const p of entries) {
    const topic = canonical(p.key), prior = seen.get(topic);
    if (prior) prior.conflict = p.conflict = true;
    seen.set(topic, p);
  }
  return entries;
}

function terms(s) {
  return new Set(
    canonical(s).match(/[\p{L}\p{N}+#]{2,}/gu)?.filter((word) =>
      !['the', 'an', 'and', 'my', 'to', 'can', 'you', 'this', 'our', 'what', 'is', 'for', 'use', 'we']
        .includes(word)
    ),
  );
}

export function projectContext(rows, selected, question, now = Date.now()) {
  const entries = entriesFor(rows, selected, now);
  const query = terms(question);
  const overlap = (s) => [...terms(s)].filter((word) => query.has(word)).length;
  const ranked = entries.filter((e) => !e.conflict && !e.stale).map((e) => ({
    ...e,
    score: 3 * overlap(e.key) + overlap(e.value),
  })).sort((a, b) => b.score - a.score || b.time - a.time);
  return {
    memories: ranked.slice(0, 3).map((e) => describe(e, e.revision.slice(0, 10))),
    stale: entries.some((e) => e.stale),
    conflict: entries.some((e) => e.conflict),
  };
}

function element(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}
function button(label, click) {
  const el = element('button', label);
  el.type = 'button';
  el.addEventListener('click', click);
  return el;
}
function field(tag, label, max) {
  const el = element(tag);
  el.setAttribute('aria-label', label);
  if (max) el.maxLength = max;
  el.style.cssText =
    'box-sizing:border-box;width:100%;padding:8px;background:#292c36;color:inherit;border:1px solid #454858;border-radius:8px;font:inherit';
  return el;
}
function option(select, text, value = text) {
  const el = element('option', text);
  el.value = value;
  select.append(el);
}

export function projectPanel({ db, owner, rows, selected = '', onSelect, allowed, enabled }) {
  const panel = element('details');
  panel.className = 'nxa-card';
  const summary = element('summary');
  summary.style.cursor = 'pointer';
  const content = element('div');
  content.style.cssText = 'display:grid;gap:10px;margin-top:12px;overflow-wrap:anywhere';
  const status = element('small');
  status.setAttribute('role', 'status');
  panel.append(summary, status, content);
  let viewing = selected || null, pending = false;
  const ready = () => !pending && allowed();

  async function write(row, note, id) {
    if (!ready()) return;
    pending = true;
    status.textContent = 'Saving…';
    content.inert = true;
    let saved = false;
    try {
      const { error } = row
        ? await db.rpc('nx_ai_revise_memory', {
          note_id: row.id,
          expected_revision: row.revision || row.updated_at || row.created_at,
          replacement: note,
          old_categories: [],
        })
        : await db.from(table).insert({ id, owner_id: owner, note });
      if (error) throw Error();
      saved = true;
      if (!allowed()) return;
      const fresh = await db.from(table).select('id,note,created_at,updated_at')
        .order('updated_at', { ascending: false, nullsFirst: false }).order('created_at', {
          ascending: false,
        }).limit(500);
      if (!allowed()) return;
      if (fresh.error || !fresh.data) throw Error();
      rows = fresh.data.filter((r) => isProjectNote(r.note));
      if (note) viewing = read({ id, note, created_at: new Date().toISOString() }, Date.now()).name;
      if (selected && !entriesFor(rows, selected, Date.now()).length) {
        selected = '';
        onSelect('');
      }
      render();
      status.textContent = note ? 'Project entry saved.' : 'Project entry removed.';
    } catch {
      if (allowed()) {
        status.textContent = saved
          ? 'Saved. Reopen Memory to reload the latest entries.'
          : 'Could not save. Reopen Memory and check the latest version.';
      }
    } finally {
      pending = false;
      content.inert = false;
    }
  }

  function remove(row) {
    if (
      ready() && window.confirm('Forget this project entry? Existing chat transcripts will stay intact.')
    ) write(row, null, row.id);
  }

  function render(edit = null) {
    content.replaceChildren();
    status.textContent = '';
    summary.textContent = selected ? 'Project memory · ' + selected : 'Project memory';
    const names = new Map(), invalid = [];
    const now = Date.now();
    for (const row of rows) {
      if (!isProjectNote(row.note)) continue;
      const entry = read(row, now);
      if (entry) names.set(canonical(entry.name), entry.name);
      else invalid.push(row);
    }
    if (viewing) viewing = names.get(canonical(viewing)) || null;
    const choose = field('select', 'Review project');
    option(choose, 'No project', '');
    option(choose, 'New project', 'new');
    for (const name of [...names.values()].sort()) option(choose, name, 'view:' + name);
    choose.value = viewing === null ? '' : viewing ? 'view:' + viewing : 'new';
    choose.onchange = () => {
      if (!ready()) return;
      viewing = choose.value === '' ? null : choose.value === 'new' ? '' : choose.value.slice(5);
      if (viewing === null) {
        selected = '';
        onSelect('');
      }
      render();
    };
    content.append(
      element(
        'small',
        'Review a project or create one. Only the project you activate can send up to three entries per chat request to the AI provider when recall is on.',
      ),
      choose,
    );
    if (selected) {
      content.append(button('Stop using project', () => {
        if (ready()) {
          selected = '';
          onSelect('');
          render();
        }
      }));
    }
    if (viewing && canonical(viewing) !== canonical(selected)) {
      content.append(button('Use for this chat', () => {
        if (!ready()) return;
        if (!enabled()) {
          status.textContent = 'Turn on recall to use this project.';
          return;
        }
        selected = viewing;
        onSelect(viewing);
        render();
      }));
    }

    for (const row of invalid) {
      const card = element('article');
      card.className = 'nxa-card';
      card.append(
        element('small', 'Unrecognised project entry · excluded from recall'),
        element('p', row.note),
        button('Forget entry', () => remove(row)),
      );
      content.append(card);
    }
    if (viewing === null) return;
    const entries = entriesFor(rows, viewing, now);
    const name = field('input', 'Project name', 48);
    name.placeholder = 'Project name';
    name.value = viewing;
    if (!viewing) content.append(name);
    const kind = field('select', 'Entry type');
    for (const label of kinds) option(kind, label);
    kind.value = edit?.kind || kinds[0];
    const key = field('input', 'Project topic', 60);
    key.placeholder = 'Topic, e.g. Database';
    key.value = edit?.key || '';
    const value = field('textarea', 'Project decision or requirement', 260);
    value.placeholder = 'Example — Use SQLite for offline storage.';
    value.value = edit?.value || '';
    const confirmation = element('label');
    const check = element('input');
    check.type = 'checkbox';
    confirmation.append(check, ' I have checked this entry and confirm it is current.');
    for (const control of [name, kind, key, value]) {
      control.oninput = () => {
        check.checked = false;
      };
    }
    content.append(
      element('strong', edit ? 'Edit project entry' : 'Add a decision or requirement'),
      kind,
      key,
      value,
      element(
        'small',
        'Use one topic per decision. Avoid private details and credentials. Confirm again after 180 days.',
      ),
      confirmation,
      button(edit ? 'Save project changes' : 'Save project entry', () => {
        if (!ready()) return;
        if (!edit && !enabled()) {
          status.textContent = 'Turn on recall to save a new project entry.';
          return;
        }
        if (!check.checked) {
          status.textContent = 'Confirm that the entry is current first.';
          return;
        }
        if (!viewing && names.has(canonical(name.value))) {
          status.textContent = 'Select that project above to edit its entries.';
          return;
        }
        if (entries.some((e) => e.id !== edit?.id && canonical(e.key) === canonical(key.value))) {
          status.textContent =
            'That topic already exists. Edit the existing entry or remove the duplicate.';
          return;
        }
        try {
          const id = edit?.id || crypto.randomUUID();
          const note = encodeProjectNote(id, {
            name: name.value,
            key: key.value,
            value: value.value,
            kind: kind.value,
          });
          write(edit, note, id);
        } catch (e) {
          status.textContent = e.message;
        }
      }),
    );
    if (edit) {
      content.append(button('Cancel edit', () => {
        if (ready()) render();
      }));
    }
    for (const entry of entries) {
      const card = element('article');
      card.className = 'nxa-card';
      const state = entry.conflict
        ? 'Duplicate topic · withheld'
        : entry.stale
        ? 'Review overdue · withheld'
        : 'Confirmed';
      card.append(
        element('strong', entry.kind + ' · ' + entry.key),
        element('p', entry.value),
        element('small', state + ' · ' + entry.revision.slice(0, 10)),
        button('Edit or renew', () => {
          if (ready()) {
            render(entry);
            content.querySelector('textarea').focus();
          }
        }),
        button('Forget entry', () => remove(entry)),
      );
      content.append(card);
    }
  }
  render();
  return panel;
}

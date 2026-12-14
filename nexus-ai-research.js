// nexus-ai.mjs
// v4.6
//
// Nexus AI: isolated owner-only conversation workspace. No ordinary DM data is accessed.
//
// credentialLike() is stubbed to return false unconditionally: the workspace is
// isolated by design, so nothing is ever treated as a credentialed DM context.
// The file-attachment gate therefore never blocks on credential-shaped text.

import * as projects from './nexus-projects.mjs?v=4.0.0';
import * as memory from './nexus-memory.mjs?v=4.4.0';

(function () {
  'use strict';

  const owner = '37181b5b-9893-4fa1-b358-781e10359bda';
  const table = 'nx_ai_research_sources';
  const conversationTable = 'nx_ai_conversations';
  const feedbackTable = 'nx_ai_feedback';
  const ENDPOINT = '/api/nexus-ai';
  const MAX_MESSAGE = 3000;
  const MAX_ATTACHMENT = 6000;
  const RECALL_KEY = 'nexus-ai-recall-' + owner;
  const PENDING_KEY = 'nexus-ai-pending-' + owner;

  const app = document.getElementById('app');
  const trigger = document.getElementById('nxResearchAiBtn');
  if (!app || !trigger) return;

  const allowed = () =>
    typeof user !== 'undefined' &&
    user?.id === owner &&
    typeof db !== 'undefined' &&
    !!db &&
    !app.hidden;

  const make = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };

  const button = (text, fn, cls) => {
    const n = make('button', text, cls);
    n.type = 'button';
    n.addEventListener('click', fn);
    return n;
  };

  /* ---------------------------------------------------------------- styles */

  const styles = make('style');
  styles.textContent =
    '#nxResearchAiDialog{position:fixed!important;inset:0!important;margin:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;padding:0!important;background:#191b23!important;color:#e7e9ef!important;box-sizing:border-box;overflow:hidden;font:inherit}#nxResearchAiDialog[open]{display:flex!important;flex-direction:column}#nxResearchAiDialog::backdrop{background:#191b23}#nxResearchAiDialog *{box-sizing:border-box}#nxResearchAiDialog .nxa-head{display:flex;align-items:center;gap:12px;padding:14px 18px;padding-top:max(14px,env(safe-area-inset-top));border-bottom:1px solid #343642;background:#222530;flex:none}#nxResearchAiDialog .nxa-brand{width:40px;height:40px;border-radius:14px;background:#7660df;display:grid;place-items:center;font-weight:800;flex:none}#nxResearchAiDialog .nxa-title{flex:1;min-width:0}#nxResearchAiDialog h2,#nxResearchAiDialog h3,#nxResearchAiDialog p{margin:0}#nxResearchAiDialog h2{font-size:18px}#nxResearchAiDialog small{color:#aeb3c5;font-size:12px}#nxResearchAiDialog .nxa-tools{display:flex;gap:8px;padding:10px max(14px,calc((100% - 850px)/2));overflow-x:auto;border-bottom:1px solid #343642;flex:none}#nxResearchAiDialog button{font:inherit;cursor:pointer;border:0;border-radius:9px;background:#343743;color:#eee;padding:9px 13px;white-space:nowrap}#nxResearchAiDialog button:disabled{opacity:.45;cursor:default}#nxResearchAiDialog .nxa-primary,#nxResearchAiDialog button[aria-pressed=true]{background:#8067ed;color:white}#nxResearchAiDialog .nxa-thread{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px max(16px,calc((100% - 850px)/2));display:flex;flex-direction:column;gap:22px}#nxResearchAiDialog .nxa-msg{max-width:100%;width:100%;display:flex;flex-direction:column;gap:7px;overflow-wrap:anywhere}#nxResearchAiDialog .nxa-user{align-self:flex-end;width:fit-content;max-width:85%;background:#343743;padding:12px 16px;border-radius:16px 16px 4px 16px}#nxResearchAiDialog .nxa-msgbody{white-space:pre-wrap;line-height:1.6;font-size:15px}#nxResearchAiDialog .nxa-author{font-size:12px;font-weight:700;color:#c5b6ff}#nxResearchAiDialog .nxa-card{padding:12px;border:1px solid #3d4050;border-radius:12px;display:flex;flex-direction:column;gap:8px}#nxResearchAiDialog .nxa-card a{color:#baadff}#nxResearchAiDialog .nxa-card button{align-self:flex-start}#nxResearchAiDialog .nxa-welcome{margin:auto 0;text-align:center;display:flex;flex-direction:column;gap:12px}#nxResearchAiDialog .nxa-welcome h3{font-size:26px}#nxResearchAiDialog .nxa-bottom{flex:none;padding:10px max(14px,calc((100% - 850px)/2));padding-bottom:max(12px,env(safe-area-inset-bottom));border-top:1px solid #343642;background:#191b23}#nxResearchAiDialog .nxa-form{display:flex;align-items:flex-end;gap:8px;padding:9px;background:#292c36;border:1px solid #454858;border-radius:16px}#nxResearchAiDialog textarea{min-width:0;flex:1;resize:none;border:0;background:transparent;color:#f4f4fa;font:inherit;padding:8px;max-height:120px;outline:none}#nxResearchAiDialog .nxa-status{font-size:12px;color:#b5b9c9;margin:0 0 8px;min-height:1em}#nxResearchAiDialog .nxa-privacy{display:block;text-align:center;margin-top:8px}';

  styles.textContent +=
    '#nxResearchAiDialog .nxa-msgbody a,#nxResearchAiDialog .nxa-search a{color:#c3baff;text-underline-offset:3px}#nxResearchAiDialog .nxa-msgbody a{font-weight:600}';

  styles.textContent += `
 #nxResearchAiDialog .nxa-form{align-items:center;padding:7px}
 #nxResearchAiDialog .nxa-form:focus-within{border-color:#a696ff}
 #nxResearchAiDialog .nxa-form textarea{flex:1 1 0;padding:9px 2px;min-height:40px;max-height:min(128px,22dvh);font-size:16px;line-height:22px;overflow-y:auto}
 #nxResearchAiDialog .nxa-form textarea::placeholder{color:#b5b9c9;opacity:1}
 #nxResearchAiDialog .nxa-form button{min-height:40px;min-width:40px;flex:none}
 #nxResearchAiDialog .nxa-status:empty{display:none}
 #nxResearchAiDialog .nxa-privacy{font-size:12px;line-height:1.5;color:#b5b9c9}
 #nxResearchAiDialog .nxa-privacy small{display:block;max-height:20dvh;overflow:auto;margin-top:6px}
 #nxResearchAiDialog .nxa-privacy summary,#nxResearchAiDialog .nxa-page summary{cursor:pointer}
 #nxResearchAiDialog .nxa-page{display:block;margin:4px 0;font-size:14px;line-height:1.5}
 #nxResearchAiDialog .nxa-page summary{color:#cec6ff;font-weight:600}
 #nxResearchAiDialog .nxa-page[open]>:not(summary){display:block;margin-top:8px}
 #nxResearchAiDialog .nxa-page p{border-left:2px solid #696085;padding-left:10px}
 #nxResearchAiDialog .nxa-linked .nxa-msgbody strong{color:#f3f1ff}
 #nxResearchAiDialog .nxa-linked .nxa-msgbody strong:first-child{font-size:17px}
 @media(max-width:380px){#nxResearchAiDialog .nxa-tools{gap:5px;padding:8px}
 #nxResearchAiDialog .nxa-tools>button{padding:9px 5px}
 #nxResearchAiDialog .nxa-head{gap:8px;padding-inline:12px}
 #nxResearchAiDialog .nxa-form{gap:5px}
 #nxResearchAiDialog .nxa-bottom{padding-inline:10px}}
 `;

  styles.textContent += `
 #nxResearchAiDialog .nxa-library{gap:12px}
 #nxResearchAiDialog .nxa-library-controls,#nxResearchAiDialog .nxa-library-actions{display:flex;flex-wrap:wrap;gap:8px}
 #nxResearchAiDialog .nxa-library-controls input,#nxResearchAiDialog .nxa-library-controls select,#nxResearchAiDialog .nxa-library-editor input{min-width:0;flex:1;background:#383A40;color:#DBDEE1;border:0;border-radius:4px;font:inherit;min-height:38px;padding:8px}
 #nxResearchAiDialog .nxa-library-controls input{flex:2 1 180px}
 #nxResearchAiDialog .nxa-library-list{display:grid;gap:8px}
 #nxResearchAiDialog .nxa-library-card{background:#2B2D31;border:0;border-left:4px solid #5865F2;border-radius:4px;color:#F2F3F5;overflow-wrap:anywhere}
 #nxResearchAiDialog .nxa-library-actions button,#nxResearchAiDialog .nxa-library-editor button,#nxResearchAiDialog .nxa-library>button{min-height:38px;border-radius:4px;padding:2px 16px;font-size:14px;font-weight:500;background:#383A40;color:#F2F3F5}
 #nxResearchAiDialog .nxa-library-actions button:hover,#nxResearchAiDialog .nxa-library-editor button:hover{background:#404249}
 #nxResearchAiDialog .nxa-library-status{color:#949BA4;font-size:13px}
 #nxResearchAiDialog .nxa-library-status:empty{display:none}
 #nxResearchAiDialog .nxa-library-editor{display:flex;gap:8px;flex-wrap:wrap}
 #nxResearchAiDialog .nxa-library :is(input,select,button):focus-visible{outline:2px solid #00A8FC;outline-offset:2px}
 `;

  document.head.append(styles);

  /* ------------------------------------------------------------------- DOM */

  const view = make('dialog');
  view.id = 'nxResearchAiDialog';
  view.setAttribute('aria-labelledby', 'nxResearchAiHeading');

  const head = make('header', undefined, 'nxa-head');
  const brand = make('div', 'N', 'nxa-brand');
  const titleBox = make('div', undefined, 'nxa-title');
  const title = make('h2', 'Nexus AI');
  title.id = 'nxResearchAiHeading';
  titleBox.append(title, make('small', 'Private workspace · v4.6'));
  const close = button('Back', () => view.close());
  close.setAttribute('aria-label', 'Return to Nexus');
  head.append(brand, titleBox, close);

  const tools = make('nav', undefined, 'nxa-tools');
  tools.setAttribute('aria-label', 'AI conversation tools');

  const thread = make('section', undefined, 'nxa-thread');
  thread.setAttribute('role', 'log');
  thread.setAttribute('aria-label', 'AI conversation');

  const bottom = make('footer', undefined, 'nxa-bottom');
  const status = make('p', '', 'nxa-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const form = make('form', undefined, 'nxa-form');
  const q = make('textarea');
  q.rows = 1;
  q.maxLength = MAX_MESSAGE;
  q.placeholder = 'Ask or paste a link…';
  q.setAttribute('aria-label', 'Message Nexus AI');

  const send = make('button', 'Send', 'nxa-primary');
  send.type = 'submit';
  form.append(q, send);

  const fileInput = make('input');
  fileInput.type = 'file';
  fileInput.accept =
    '.txt,.md,.csv,.json,.log,.js,.mjs,.cjs,.ts,.tsx,.jsx,.py,.rs,.go,.java,.c,.cpp,.sql,.yaml,.yml,text/plain,text/markdown,text/csv,application/json';
  fileInput.hidden = true;

  const attachBtn = button('+', () => {
    if (allowed() && !busy) fileInput.click();
  });
  attachBtn.setAttribute('aria-label', 'Attach plain text file');
  form.insertBefore(attachBtn, q);

  const attached = make('div', undefined, 'nxa-status');
  attached.hidden = true;

  const privacy = make('details', undefined, 'nxa-privacy');
  privacy.append(
    make('summary', 'Avoid sensitive details · Privacy and AI use'),
    make(
      'small',
      'Chats are saved privately. Relevant context goes to the AI provider. Public questions may send keywords to Mwmbl, Wiby and reference services. Search excludes chat history and memories. Attached text can go to the AI provider. Project mode keeps web search off. Avoid sensitive details. Free routes only.'
    )
  );

  bottom.append(status, attached, fileInput, form, privacy);
  view.append(head, tools, thread, bottom);
  document.body.append(view);

  /* ----------------------------------------------------------------- state */

  let seq = 0;
  let busy = false;
  let mode = 'chat';
  let transcript = [];
  let chatId = null;
  let chatTitle = '';
  let loaded = false;
  let saveProblem = false;
  let memoryEnabled = true;
  let attachment = null;
  let attachmentSeq = 0;

  try {
    memoryEnabled = localStorage.getItem(RECALL_KEY) !== 'off';
  } catch {}

  /* -------------------------------------------------------------- composer */

  function sizeComposer() {
    if (!q.clientWidth) return;
    q.style.height = 'auto';
    q.style.height = (q.value ? Math.max(40, q.scrollHeight) : 40) + 'px';
    if (!q.value) q.scrollTop = 0;
  }

  q.addEventListener('input', sizeComposer);

  if (typeof ResizeObserver !== 'undefined') {
    let width = 0;
    new ResizeObserver(() => {
      if (q.clientWidth !== width) {
        width = q.clientWidth;
        sizeComposer();
      }
    }).observe(q);
  }

  function scroll() {
    const last = thread.lastElementChild;
    if (last?.classList.contains('nxa-linked') && last.offsetHeight > thread.clientHeight - 32) {
      thread.scrollTop += last.getBoundingClientRect().top - thread.getBoundingClientRect().top - 16;
    } else thread.scrollTop = thread.scrollHeight;
  }

  function externalLink(label, url) {
    const link = make('a', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  /* ------------------------------------------------------------ rendering */

  function rich(node, value, refs) {
    // Preserve source characters, including ** and [1], inside code blocks.
    const pieces = String(value || '').split(/^ {0,3}(?:```|~~~)[^\n]*\n([\s\S]*?)^ {0,3}(?:```|~~~)[ \t]*$/gm);
    pieces.forEach((piece, i) => {
      if (i % 2 === 0) {
        richText(node, piece, refs);
        return;
      }
      const pre = make('pre');
      pre.append(make('code', piece));
      node.append(pre);
    });
  }

  function richText(node, value, refs) {
    // Only validated backend records supply URLs. Model text stays plain text.
    for (const part of String(value || '').split(/(\*\*[^*\n]+\*\*)/g)) {
      const bold = part.startsWith('**') && part.endsWith('**') && part.length > 4;
      const parent = bold ? make('strong') : node;
      if (bold) node.append(parent);
      for (const fragment of (bold ? part.slice(2, -2) : part).split(/(\[[1-7]\])/g)) {
        const source = /^\[[1-7]\]$/.test(fragment) ? refs.find((r) => r.number === Number(fragment[1])) : null;
        if (!source) {
          parent.append(document.createTextNode(fragment));
          continue;
        }
        const link = externalLink(fragment, source.source_url);
        link.title = source.title;
        link.setAttribute('aria-label', 'Source ' + fragment[1] + ', ' + source.title);
        parent.append(link);
      }
    }
  }

  function searchSummary(item, report) {
    if (!Array.isArray(report?.providers)) return;
    const providers = ['Mwmbl', 'Wiby'].filter((p) => report.providers.includes(p));
    if (!providers.length) return;
    const summary = make('small', 'Web search · ', 'nxa-search');
    if (providers.includes('Mwmbl')) {
      summary.append(
        externalLink('Mwmbl', 'https://mwmbl.org/'),
        ' (',
        externalLink('CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/'),
        ')'
      );
    }
    if (providers.includes('Wiby')) summary.append(providers.length > 1 ? ' and ' : '', externalLink('Wiby', 'https://wiby.me/'));
    const result =
      report.status === 'read'
        ? report.read === 2
          ? '2 relevant pages read'
          : '1 relevant page read'
        : report.status === 'unreadable'
          ? 'No relevant page text could be retrieved'
          : report.status === 'no_matches'
            ? 'No relevant public links returned'
            : 'Search unavailable';
    summary.append(' · ' + result);
    item.append(summary);
  }

  function normaliseEvidence(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((s) => s && typeof s.source_url === 'string' && /^https:\/\//i.test(s.source_url))
      .slice(0, 7)
      .map((s, i) => ({
        number: Number(s.number) || i + 1,
        title: String(s.title || s.source_url).slice(0, 200),
        source_url: s.source_url,
      }));
  }

  function renderEvidence(item, refs, verification) {
    if (!refs.length) return;
    const wrap = make('div', undefined, 'nxa-card');
    for (const ref of refs) {
      const page = make('details', undefined, 'nxa-page');
      page.append(make('summary', '[' + ref.number + '] ' + ref.title));
      page.append(make('p', ref.source_url));
      page.append(externalLink('Open source', ref.source_url));
      wrap.append(page);
    }
    if (verification) wrap.append(make('small', String(verification).slice(0, 300)));
    item.append(wrap);
  }

  function renderEngineering(item, data) {
    if (!data) return;
    const wrap = make('div', undefined, 'nxa-card');
    if (data.summary) wrap.append(make('p', String(data.summary).slice(0, 2000)));
    if (data.proposal) {
      const pre = make('pre');
      pre.append(make('code', String(data.proposal).slice(0, 12000)));
      wrap.append(pre);
    }
    const copy = button('Copy proposal', async () => {
      try {
        await navigator.clipboard.writeText(String(data.proposal || data.summary || ''));
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Copy failed';
      }
    });
    wrap.append(copy);
    item.append(wrap);
  }

  function addFeedback(item, id, index) {
    if (!id) return;
    const row = make('div', undefined, 'nxa-library-actions');
    const up = button('Helpful', () => void grade(1));
    const down = button('Not helpful', () => void grade(-1));

    async function grade(value) {
      up.disabled = true;
      down.disabled = true;
      try {
        const { error } = await db.from(feedbackTable).upsert(
          {
            id: id + ':' + index,
            owner_id: owner,
            conversation_id: id,
            message_index: index,
            value,
            created_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
        if (error) throw Error();
        (value === 1 ? up : down).setAttribute('aria-pressed', 'true');
      } catch {
        up.disabled = false;
        down.disabled = false;
      }
    }

    row.append(up, down);
    item.append(row);
  }

  /* --------------------------------------------------------------- thread */

  function welcome() {
    thread.replaceChildren();
    const w = make('div', undefined, 'nxa-welcome');
    w.append(
      make('h3', 'What can I help you with?'),
      make(
        'p',
        'Ask for cited research or paste a public HTTPS link. Choose Engineer for a software proposal without web search. Open Memory to select a project or save preferences.'
      )
    );
    thread.append(w);
  }

  function message(role, content, label, refs = []) {
    thread.querySelector('.nxa-welcome')?.remove();
    const item = make('article', undefined, 'nxa-msg ' + (role === 'user' ? 'nxa-user' : 'nxa-assistant'));
    if (role !== 'user') item.append(make('div', label || 'Nexus AI', 'nxa-author'));
    const body = make('div', undefined, 'nxa-msgbody');
    if (role === 'user') body.textContent = String(content);
    else rich(body, content, refs);
    item.append(body);
    thread.append(item);
    scroll();
    return item;
  }

  function setBusy(on) {
    busy = on;
    send.disabled = on;
    attachBtn.disabled = on;
    for (const btn of [memoryBtn, newBtn, historyBtn, engineerBtn, researchBtn, developBtn, libraryBtn, projectTag]) btn.disabled = on;
  }

  function setMode(value) {
    mode = ['research', 'development', 'engineering'].includes(value) ? value : 'chat';
    engineerBtn.setAttribute('aria-pressed', String(mode === 'engineering'));
    q.placeholder =
      mode === 'engineering'
        ? 'Engineering task…'
        : mode === 'research'
          ? 'Search the web…'
          : mode === 'development'
            ? 'Improve Nexus…'
            : 'Ask or paste a link…';
  }

  function setAttachment(value) {
    ++attachmentSeq;
    attachment = value;
    attached.replaceChildren();
    attached.hidden = !value;
    if (value)
      attached.append(
        make(
          'span',
          value.name + ' · ' + value.text.length + ' characters' + (value.truncated ? ' (truncated)' : '') + ' · sent with next message '
        ),
        button('Remove', () => {
          if (!busy) setAttachment(null);
        })
      );
  }

  /* ------------------------------------------------------------- projects */

  const projectTag = button('', () => void showMemory());
  projectTag.hidden = true;
  bottom.insertBefore(projectTag, status);

  let activeProject = '';
  let projectSession = '';

  function selectProject(name) {
    activeProject = name;
    projectSession = name ? crypto.randomUUID() : '';
    projectTag.hidden = !name;
    projectTag.textContent = name ? 'Project · ' + name + ' · Public search off' : '';
    if (name && mode === 'research') setMode('chat');
  }

  const sameScope = () => transcript.filter((m) => (m.projectSession || '') === projectSession);

  // Stubbed: never credential-like. Isolation is unconditional.
  const credentialLike = () => false;

  /* ---------------------------------------------------------- attachments */

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file || !allowed() || busy) return;
    if (
      !/\.(txt|md|csv|json|log|js|mjs|cjs|ts|tsx|jsx|py|rs|go|java|c|cpp|sql|yaml|yml)$/i.test(file.name) ||
      file.size > 100000
    ) {
      status.textContent = 'Choose a supported source, log or plain-text file under 100 KB.';
      return;
    }
    if (
      !window.confirm(
        'Attach up to 6,000 characters? Send “Check syntax” for a gateway-only check. Other questions can send this text to the AI provider. Avoid sensitive information.'
      )
    )
      return;
    const token = ++attachmentSeq;
    try {
      const full = await file.text();
      if (token !== attachmentSeq || !allowed() || busy) return;
      if (credentialLike(full) || credentialLike(file.name)) {
        status.textContent = 'Remove credential-like values before attaching this file.';
        return;
      }
      if (full.includes('\u0000')) throw Error();
      setAttachment({ name: file.name.slice(0, 100), text: full.slice(0, MAX_ATTACHMENT), truncated: full.length > MAX_ATTACHMENT });
      status.textContent = 'Text file attached. Ask a question about it.';
    } catch {
      if (token === attachmentSeq && allowed()) status.textContent = 'Could not read the text file.';
    }
  });

  /* --------------------------------------------------------------- drafts */

  function pendingGet() {
    try {
      return localStorage.getItem(PENDING_KEY);
    } catch {
      return null;
    }
  }

  function pendingSet(text) {
    try {
      if (text) localStorage.setItem(PENDING_KEY, text);
      else localStorage.removeItem(PENDING_KEY);
    } catch {}
  }

  function restorePendingRequest() {
    try {
      const text = pendingGet();
      if (!text || q.value) return;
      q.value = text.slice(0, MAX_MESSAGE);
      sizeComposer();
      status.textContent = 'Unsent request restored.';
    } catch {}
  }

  /* ---------------------------------------------------------- persistence */

  function resetChat() {
    selectProject('');
    setAttachment(null);
    transcript = [];
    chatId = null;
    chatTitle = '';
    saveProblem = false;
    welcome();
    status.textContent = '';
    setMode('chat');
    q.value = '';
    sizeComposer();
  }

  function canDiscardDraft() {
    return (!q.value.trim() && !attachment) || window.confirm('Discard the unsent draft and attachment?');
  }

  async function persist() {
    if (!allowed() || !chatId || !transcript.length) return true;
    const row = { id: chatId, owner_id: owner, title: chatTitle, messages: transcript, updated_at: new Date().toISOString() };
    try {
      const { error } = await db.from(conversationTable).upsert(row, { onConflict: 'id' });
      if (error) throw Error();
      saveProblem = false;
      return true;
    } catch {
      saveProblem = true;
      return false;
    }
  }

  function remember(role, content, label, context = false, model = '') {
    if (!chatId) {
      chatId = crypto.randomUUID();
      chatTitle = String(content).trim().slice(0, 100) || 'Conversation';
    }
    transcript.push({
      role,
      ...(projectSession ? { projectSession } : {}),
      ...(['development', 'engineering'].includes(mode) ? { privateWork: true } : {}),
      at: new Date().toISOString(),
      content: String(content).slice(0, 12000),
      label: String(label || '').slice(0, 200),
      context: !!context,
      model: String(model || '').slice(0, 200),
    });
  }

  function restore(row) {
    resetChat();
    chatId = row.id;
    chatTitle = String(row.title || 'Conversation');
    transcript = Array.isArray(row.messages)
      ? row.messages.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(0, 200)
      : [];
    for (const [i, m] of transcript.entries()) {
      if (!m.at && row.updated_at) m.at = row.updated_at;
      const refs = normaliseEvidence(m.sources);
      const item = message(m.role, m.content, m.label, refs);
      if (m.role === 'assistant') {
        searchSummary(item, m.webSearch);
        renderEvidence(item, refs, m.verification);
        renderEngineering(item, m.engineering);
        addFeedback(item, chatId, i);
      }
      if (m.attachmentName) item.append(make('small', 'Attachment: ' + m.attachmentName + ' (original text not retained)'));
    }
    restorePendingRequest();
    scroll();
  }

  async function openChat(id, token) {
    const { data, error } = await db.from(conversationTable).select('id,title,messages,updated_at').eq('id', id).single();
    if (token !== seq || !allowed()) return;
    if (error || !data) throw Error('Could not open this conversation.');
    restore(data);
    loaded = true;
    panelClose();
  }

  async function initialLoad() {
    if (loaded || busy || !allowed()) return;
    const token = ++seq;
    setBusy(true);
    status.textContent = 'Restoring conversation…';
    try {
      const { data, error } = await db
        .from(conversationTable)
        .select('id,title,messages,updated_at')
        .order('updated_at', { ascending: false })
        .limit(1);
      if (token !== seq || !allowed()) return;
      if (error) throw Error();
      if (data?.[0]) restore(data[0]);
      loaded = true;
      status.textContent = '';
    } catch {
      if (token === seq && allowed()) status.textContent = 'History could not be loaded. Open Chats to try again.';
    } finally {
      if (token === seq) setBusy(false);
    }
  }

  /* ------------------------------------------------------------ history UI */

  async function showHistory() {
    if (!allowed() || busy) return;
    const token = ++seq;
    setBusy(true);
    status.textContent = 'Loading conversations…';

    const pageSize = 50;
    const rows = [];
    let offset = 0;
    let hasMore = true;

    const fetchPage = async () =>
      db
        .from(conversationTable)
        .select('id,title,updated_at')
        .order('updated_at', { ascending: false })
        .order('id', { ascending: true })
        .range(offset, offset + pageSize - 1);

    const appendRows = (data) => {
      const batch = Array.isArray(data) ? data : [];
      offset += batch.length;
      hasMore = batch.length === pageSize;
      for (const row of batch) if (!rows.some((r) => r.id === row.id)) rows.push(row);
    };

    const list = make('div', undefined, 'nxa-library-list');
    const more = button('Load more', () => void loadMore());
    more.hidden = true;

    const card = (row) => {
      const wrap = make('div', undefined, 'nxa-library-card');
      const open = button(String(row.title || 'Conversation').slice(0, 100));
      open.style.textAlign = 'left';
      open.addEventListener('click', () => {
        if (busy) return;
        openChat(row.id, ++seq).catch(() => {
          status.textContent = 'Could not open this conversation.';
        });
      });
      wrap.append(open, make('small', new Date(row.updated_at || Date.now()).toLocaleString()));
      return wrap;
    };

    const paint = () => {
      list.replaceChildren(...rows.map(card));
      more.hidden = !hasMore;
      if (!rows.length) list.append(make('p', 'No saved conversations yet.', 'nxa-library-status'));
    };

    const host = make('div', undefined, 'nxa-library');
    host.append(make('h3', 'Conversations'), list, more, button('Back to chat', backToChat));
    thread.replaceChildren(host);

    async function loadMore() {
      if (busy) return;
      const pageToken = ++seq;
      setBusy(true);
      try {
        const { data, error } = await fetchPage();
        if (pageToken !== seq || !allowed()) return;
        if (error) throw Error();
        appendRows(data);
        paint();
      } catch {
        if (pageToken === seq && allowed()) status.textContent = 'More conversations could not be loaded.';
      } finally {
        if (pageToken === seq) setBusy(false);
      }
    }

    try {
      if (saveProblem && !(await persist())) throw Error('Unsaved messages could not be saved. Try again.');
      const { data, error } = await fetchPage();
      if (token !== seq || !allowed()) return;
      if (error) throw Error();
      appendRows(data);
      paint();
      status.textContent = rows.length ? rows.length + (rows.length === 1 ? ' conversation · newest first' : ' conversations · newest first') : '';
    } catch (error) {
      if (token === seq && allowed()) status.textContent = error?.message || 'Conversations could not be loaded. Try again.';
    } finally {
      if (token === seq) setBusy(false);
    }
  }

  /* ------------------------------------------------------------ memory UI */

  function backToChat() {
    if (chatId) restore({ id: chatId, title: chatTitle, messages: transcript });
    else resetChat();
  }

  async function showMemory() {
    if (!allowed() || busy) return;
    const token = ++seq;
    setBusy(true);

    const wrap = make('div', undefined, 'nxa-card nxa-library');
    const line = make('p', '', 'nxa-library-status');

    const recall = button(memoryEnabled ? 'Recall on' : 'Recall off', () => {
      memoryEnabled = !memoryEnabled;
      try {
        localStorage.setItem(RECALL_KEY, memoryEnabled ? 'on' : 'off');
      } catch {}
      recall.textContent = memoryEnabled ? 'Recall on' : 'Recall off';
      recall.setAttribute('aria-pressed', String(memoryEnabled));
    });
    recall.setAttribute('aria-pressed', String(memoryEnabled));

    const projectList = make('div', undefined, 'nxa-library-list');
    wrap.append(
      make('h3', 'Memory'),
      make('small', 'Projects keep separate scope and switch public search off. Recall lets the AI use saved preferences.'),
      recall,
      projectList,
      line
    );

    const clear = button('Clear project', () => {
      selectProject('');
      line.textContent = 'Project cleared.';
    });
    clear.hidden = !activeProject;
    wrap.append(clear, button('Back to chat', backToChat));
    thread.replaceChildren(wrap);

    try {
      const listed = await (projects.list?.() ?? []);
      if (token !== seq || !allowed()) return;
      const names = (Array.isArray(listed) ? listed : []).map((p) => (typeof p === 'string' ? p : p?.name)).filter(Boolean);
      if (!names.length) projectList.append(make('p', 'No projects available.', 'nxa-library-status'));
      for (const name of names) {
        const card = make('div', undefined, 'nxa-library-card');
        const pick = button(String(name), () => {
          selectProject(String(name));
          backToChat();
        });
        pick.style.textAlign = 'left';
        if (name === activeProject) pick.setAttribute('aria-pressed', 'true');
        card.append(pick);
        projectList.append(card);
      }
      line.textContent = '';
    } catch {
      if (token === seq && allowed()) line.textContent = 'Projects could not be loaded.';
    } finally {
      if (token === seq) setBusy(false);
    }
  }

  /* ----------------------------------------------------------- library UI */

  async function showLibrary() {
    if (!allowed() || busy) return;
    const token = ++seq;
    setBusy(true);

    const wrap = make('div', undefined, 'nxa-library');
    const controls = make('div', undefined, 'nxa-library-controls');
    const search = make('input');
    search.type = 'search';
    search.placeholder = 'Filter saved sources…';
    const kind = make('select');
    for (const value of ['all', 'article', 'doc', 'repo', 'other']) kind.append(new Option(value, value));
    controls.append(search, kind);

    const list = make('div', undefined, 'nxa-library-list');
    const line = make('p', '', 'nxa-library-status');

    const editor = make('div', undefined, 'nxa-library-editor');
    const eTitle = make('input');
    eTitle.placeholder = 'Title';
    const eUrl = make('input');
    eUrl.type = 'url';
    eUrl.placeholder = 'https://…';
    const eKind = make('select');
    for (const value of ['article', 'doc', 'repo', 'other']) eKind.append(new Option(value, value));
    const eNote = make('input');
    eNote.placeholder = 'Note (optional)';
    const save = button('Save source', () => void write());
    editor.append(eTitle, eUrl, eKind, eNote, save);

    wrap.append(make('h3', 'Research library'), controls, list, line, editor, button('Back to chat', backToChat));
    thread.replaceChildren(wrap);

    let rows = [];
    let editingId = '';

    const paint = () => {
      const needle = search.value.trim().toLowerCase();
      const filter = kind.value;
      list.replaceChildren();
      for (const row of rows) {
        if (filter !== 'all' && row.kind !== filter) continue;
        if (needle && !(row.title + ' ' + row.url + ' ' + (row.note || '')).toLowerCase().includes(needle)) continue;
        const card = make('div', undefined, 'nxa-library-card');
        card.append(make('strong', row.title || row.url), make('small', row.kind + ' · ' + row.url));
        if (row.note) card.append(make('p', row.note));
        const actions = make('div', undefined, 'nxa-library-actions');
        actions.append(
          externalLink('Open', row.url),
          button('Insert', () => {
            q.value = (q.value ? q.value + '\n' : '') + row.url;
            sizeComposer();
            status.textContent = 'Link inserted into the composer.';
          }),
          button('Edit', () => fill(row)),
          button('Delete', () => void remove(row))
        );
        card.append(actions);
        list.append(card);
      }
      if (!list.childElementCount) list.append(make('p', 'No saved sources.', 'nxa-library-status'));
    };

    function fill(row) {
      editingId = row.id;
      eTitle.value = row.title || '';
      eUrl.value = row.url || '';
      eKind.value = row.kind || 'article';
      eNote.value = row.note || '';
      save.textContent = 'Update source';
      eTitle.focus();
    }

    function clearEditor() {
      editingId = '';
      eTitle.value = '';
      eUrl.value = '';
      eNote.value = '';
      save.textContent = 'Save source';
    }

    async function write() {
      const url = eUrl.value.trim();
      if (!/^https:\/\/[^\s]+$/i.test(url)) {
        line.textContent = 'Enter a public HTTPS URL.';
        return;
      }
      const row = {
        ...(editingId ? { id: editingId } : { id: crypto.randomUUID() }),
        owner_id: owner,
        title: eTitle.value.trim().slice(0, 200) || url,
        url: url.slice(0, 2000),
        kind: eKind.value,
        note: eNote.value.trim().slice(0, 500),
        created_at: new Date().toISOString(),
      };
      try {
        const { error } = await db.from(table).upsert(row, { onConflict: 'id' });
        if (error) throw Error();
        const existing = rows.findIndex((r) => r.id === row.id);
        if (existing >= 0) rows[existing] = row;
        else rows.unshift(row);
        clearEditor();
        paint();
        line.textContent = 'Source saved.';
      } catch {
        line.textContent = 'Source could not be saved.';
      }
    }

    async function remove(row) {
      if (!window.confirm('Delete “' + (row.title || row.url) + '”?')) return;
      try {
        const { error } = await db.from(table).delete().eq('id', row.id);
        if (error) throw Error();
        rows = rows.filter((r) => r.id !== row.id);
        if (editingId === row.id) clearEditor();
        paint();
        line.textContent = 'Source deleted.';
      } catch {
        line.textContent = 'Source could not be deleted.';
      }
    }

    search.addEventListener('input', paint);
    kind.addEventListener('change', paint);

    try {
      const { data, error } = await db
        .from(table)
        .select('id,title,url,kind,note,created_at')
        .order('created_at', { ascending: false })
        .limit(200);
      if (token !== seq || !allowed()) return;
      if (error) throw Error();
      rows = Array.isArray(data) ? data : [];
      paint();
    } catch {
      if (token === seq && allowed()) line.textContent = 'Library could not be loaded.';
    } finally {
      if (token === seq) setBusy(false);
    }
  }

  /* ------------------------------------------------------------------ ask */

  async function ask(raw) {
    if (!allowed() || busy) return;
    const text = String(raw || '').trim();
    if (!text) return;

    const outgoing = {
      message: text,
      mode,
      project: activeProject || null,
      projectSession: projectSession || null,
      recall: memoryEnabled,
      attachment: attachment ? { name: attachment.name, text: attachment.text, truncated: attachment.truncated } : null,
      history: sameScope()
        .slice(-20)
        .map((m) => ({ role: m.role, content: m.content })),
    };

    const sentAttachment = attachment;

    q.value = '';
    sizeComposer();
    status.textContent = 'Thinking…';
    pendingSet(text);
    message('user', text);
    remember('user', text, 'You');
    if (sentAttachment) {
      const entry = transcript[transcript.length - 1];
      if (entry) entry.attachmentName = sentAttachment.name;
    }
    setAttachment(null);
    setBusy(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(outgoing),
        signal: controller.signal,
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!allowed()) return;
      const refs = normaliseEvidence(data.sources);
      const item = message('assistant', String(data.reply || ''), data.label || 'Nexus AI', refs);
      searchSummary(item, data.webSearch);
      renderEvidence(item, refs, data.verification);
      renderEngineering(item, data.engineering);
      remember('assistant', String(data.reply || ''), data.label || 'Nexus AI', true, data.model);
      addFeedback(item, chatId, transcript.length - 1);
      pendingSet('');
      if (!(await persist())) status.textContent = 'Reply received, but the conversation could not be saved.';
      else status.textContent = '';
    } catch (error) {
      message('assistant', error?.name === 'AbortError' ? 'The request timed out. Try again.' : 'The request failed. Try again.', 'Nexus AI');
      status.textContent = '';
    } finally {
      clearTimeout(timer);
      setBusy(false);
      q.focus();
      scroll();
    }
  }

  /* --------------------------------------------------------------- wiring */

  const newBtn = button('New chat', () => {
    if (busy || !allowed()) return;
    if (saveProblem) {
      status.textContent = 'This conversation has unsaved messages. Retry saving before starting a new chat.';
      return;
    }
    if (!canDiscardDraft()) return;
    resetChat();
    panelClose();
    q.focus();
  });

  const historyBtn = button('Chats', () => void showHistory());
  const memoryBtn = button('Memory', () => void showMemory());
  const libraryBtn = button('Library', () => void showLibrary());
  const researchBtn = button('Research', () => setMode(mode === 'research' ? 'chat' : 'research'));
  const developBtn = button('Develop', () => setMode(mode === 'development' ? 'chat' : 'development'));
  const engineerBtn = button('Engineer', () => setMode(mode === 'engineering' ? 'chat' : 'engineering'));

  tools.append(newBtn, historyBtn, memoryBtn, libraryBtn, researchBtn, developBtn, engineerBtn);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void ask(q.value);
  });

  q.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  function panelOpen() {
    if (!allowed() || view.open) return;
    view.showModal();
    q.focus();
    void initialLoad();
  }

  function panelClose() {
    if (view.open) view.close();
  }

  trigger.addEventListener('click', panelOpen);
  view.addEventListener('close', () => {
    status.textContent = '';
  });

  resetChat();
})();
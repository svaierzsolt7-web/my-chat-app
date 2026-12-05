/* Nexus 15.5 development tools. No background AI requests or persistent prompts. */
(() => {
  'use strict';
  const modes = {
    ask: 'Ask Nexus AI', rewrite: 'Improve writing', translate: 'Translate',
    summarize: 'Summarize pasted text', moderate: 'Review against pasted rules'
  };
  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function button(text, fn) {
    const n = node('button', text); n.type = 'button'; n.addEventListener('click', fn); return n;
  }
  function capabilities() {
    return [
      ['Secure browser context', window.isSecureContext],
      ['Microphone and camera API', !!navigator.mediaDevices?.getUserMedia],
      ['Screen sharing API', !!navigator.mediaDevices?.getDisplayMedia],
      ['WebRTC peer connections', !!window.RTCPeerConnection],
      ['Service workers', 'serviceWorker' in navigator],
      ['Push API', 'PushManager' in window],
      ['Passkey browser API', !!window.PublicKeyCredential],
      ['Web Crypto API', !!window.crypto?.subtle],
      ['Clipboard writing API', !!navigator.clipboard?.writeText],
      ['Installed display mode', matchMedia('(display-mode: standalone)').matches]
    ].map(([name, available]) => name + ': ' + (available ? 'available' : 'not detected')).join('\n');
  }
  function openLab() {
    if (!user || !db) return;
    const uid = user.id, generation = epoch;
    const dialog = document.getElementById('dialog');
    const d = modal('Nexus Lab · development preview');
    const valid = () => user?.id === uid && epoch === generation && dialog.open && d.contains(panel);
    const panel = node('section', undefined, 'nx-lab-panel');
    panel.style.cssText = 'display:grid;gap:12px;min-width:0;max-width:100%';
    d.append(panel);
    panel.append(node('p', 'Private by default. Nothing from your chats, calls, files or servers is collected automatically.', 'muted'));
    const mode = node('select');
    mode.setAttribute('aria-label','Assistant task');
    for (const [key, title] of Object.entries(modes)) {
      const o = node('option',title); o.value = key; mode.append(o);
    }
    const prompt = node('textarea');
    prompt.rows = 5; prompt.maxLength = 6000; prompt.placeholder = 'Type a question or paste text you have permission to share.';
    prompt.setAttribute('aria-label','Text to process');
    prompt.style.cssText = 'width:100%;box-sizing:border-box;resize:vertical';
    const context = node('input');
    context.maxLength = 400; context.hidden = true; context.setAttribute('aria-label','Translation language or moderation rules');
    mode.addEventListener('change', () => {
      context.hidden = !['translate','moderate'].includes(mode.value);
      context.placeholder = mode.value === 'translate' ? 'Target language, e.g. Hungarian' : 'Paste the relevant server rules';
      context.value = ''; consent.checked = false;
    });
    const consent = node('input'); consent.type = 'checkbox';
    const consentLabel = node('label'); consentLabel.append(consent, document.createTextNode(' Send only the text and task entered here to the configured AI provider. I have permission to share it.'));
    const status = node('p','Remote AI is an owner-only test and requires server configuration.','muted');
    status.setAttribute('role','status');
    const output = node('pre'); output.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto;margin:0';
    output.setAttribute('aria-live','polite');
    let request = 0, inFlight = false;
    const invalidate = () => {request++; consent.checked=false; output.textContent=''; status.textContent=inFlight?'Previous request still running; result will be discarded.':'Ready. Confirm permission before sending.'; send.disabled=inFlight;};
    prompt.addEventListener('input',invalidate);context.addEventListener('input',invalidate);mode.addEventListener('change',invalidate);
    const clear = () => { request++; prompt.value=''; context.value=''; consent.checked=false; output.textContent=''; status.textContent='Cleared on this device.'; send.disabled=inFlight; };
    const send = button('Ask Nexus AI', async () => {
      if (!valid()||inFlight) return;
      if (uid !== PLATFORM_OWNER) { status.textContent='Remote AI is restricted to the platform owner during development.'; return; }
      const text = prompt.value.trim(), extra = context.hidden ? '' : context.value.trim();
      if (!text || !consent.checked || (!context.hidden && !extra)) {
        status.textContent='Enter the required text and confirm permission before sending.'; return;
      }
      const seq = ++request; inFlight=true;
      send.disabled = true; consent.checked = false; output.textContent=''; status.textContent='Processing your selected text…';
      try {
        const {data,error} = await db.functions.invoke('nexus-ai',{body:{mode:mode.value,text,context:extra}});
        if (!valid() || request !== seq) return;
        if (error || typeof data?.text !== 'string') throw Error('Unavailable');
        output.textContent = data.text; status.textContent='AI suggestion — review before using. No action has been taken.';
      } catch {
        if (valid() && request === seq) status.textContent='AI unavailable. Check deployment, provider configuration and access; no automatic retry.';
      } finally { inFlight=false; if (valid()) send.disabled=false; }
    });
    const copy = button('Copy result', async () => {
      if (!valid() || !output.textContent) return;
      try { await navigator.clipboard.writeText(output.textContent); if(valid()) status.textContent='Copied.'; }
      catch { if(valid()) status.textContent='Clipboard unavailable; select the result manually.'; }
    });
    const diagnostics = button('Check device compatibility (local)', () => {
      if(!valid())return;
      request++; send.disabled=inFlight; output.textContent=capabilities();
      status.textContent='Local checks only: API availability does not prove media or security features work.';
    });
    const localTools = node('div');
    localTools.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    localTools.append(button('Count words & characters (local)', () => {
      if (!valid()) return;
      request++; send.disabled=inFlight; consent.checked=false;
      const t=prompt.value;
      const words=t.trim()?t.trim().split(/\s+/u).length:0;
      output.textContent='Words: '+words+'\nCharacters (message-limit units): '+t.length+'\nLines: '+(t?t.split(/\r?\n/).length:0);
      status.textContent='Calculated on this device; nothing was sent.';
    }),button('Clean whitespace (local)', () => {
      if (!valid()) return;
      request++; send.disabled=inFlight; consent.checked=false;
      output.textContent=prompt.value.replace(/\r\n/g,'\n').split('\n').map(line=>line.trimEnd()).join('\n').trim();
      status.textContent='Trailing whitespace removed locally. Your input was not modified.';
    }),diagnostics);
    panel.append(mode, context, prompt, consentLabel, send, status, output, copy, button('Clear',clear), node('hr'),node('strong','On-device tools'),localTools);
    // A closed/replaced dialog or changed account cannot receive late results.
    dialog.addEventListener('close', () => { request++; prompt.value=''; context.value=''; output.textContent=''; consent.checked=false; }, {once:true});
  }
  function install() {
    const rail = document.querySelector('.nx-rail-community');
    if (!rail || document.getElementById('nxLabEntry')) return;
    const entry = button('✦ Nexus Lab', openLab);
    entry.id = 'nxLabEntry'; entry.title='Nexus AI and device checks'; rail.append(entry);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
})();

'use strict';
// A standalone visit has no data. The signed-in app supplies a single snapshot.
if (window.parent !== window) {
  document.getElementById('back').hidden = true;
  const show = event => {
    if (event.source !== window.parent || event.origin !== location.origin ||
        event.data?.type !== 'nx-reply-stats') return;
    window.removeEventListener('message', show);
    const notice = document.getElementById('notice');
    const stats = event.data.value;
    if (!stats) {
      notice.textContent = 'No routing details yet. Send a message in this tab, then reopen Debug.';
      return;
    }
    const tag = document.getElementById('tag');
    tag.textContent = stats.tier;
    tag.hidden = false;
    notice.hidden = true;
    document.getElementById('privacy').hidden = false;
    const list = document.getElementById('facts');
    const row = (name, value) => {
      const line = document.createElement('div');
      const label = document.createElement('dt');
      const data = document.createElement('dd');
      label.textContent = name;
      data.textContent = value;
      line.append(label, data);
      list.append(line);
    };
    row('Serving model', stats.model || (stats.worker ? 'Provider did not report a model' : 'No AI model called'));
    row('Requested route', stats.worker || 'Nexus tools');
    row('Reserved attempts', stats.attempts);
    if(stats.outcomes?.length)row('Attempt results', stats.outcomes.join(' → '));
    row('Retries', stats.retries);
    row('Route changes', stats.fallbacks);
    row('Examples used', stats.examplesUsed);
    row('Example bank', {ready:'Ready',saved:'Updated',unavailable:'Unavailable',off:'Inactive'}[stats.exampleStatus]);
    row('Gateway time', stats.elapsedMs < 1000 ? stats.elapsedMs + ' ms' : (stats.elapsedMs/1000).toFixed(2) + ' s');
  };
  window.addEventListener('message', show);
}

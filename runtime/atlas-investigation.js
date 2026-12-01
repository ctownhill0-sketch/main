/** Atlas investigation file runtime (20 Nov 2026). Local, reversible, nothing transmitted or stored.
 * Case switch (aria-pressed + arrow keys), acknowledgement-gated review actions, a polite status
 * announcement for every state change, CSV download of the case summary, and reset. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const springVar = (name, fallback) => {const cs = getComputedStyle(document.documentElement), v = cs.getPropertyValue('--spring-' + name).trim(), d = parseFloat(cs.getPropertyValue('--spring-' + name + '-duration')); return v && CSS.supports('animation-timing-function', v) && d ? {easing: v, duration: d} : fallback;};
for (const root of document.querySelectorAll('[data-atlas-investigation]')) {
  if (root.dataset.aiReady) continue; root.dataset.aiReady = 'true';
  const data = JSON.parse(root.querySelector('[data-ai-data]').textContent);
  const STATE = springVar('framer-default', {easing: 'cubic-bezier(.22,1,.36,1)', duration: 360});
  const switches = [...root.querySelectorAll('[data-ai-select]')];
  const states = {};
  // One live region for the whole investigation (outside the switchable cases), so an announcement is
  // never left inside a subtree that the case switch hides.
  const status = root.querySelector('[data-ai-status]');
  const announce = (id, text) => {status.textContent = text;};
  function setState(id, state, message) {
    states[id] = state; caseRoot(id).querySelector('[data-ai-state]').textContent = state;
    if (message) announce(id, message);
  }
  // Only the active case is attached to the document; the other is kept in memory with its listeners.
  // The Chromium phone-emulation renderer crash remains unresolved. A controlled 25 Nov stable-DOM
  // experiment also reproduced it; neither subtree replacement nor assertion polling is a proven cause.
  // See docs/ATLAS_MOBILE_CRASH_INVESTIGATION.md for current evidence and physical-device limits.
  const stage = root.querySelector('[data-ai-stage]');
  const caseNodes = Object.fromEntries([...stage.querySelectorAll(':scope > [data-ai-case]')].map(n => [n.dataset.aiCase, n]));
  const caseRoot = id => caseNodes[id];
  function show(id) {
    switches.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.aiSelect === id)));
    caseNodes[id].hidden = false; stage.replaceChildren(caseNodes[id]);
    const shown = caseRoot(id);
    // Opacity-only on the chapter list: the summary panel stays still while the case content changes.
    if (!reduced.matches && !document.hidden) shown.querySelector('.ai-chapters')?.animate([{opacity: .4}, {opacity: 1}], STATE);
  }
  stage.replaceChildren(caseNodes[switches.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.aiSelect || 'bramvox']);
  switches.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.aiSelect));
    b.addEventListener('keydown', ev => {if (!['ArrowRight', 'ArrowLeft'].includes(ev.key)) return; ev.preventDefault(); const next = switches[(i + (ev.key === 'ArrowRight' ? 1 : -1) + switches.length) % switches.length]; next.focus(); show(next.dataset.aiSelect);});
  });
  for (const c of Object.values(caseNodes)) {
    const id = c.dataset.aiCase, ack = c.querySelector('[data-ai-ack]'), actions = [...c.querySelectorAll('[data-ai-action]')];
    ack.addEventListener('change', () => {
      actions.forEach(a => a.disabled = !ack.checked);
      setState(id, ack.checked ? 'Basis read' : 'Not started', ack.checked ? 'Basis and limits acknowledged. Review actions are available.' : 'Acknowledgement removed. Review actions are disabled.');
    });
    actions.forEach(a => a.addEventListener('click', () => {
      if (a.dataset.aiAction === 'ready') setState(id, 'Ready for human review', `${data[id].name}: marked ready for human review. This is local only and is not sent.`);
      else setState(id, 'On hold: records needed', `${data[id].name}: held until the missing records are supplied. This is local only and is not sent.`);
    }));
    c.querySelector('[data-ai-export]').addEventListener('click', () => {
      const state = states[id] || 'Not started';
      const csv = data[id].csv.replace(/Local review state,[^,\n]*,/, `Local review state,${state},`);
      const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv'}));
      const a = Object.assign(document.createElement('a'), {href: url, download: `atlas-${id}-investigation-summary.csv`});
      a.setAttribute('download', a.download); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      announce(id, `Summary downloaded as atlas-${id}-investigation-summary.csv.`);
    });
    c.querySelector('[data-ai-reset]').addEventListener('click', () => {
      ack.checked = false; actions.forEach(a => a.disabled = true);
      setState(id, 'Not started', `${data[id].name}: investigation reset.`);
    });
  }
}

/** DOM adaptation of Plainrate StudioKit E/le. Atlas still calculates results. */
const bound = new WeakSet();

export function normalizeScenarioDecline(raw, previous = 0) {
  const text = String(raw).trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*%?$/.test(text)) return {accepted:false,value:previous,message:'Enter a number from 0 to 100. The scenario has not changed.'};
  const value = Number(text.replace(/%$/, '').trim());
  if (!Number.isFinite(value)) return {accepted:false,value:previous,message:'Enter a finite number from 0 to 100. The scenario has not changed.'};
  const clamped = Math.min(100, Math.max(0, value));
  const stepped = Math.round(clamped / 5) * 5;
  return {accepted:true,value:stepped,message:stepped!==value?`Using ${stepped}%. This control uses 5-point steps between 0 and 100.`:''};
}

export function bindOwnedScenarioControl(root) {
  if (bound.has(root)) return;
  const range = root.querySelector('[data-ax-decline]');
  const exact = root.querySelector('[data-owned-decline-exact]');
  const status = root.querySelector('[data-owned-decline-status]');
  const label = root.querySelector('[data-ax-decline-label]');
  if (!range || !exact || !status || !label) return;
  bound.add(root);
  let editing = false;
  let canceled = false;
  const showStatus = (message, invalid = false) => {
    status.textContent = message;
    status.hidden = !message;
    exact.setAttribute('aria-invalid', String(invalid));
  };
  const sync = () => {
    const value = Number(range.value);
    root.style.setProperty('--osc-range-fill', `${value}%`);
    range.setAttribute('aria-valuetext', `${value}% collateral-value decline`);
    label.textContent = `${value}%`;
    if (!editing) exact.value = String(value);
  };
  const commit = () => {
    editing = false;
    if (canceled) { canceled = false; showStatus(''); sync(); return; }
    const result = normalizeScenarioDecline(exact.value, Number(range.value));
    if (!result.accepted) { showStatus(result.message, true); return; }
    range.value = String(result.value);
    sync();
    // Existing Atlas input listener remains the sole scenario calculation path.
    range.dispatchEvent(new Event('input', {bubbles:true}));
    showStatus(result.message);
  };
  exact.addEventListener('focus', () => {
    editing = true;
    canceled = false;
    exact.value = range.value;
    requestAnimationFrame(() => { if (document.activeElement === exact) exact.select(); });
  });
  exact.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); exact.blur(); }
    else if (event.key === 'Escape') { event.preventDefault(); canceled = true; exact.blur(); }
  });
  exact.addEventListener('blur', commit);
  range.addEventListener('input', () => { editing = false; showStatus(''); sync(); });
  range.addEventListener('change', sync);
  // Atlas's existing reset changes range.value directly. Refresh the exact-value
  // companion after that handler rather than replacing or intercepting it.
  root.closest('[data-atlas-workshop]')?.addEventListener('click', event => {
    if (event.target.closest('[data-ax-scenario-reset],[data-ax-reset]')) {
      editing = false;
      showStatus('');
      queueMicrotask(sync);
    }
  });
  sync();
  root.dataset.ownedScenarioReady = 'true';
}

if (typeof document !== 'undefined') {
  const bindAll = () => document.querySelectorAll('[data-owned-scenario-control]').forEach(bindOwnedScenarioControl);
  bindAll();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindAll, {once:true});
}

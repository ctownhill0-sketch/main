// Home proof sections (1 Dec 2026). Progressive enhancement only: every section is complete,
// readable and static without this script. Home mounts its sections late, so roots are found
// with a MutationObserver (same pattern as runtime/lateral-vectura.js) and disposed on removal.
(() => {
  const motionOK = () => matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const inits = [];
  let seen = new WeakSet();
  const disposers = new Map();

  // 1. Counted-once flow: one pass on first view, only when motion is allowed. If the section is
  // already on screen (or IntersectionObserver is missing) it simply stays static.
  inits.push(['[data-hp-flow]', root => {
    if (!motionOK() || !('IntersectionObserver' in window)) return () => {};
    const r = root.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return () => {};
    root.classList.add('hp-flow--animate');
    const io = new IntersectionObserver(entries => {
      if (!entries.some(x => x.isIntersecting)) return;
      root.classList.add('hp-flow--in'); io.disconnect();
    }, {threshold: .35});
    io.observe(root);
    return () => { io.disconnect(); root.classList.remove('hp-flow--animate', 'hp-flow--in'); };
  }]);

  // 2. Activity ledger: without JS every row is shown and the filter group stays hidden.
  inits.push(['[data-hp-ledger]', root => {
    const group = root.querySelector('[data-hp-ledger-filters]'), status = root.querySelector('[data-hp-ledger-status]');
    const buttons = [...root.querySelectorAll('[data-hp-filter]')], rows = [...root.querySelectorAll('tbody tr')];
    const select = key => {
      let shown = 0;
      for (const r of rows) { r.hidden = key !== 'all' && r.dataset.hpCat !== key; if (!r.hidden) shown++; }
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hpFilter === key)));
      status.textContent = key === 'all' ? `Showing all ${rows.length} events` : `Showing ${shown} of ${rows.length} events`;
    };
    const click = ev => { const b = ev.target.closest('[data-hp-filter]'); if (b) select(b.dataset.hpFilter); };
    group.addEventListener('click', click); group.hidden = false; select('all');
    return () => { group.removeEventListener('click', click); group.hidden = true; rows.forEach(r => { r.hidden = false; }); };
  }]);

  // 6. Sector tabs: ARIA tabs with automatic activation (Arrow keys, Home, End). Without JS the tablist
  // stays hidden and every sector panel is shown, each with its own heading.
  inits.push(['[data-hp-tabs]', root => {
    const list = root.querySelector('[data-hp-tablist]'), tabs = [...list.querySelectorAll('[role=tab]')];
    const panels = tabs.map(t => root.querySelector('#' + t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panels[j].hidden = !on; });
      if (focus) tabs[i].focus();
    };
    const click = ev => { const t = ev.target.closest('[role=tab]'); if (t) select(tabs.indexOf(t), false); };
    const key = ev => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const next = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1}[ev.key];
      if (next === undefined) return; ev.preventDefault(); select((next + tabs.length) % tabs.length, true);
    };
    panels.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); p.tabIndex = 0; });
    list.addEventListener('click', click); list.addEventListener('keydown', key); list.hidden = false; root.classList.add('hp-sectors--tabs'); select(0, false);
    return () => { list.removeEventListener('click', click); list.removeEventListener('keydown', key); list.hidden = true; root.classList.remove('hp-sectors--tabs'); panels.forEach(p => { p.hidden = false; p.removeAttribute('role'); p.removeAttribute('tabindex'); }); };
  }]);

  function scan() {
    for (const [selector, init] of inits) document.querySelectorAll(selector).forEach(root => {
      if (seen.has(root)) return; seen.add(root); disposers.set(root, init(root));
    });
    for (const [root, dispose] of disposers) if (!root.isConnected) { dispose(); disposers.delete(root); }
  }
  const observer = new MutationObserver(scan);
  scan(); observer.observe(document.documentElement, {childList: true, subtree: true});
  addEventListener('pagehide', () => { observer.disconnect(); for (const d of disposers.values()) d(); disposers.clear(); });
  addEventListener('pageshow', ev => { if (!ev.persisted) return; seen = new WeakSet(); scan(); observer.observe(document.documentElement, {childList: true, subtree: true}); });
})();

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

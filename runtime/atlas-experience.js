import { WORKSHOP_NODES, WORKSHOP_EDGES, WORKSHOP_EVIDENCE, WORKSHOP_CLAIMS, WORKSHOP_STEPS, DEFAULT_SCENARIO, calculateWorkshopScenario, workshopNeighbors, workshopPath } from '/content/workshop-model.mjs';
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const findNode = (id) => WORKSHOP_NODES.find((node) => node.id === id);
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const number = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);
const bindings = new WeakSet();
function bindCompactHero(root) {
  // Abstract relationship roles only. The numerical workshop and canonical cases
  // retain their own data and controllers; this lens does not calculate exposure.
  const contexts = {
    institution: { title: 'Workshop institution', relationship: 'Structure context', description: 'Begin with an institutional role, then follow its connected context. The structure is conceptual.', basis: 'No ownership or authority record is supplied.' },
    fund: { title: 'Workshop fund', relationship: 'Connected context', description: 'A fund relationship provides context for a record. It does not establish a fund total or concentration.', basis: 'No fund denominator or source agreement is supplied.' },
    loan: { title: 'Workshop loan', relationship: 'Record reference', description: 'A loan record points toward an obligation. A second reference does not create another economic item.', basis: 'No executed credit agreement is supplied.' },
    obligation: { title: 'Single obligation', relationship: 'Referenced once', description: 'One obligation can appear through several relationship records. Context comes before a total.', basis: 'Underlying agreements are not supplied.' },
    collateral: { title: 'Workshop collateral', relationship: 'Support context', description: 'Support belongs beside the obligation it may relate to. A relationship alone establishes no recovery value.', basis: 'No valuation, lien or enforceability evidence is supplied.' },
    evidence: { title: 'Workshop model note', relationship: 'Basis & limitations', description: 'A source view should distinguish an authored illustration from documents that support a financial conclusion.', basis: 'This lens supplies no authentic source documents.' }
  };
  const q = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanup = new AbortController();
  let animations = [];
  let visible = false;
  let entered = false;
  let selected = 'obligation';
  const stopMotion = () => { animations.forEach((animation) => animation.cancel()); animations = []; };
  const canAnimate = () => !reduced.matches && visible && !document.hidden && root.isConnected;
  function animateContext() {
    stopMotion();
    if (!canAnimate()) return;
    animations.push(q('.ax-hero-context').animate([{ opacity: .65, transform: 'translateX(5px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }));
  }
  function reveal() {
    stopMotion();
    if (!canAnimate()) return;
    // Reconstruct Verity's staggered detail arrival with native finite animations.
    // The default CSS is fully visible, including when JS or motion is unavailable.
    const records = all('.ax-hero-record');
    records.forEach((record, index) => animations.push(record.animate([{ opacity: .45, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 450, delay: Math.min(index * 35, 175), easing: 'cubic-bezier(.22,1,.36,1)' })));
    animations.push(q('.ax-hero-context').animate([{ opacity: .65, transform: 'translateX(8px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: 450, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)' }));
  }
  function select(id, announce = true) {
    const context = contexts[id];
    if (!context) return;
    selected = id;
    const edges = all('[data-ax-edge]');
    const connected = new Set([id]);
    edges.forEach((edge) => {
      const active = edge.dataset.axEdgeFrom === id || edge.dataset.axEdgeTo === id;
      edge.classList.toggle('is-active', active);
      if (active) { connected.add(edge.dataset.axEdgeFrom); connected.add(edge.dataset.axEdgeTo); }
    });
    all('[data-ax-select]').forEach((button) => {
      const active = button.dataset.axSelect === id;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('is-selected', active);
      button.classList.toggle('is-connected', !active && connected.has(button.dataset.axSelect));
    });
    q('[data-ax-inspector-title]').textContent = context.title;
    q('[data-ax-hero-description]').textContent = context.description;
    q('[data-ax-hero-relationship]').textContent = context.relationship;
    q('[data-ax-hero-evidence-detail]').textContent = context.basis;
    root.dataset.axHeroSelection = id;
    if (announce) { animateContext(); q('[data-ax-announcement]').textContent = `${context.title} selected. ${context.relationship}. ${context.basis} This is an abstract, local illustration.`; }
  }
  root.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-ax-select]');
    if (choice && root.contains(choice)) { select(choice.dataset.axSelect); return; }
    const basis = event.target.closest('[data-ax-hero-basis]');
    if (basis) {
      const open = basis.getAttribute('aria-expanded') !== 'true';
      basis.setAttribute('aria-expanded', String(open));
      q('[data-ax-hero-basis-detail]').hidden = !open;
      root.dataset.axHeroBasis = String(open);
      q('[data-ax-announcement]').textContent = open ? 'Basis: this abstract relationship lens contains no authentic financial records. Bramvox and Splendrel remain separate illustrations.' : 'Basis detail closed.';
      animateContext();
    }
    if (event.target.closest('[data-ax-hero-replay]')) { reveal(); q('[data-ax-announcement]').textContent = reduced.matches ? 'The relationship view is already shown. Reduced motion is enabled.' : 'Relationship reveal replayed. Selection and evidence state are unchanged.'; }
  });
  root.addEventListener('keydown', (event) => {
    const choice = event.target.closest('[data-ax-select]');
    if (!choice || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const choices = all(choice.closest('.ax-hero-mobile-nodes') ? '.ax-hero-mobile-nodes [data-ax-select]' : '.ax-hero-map [data-ax-select]');
    const current = choices.indexOf(choice);
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length;
    choices[index]?.focus();
    select(choices[index]?.dataset.axSelect || selected);
  });
  const visibility = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (!root.isConnected) { stopMotion(); visibility.disconnect(); cleanup.abort(); return; }
    if (!visible) stopMotion();
    else if (!entered) { entered = true; reveal(); }
  }, { threshold: .15 });
  visibility.observe(root);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMotion(); }, { signal: cleanup.signal });
  reduced.addEventListener('change', () => { if (reduced.matches) stopMotion(); }, { signal: cleanup.signal });
  select('obligation', false);
  root.dataset.axReady = 'true';
}
function bindWorkshop(root) {
  if (bindings.has(root)) return;
  bindings.add(root);
  const compact = root.dataset.axCompact === 'true';
  if (compact) { bindCompactHero(root); return; }
  let selected = 'obligation';
  let filter = 'all';
  let traced = false;
  let view = 'graph';
  let tour = 'relationships';
  let reviewStage = 0;
  let reviewStarted = false;
  let reviewComplete = false;
  let activity = [];
  const q = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const announce = (message) => { const region = q('[data-ax-announcement]'); if (region) region.textContent = message; };
  function renderEvidence(id) {
    const record = WORKSHOP_EVIDENCE.find((item) => item.id === id);
    const slot = q('[data-ax-evidence-record]');
    if (!record || !slot) return;
    slot.innerHTML = `<div><span class="ax-local-indicator ax-evidence-${record.kind}">${escapeHTML(record.state)}</span><h3>${escapeHTML(record.title)}</h3></div><p>${escapeHTML(record.text)}</p><p class="ax-record-limitation">${escapeHTML(record.limitation)}</p>`;
    all('[data-ax-evidence]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axEvidence === id)));
  }
  function updateSelection(id, shouldAnnounce = true) {
    const node = findNode(id);
    if (!node) return;
    selected = id;
    const neighborhood = workshopNeighbors(selected, filter);
    const path = traced ? workshopPath('institution', selected, filter) : null;
    const activeEdges = new Set(path ? path.edges : neighborhood.map((edge) => edge.id));
    const activeNodes = new Set(path ? path.nodes : [selected, ...neighborhood.flatMap((edge) => [edge.from, edge.to])]);
    all('[data-ax-node]').forEach((element) => {
      const isSelected = element.dataset.axNode === selected;
      element.classList.toggle('is-selected', isSelected);
      element.classList.toggle('is-connected', !isSelected && activeNodes.has(element.dataset.axNode));
      element.classList.toggle('is-muted', !activeNodes.has(element.dataset.axNode));
      element.setAttribute('aria-pressed', String(isSelected));
    });
    all('[data-ax-edge]').forEach((element) => {
      const edgeId = element.dataset.axEdge;
      const heroCompressed = edgeId === 'hero-fund-loan' && ['fund', 'loan', 'facility'].includes(selected);
      element.classList.toggle('is-active', activeEdges.has(edgeId) || heroCompressed);
      element.classList.toggle('is-filtered', filter !== 'all' && element.dataset.axEdgeType !== filter);
    });
    all('[data-ax-select]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axSelect === selected)));
    const inspector = q('[data-ax-inspector]');
    const evidence = node.evidence.map((evidenceId) => WORKSHOP_EVIDENCE.find((record) => record.id === evidenceId));
    if (compact) {
      inspector.innerHTML = `<div class="ax-inspector-head"><span>${escapeHTML(node.role)}</span><span class="ax-local-indicator">Synthetic</span></div><h3 data-ax-inspector-title>${escapeHTML(node.label)}</h3>${['collateral', 'guarantee', 'obligation', 'loan'].includes(selected) ? `<div class="ax-inspector-amount">${selected === 'collateral' ? '80' : selected === 'guarantee' ? '20' : '100'} <span>${selected === 'collateral' ? 'assumed collateral units' : selected === 'guarantee' ? 'assumed support cap' : 'abstract obligation units'}</span></div>` : ''}<p>${escapeHTML(node.detail)}</p><p class="ax-hero-detail">${selected === 'obligation' ? 'Multiple paths. One counted obligation.' : 'Every record in this interface is synthetic.'}</p><a href="/atlas#atlas-workshop">Explore the workshop ${arrow}</a>`;
    } else {
      inspector.innerHTML = `<div class="ax-inspector-head"><span>${escapeHTML(node.role)}</span><span class="ax-local-indicator">Synthetic</span></div><h3 data-ax-inspector-title>${escapeHTML(node.label)}</h3>${selected === 'obligation' ? '<div class="ax-inspector-amount">100 <span>abstract units</span></div>' : ''}<p>${escapeHTML(node.detail)}</p><div class="ax-inspector-section"><h4>Connected records <span>${neighborhood.length}</span></h4>${neighborhood.length ? neighborhood.map((edge) => { const other = findNode(edge.from === selected ? edge.to : edge.from); return `<button type="button" data-ax-select="${other.id}"><span>${escapeHTML(other.label)}<small>${escapeHTML(edge.label)}</small></span>${arrow}</button>`; }).join('') : '<p class="ax-empty">No direct relationships in this filter. Choose All relationships to restore context.</p>'}</div><div class="ax-inspector-section"><h4>Basis &amp; limitations</h4>${evidence.map((record) => `<button type="button" data-ax-evidence="${record.id}"><span>${escapeHTML(record.title)}<small>${escapeHTML(record.state)}</small></span>${arrow}</button>`).join('')}</div>`;
      const summary = q('[data-ax-path-summary]');
      if (summary) summary.textContent = traced ? path ? `${path.nodes.map((pathId) => findNode(pathId).short).join(' → ')}. A relationship route, not an exposure sum.` : `No route from institution using ${filter} relationships. Change the filter to explore another route.` : `Selected: ${node.label}. ${neighborhood.length} direct relationships${filter === 'all' ? '' : ` in ${filter}`}.`;
      q('[data-ax-trace]')?.setAttribute('aria-pressed', String(traced));
    }
    if (shouldAnnounce) announce(`${node.label} selected. ${neighborhood.length} direct relationships. All records are synthetic.`);
  }
  function selectClaim(id) {
    const claim = WORKSHOP_CLAIMS.find((item) => item.id === id);
    if (!claim) return;
    all('[data-ax-claim]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axClaim === id)));
    q('[data-ax-claim-basis]').innerHTML = `<h3>${escapeHTML(claim.title)}</h3><p>${escapeHTML(claim.basis)}</p><div class="ax-evidence-links">${claim.evidence.map((evidenceId) => { const record = WORKSHOP_EVIDENCE.find((item) => item.id === evidenceId); return `<button type="button" data-ax-evidence="${record.id}">${escapeHTML(record.title)} ${arrow}</button>`; }).join('')}</div>`;
    renderEvidence(claim.evidence[0]);
    if (id === 'single') updateSelection('obligation', false);
    if (id === 'support') updateSelection('guarantee', false);
    if (id === 'gap') updateSelection('review', false);
    announce(`${claim.title}. Basis and source note displayed.`);
  }
  function updateScenario() {
    if (compact) return;
    const input = { defaulted: q('[data-ax-default]').checked, collateralDecline: q('[data-ax-decline]').value, guaranteeAvailable: q('[data-ax-guarantee]').checked };
    const result = calculateWorkshopScenario(input);
    q('[data-ax-decline-label]').textContent = `${result.collateralDecline}%`;
    q('[data-ax-uncovered]').textContent = number(result.uncovered);
    q('[data-ax-payment]').textContent = number(result.borrowerPayment);
    q('[data-ax-collateral]').textContent = number(result.collateralRecovery);
    q('[data-ax-support]').textContent = number(result.guaranteeRecovery);
    q('[data-ax-loss]').textContent = number(result.uncovered);
    for (const [key, value] of Object.entries({ borrower: result.borrowerPayment, collateral: result.collateralRecovery, guarantee: result.guaranteeRecovery, uncovered: result.uncovered })) q(`[data-ax-bar="${key}"]`).style.width = `${value}%`;
    q('[data-ax-recovery-bar]').setAttribute('aria-label', `Of 100 abstract units: ${number(result.borrowerPayment)} borrower payment, ${number(result.collateralRecovery)} collateral recovery, ${number(result.guaranteeRecovery)} guarantee recovery, ${number(result.uncovered)} uncovered.`);
    q('[data-ax-formula]').textContent = result.defaulted ? `100 − min(100, 80 × (1 − ${result.collateralDecline}%)) − ${result.guaranteeAvailable ? `min(20, 100 − ${number(result.collateralRecovery)})` : '0'} = ${number(result.uncovered)} units` : '100 − 100 borrower payment − 0 collateral − 0 guarantee = 0 units';
    q('[data-ax-scenario-message]').textContent = result.defaulted ? `${number(result.collateralRecovery)} collateral + ${number(result.guaranteeRecovery)} guarantee = ${number(result.totalRecovery)} recovered; ${number(result.uncovered)} units remain uncovered under these assumptions.` : 'With no default assumed, the borrower pays 100 units. Collateral and guarantee are not drawn in this model.';
    q('[data-ax-scenario-result]')?.setAttribute('data-has-gap', String(result.uncovered > 0));
  }
  function addActivity(message) {
    activity.push(message);
    if (activity.length > 20) activity.shift();
    q('[data-ax-activity]').innerHTML = activity.map((entry, index) => `<li><span>${index + 1}</span>${escapeHTML(entry)}</li>`).join('');
    q('[data-ax-activity-count]').textContent = String(activity.length);
  }
  function updateReview() {
    const descriptions = ['Inspect the relationship map and the single-obligation claim. The actual agreements remain absent.', 'Record questions about the assumed collateral and guarantee. Do not convert an assumption into a verified finding.', 'Review the authored notes and unresolved gaps. Completing this local step records a demonstration state only.'];
    q('[data-ax-review-state]').textContent = reviewComplete ? 'Local review complete' : reviewStarted ? ['Inspecting', 'Questions recorded', 'Ready for review'][reviewStage] : 'Not started';
    q('[data-ax-review-description]').textContent = reviewComplete ? 'Local demonstration reviewed. Underlying agreements and valuations remain missing; no claim is independently verified.' : descriptions[reviewStage];
    all('[data-ax-review-stage]').forEach((element) => { const current = Number(element.dataset.axReviewStage) === reviewStage; element.classList.toggle('is-current', current); element.classList.toggle('is-done', Number(element.dataset.axReviewStage) < reviewStage || reviewComplete); if (current) element.setAttribute('aria-current', 'step'); else element.removeAttribute('aria-current'); });
    const next = q('[data-ax-review-action="advance"]'); next.textContent = reviewComplete ? 'Review complete' : !reviewStarted ? 'Begin local review' : reviewStage === 2 ? 'Complete local review' : 'Next review stage'; next.disabled = reviewComplete;
    q('[data-ax-review-action="back"]').disabled = !reviewStarted || reviewStage === 0;
  }
  function setTour(id, focus = false) {
    const step = WORKSHOP_STEPS.find((item) => item.id === id);
    if (!step) return;
    tour = id;
    all('[data-ax-tour]').forEach((button) => { const chosen = button.dataset.axTour === id; button.setAttribute('aria-selected', String(chosen)); button.tabIndex = chosen ? 0 : -1; if (chosen && focus) button.focus(); });
    const panel = q('.ax-tour-panel'); panel.setAttribute('aria-labelledby', `ax-tour-tab-${id}`);
    panel.querySelector('.sw-source-frame-title').textContent = step.title;
    panel.querySelector('.sw-source-frame-description').textContent = step.body;
    q('[data-ax-tour-action]').innerHTML = `${escapeHTML(step.action)} ${arrow}`;
    // Verity FlowTour direct manual variants are immediate (duration:0).
    // This authored native state adapter deliberately has no autoplay/timer.
    root.dataset.axTourState = id;
    announce(`${step.title}. Guided investigation step selected.`);
  }
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-ax-node],[data-ax-select],[data-ax-reset],[data-ax-trace],[data-ax-view],[data-ax-claim],[data-ax-evidence],[data-ax-scenario-reset],[data-ax-review-action],[data-ax-tour],[data-ax-tour-action]');
    if (!target || !root.contains(target)) return;
    if (target.matches('[data-ax-node],[data-ax-select]')) { traced = false; updateSelection(target.dataset.axNode || target.dataset.axSelect); }
    else if (target.matches('[data-ax-trace]')) { traced = !traced; updateSelection(selected); }
    else if (target.matches('[data-ax-view]')) { view = target.dataset.axView; q('[data-ax-graph-view]').hidden = view !== 'graph'; q('[data-ax-list-view]').hidden = view !== 'list'; all('[data-ax-view]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axView === view))); announce(`${view === 'list' ? 'Record list' : 'Graph'} view selected.`); }
    else if (target.matches('[data-ax-claim]')) selectClaim(target.dataset.axClaim);
    else if (target.matches('[data-ax-evidence]')) { renderEvidence(target.dataset.axEvidence); if (target.closest('[data-ax-inspector]')) { const record = WORKSHOP_EVIDENCE.find((item) => item.id === target.dataset.axEvidence); let preview = q('[data-ax-inline-evidence]'); if (!preview) { preview = document.createElement('section'); preview.className = 'ax-inspector-section ax-inline-evidence'; preview.dataset.axInlineEvidence = ''; q('[data-ax-inspector]').append(preview); } preview.innerHTML = `<h4>${escapeHTML(record.title)}</h4><span class="ax-local-indicator">${escapeHTML(record.state)}</span><p>${escapeHTML(record.text)}</p><p>${escapeHTML(record.limitation)}</p>`; } announce(`${WORKSHOP_EVIDENCE.find((r) => r.id === target.dataset.axEvidence)?.title} displayed in the evidence record below the claim.`); }
    else if (target.matches('[data-ax-scenario-reset]')) { q('[data-ax-default]').checked = DEFAULT_SCENARIO.defaulted; q('[data-ax-decline]').value = DEFAULT_SCENARIO.collateralDecline; q('[data-ax-guarantee]').checked = DEFAULT_SCENARIO.guaranteeAvailable; updateScenario(); announce('Scenario reset to explicit starting assumptions.'); }
    else if (target.matches('[data-ax-tour]')) setTour(target.dataset.axTour);
    else if (target.matches('[data-ax-tour-action]')) { updateSelection(WORKSHOP_STEPS.find((item) => item.id === tour).select); const destination = tour === 'review' ? q('[data-ax-review]') : q('[data-ax-inspector]'); destination?.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }
    else if (target.matches('[data-ax-review-action]')) {
      const action = target.dataset.axReviewAction;
      if (action === 'note') { const input = q('[data-ax-note]'); const value = input.value.trim(); if (!value) { q('[data-ax-note-status]').textContent = 'Write a note before adding it to local activity.'; input.focus(); return; } addActivity(`Analyst note: ${value}`); input.value = ''; q('[data-ax-note-status]').textContent = 'Note added to browser memory. Nothing was sent.'; }
      else if (action === 'back' && reviewStage > 0) { reviewStage -= 1; reviewComplete = false; addActivity(`Returned to ${['inspect', 'question', 'review'][reviewStage]} stage.`); }
      else if (action === 'advance' && !reviewComplete) { if (!reviewStarted) { reviewStarted = true; addActivity('Local review started. Missing documentation acknowledged.'); } else if (reviewStage < 2) { reviewStage += 1; addActivity(`Moved to ${['inspect', 'question', 'review'][reviewStage]} stage.`); } else { reviewComplete = true; addActivity('Local demonstration reviewed. Actual records remain missing; no independent verification.'); } }
      updateReview();
    } else if (target.matches('[data-ax-reset]')) {
      filter = 'all'; traced = false; view = window.matchMedia('(max-width:599px)').matches ? 'list' : 'graph'; q('[data-ax-graph-view]').hidden = view !== 'graph'; q('[data-ax-list-view]').hidden = view !== 'list'; all('[data-ax-view]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axView === view))); q('[data-ax-filter]').value = 'all'; reviewStage = 0; reviewStarted = false; reviewComplete = false; activity = []; q('[data-ax-note]').value = ''; q('[data-ax-note-status]').textContent = ''; q('[data-ax-activity]').innerHTML = '<li>No activity yet.</li>'; q('[data-ax-activity-count]').textContent = '0'; updateReview(); selectClaim('single'); setTour('relationships'); q('[data-ax-default]').checked = true; q('[data-ax-decline]').value = 0; q('[data-ax-guarantee]').checked = true; updateScenario(); updateSelection('obligation', false); announce('Workshop reset. Notes, activity, selection, filters and assumptions cleared.');
    }
  });
  root.addEventListener('keydown', (event) => {
    const node = event.target.closest('[data-ax-node]');
    if (node && ['Enter', ' '].includes(event.key)) { event.preventDefault(); traced = false; updateSelection(node.dataset.axNode); }
    if (event.target.matches('[data-ax-tour]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const current = WORKSHOP_STEPS.findIndex((step) => step.id === tour); const index = event.key === 'Home' ? 0 : event.key === 'End' ? WORKSHOP_STEPS.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + WORKSHOP_STEPS.length) % WORKSHOP_STEPS.length; setTour(WORKSHOP_STEPS[index].id, true); }
  });
  root.addEventListener('change', (event) => { if (event.target.matches('[data-ax-filter]')) { filter = event.target.value; updateSelection(selected); } if (event.target.matches('[data-ax-default],[data-ax-guarantee]')) { updateScenario(); announce(q('[data-ax-scenario-message]').textContent); } });
  root.addEventListener('input', (event) => { if (event.target.matches('[data-ax-decline]')) updateScenario(); });
  updateSelection('obligation', false);
  if (!compact) { updateScenario(); if (window.matchMedia('(max-width:599px)').matches) { view = 'list'; q('[data-ax-graph-view]').hidden = true; q('[data-ax-list-view]').hidden = false; all('[data-ax-view]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.axView === 'list'))); } }
  root.dataset.axReady = 'true';
}
function init() { document.querySelectorAll('[data-atlas-workshop]').forEach(bindWorkshop); }
init();
const observer = new MutationObserver((records) => { if (records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1 && (node.matches?.('[data-atlas-workshop]') || node.querySelector?.('[data-atlas-workshop]'))))) init(); });
observer.observe(document.documentElement, { childList: true, subtree: true });

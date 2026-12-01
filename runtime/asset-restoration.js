// Framer owns the real FAQ variant and click handler. Add semantics from that
// state and keyboard parity without creating another accordion state machine.
const rootSelector = '[data-asset-restoration="faq"]';
let queued = false;
function reconcileAssetFAQs() {
  queued = false;
  for (const root of document.querySelectorAll(rootSelector)) {
    for (const [index, card] of [...root.querySelectorAll('.framer-ZVxDj')].entries()) {
      const title = card.querySelector('.framer-lbofaq');
      const answer = card.querySelector('.framer-1n78og9');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', title?.textContent.trim() || 'Question');
      card.setAttribute('aria-expanded', String(Boolean(answer)));
      card.dataset.assetFaq = String(index);
      if (answer) { answer.id = `asset-faq-answer-${index}`; card.setAttribute('aria-controls', answer.id); }
      else card.removeAttribute('aria-controls');
    }
  }
}
function queueReconciliation() {
  if (queued) return;
  queued = true;
  queueMicrotask(reconcileAssetFAQs);
}
document.addEventListener('keydown', event => {
  const item = event.target.closest?.(`${rootSelector} [data-asset-faq]`);
  if (!item) return;
  const items = [...item.closest(rootSelector).querySelectorAll('[data-asset-faq]')];
  const index = items.indexOf(item);
  const target = event.key === 'ArrowDown' ? (index + 1) % items.length : event.key === 'ArrowUp' ? (index + items.length - 1) % items.length : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : undefined;
  if (target !== undefined) { event.preventDefault(); items[target].focus(); return; }
  // Source Framer maps Enter to onTap; Space invokes that same native handler.
  if ((event.key === ' ' || event.key === 'Spacebar') && !event.repeat) {
    event.preventDefault();
    for (const type of ['keydown', 'keyup']) item.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
  }
}, true);
new MutationObserver(queueReconciliation).observe(document.body, { childList: true, subtree: true });
reconcileAssetFAQs();

// The supplied mountain and workflow rasters remain the actual backgrounds.
// Correct only their baked-in UI text and old mark, in source-image coordinates.
// This is an explicitly authored wording overlay, not recovered editable art.
const artworkRecords = new Map();
const fields = (rows, x, y, width, step, height) => rows.map((content, index) => ({ x, y: y + index * step, width, height, content }));
const artDefinitions = [
  {
    selector: '[data-asset-restoration="about"] .framer-1vlmtod', baseWidth: 1584,
    label: 'Conceptual relationship workflow on the original mountain illustration. No trades or live records.',
    parts: [
      { x: 22.4, y: 23.4, width: 41, height: 5.6, content: ['Relationship context'], fill: '#e4e4e4' },
      ...fields([
        ['Define the question', 'Analytical scope · Concept'],
        ['Review connected exposure', 'No live records · Illustration'],
        ['Inspect the source basis', 'Supporting records required'],
        ['Apply human judgment', 'Analyst review · Concept'],
        ['State the limitations', 'Development illustration'],
      ], 29.7, 34.1, 48, 15.9, 10.6),
    ],
  },
  {
    selector: '[data-asset-restoration="about"] .framer-jm8yw1', baseWidth: 1584,
    label: 'Illustrative research questions on the original mountain scene. No report, forecast or analysis has been generated.',
    parts: [
      { x: 22.4, y: 23.4, width: 43, height: 5.6, content: ['Research context'], fill: '#e4e4e4' },
      ...fields([
        ['What is being counted?', 'Define scope and assumptions'],
        ['What supports the result?', 'Inspect the evidence boundary'],
        ['What remains uncertain?', 'Keep missing records visible'],
      ], 22.5, 34.4, 55.2, 15.8, 10.5),
      { x: 20.2, y: 80.2, width: 55, height: 7, content: ['Illustrative review steps'], fill: '#e4e4e4' },
      { x: 21.4, y: 88.2, width: 26.6, height: 5.5, content: ['Explore context'], centered: true },
      { x: 50.3, y: 88.2, width: 26.4, height: 5.5, content: ['Review sources'], centered: true },
      { x: 21.4, y: 98.2, width: 26.6, height: 5.5, content: ['Compare scope'], centered: true },
      { x: 50.3, y: 98.2, width: 26.4, height: 5.5, content: ['State limits'], centered: true },
    ],
  },
  {
    selector: '[data-asset-restoration="about"] .framer-nc8dp9', baseWidth: 1584,
    label: 'Future AI Analyst roles on the original mountain illustration. No live AI, trading, monitoring or portfolio service.',
    parts: [
      { x: 24.5, y: 23.4, width: 43, height: 5.6, content: ['AI Analysts · Concept'], fill: '#e4e4e4' },
      { x: 30.8, y: 35.2, width: 46, height: 22.2, content: ['Evidence reviewer', 'Consider the source basis and missing records.', 'Human review required'] },
      { x: 30.8, y: 62.8, width: 46, height: 22.2, content: ['Research analyst', 'Frame a question and inspect assumptions.', 'Prewritten illustration'] },
      { x: 30.8, y: 95.8, width: 46, height: 20, content: ['Operations assistant', 'Future capability · No live execution'] },
    ],
  },
  {
    selector: '[data-asset-restoration="closing"] .framer-1c474hh', baseWidth: 1024,
    label: 'Illustrative Atlas review workflow. No live monitoring or market execution. Original template interface artwork.',
    parts: [
      { x: 20.5, y: 15.6, width: 21, height: 3.8, content: ['Atlas concept'], size: 14 },
      { x: 52, y: 15.6, width: 45, height: 3.8, content: ['Illustrative review workflow'], size: 14 },
      { x: 51.6, y: 20.4, width: 45, height: 4.5, content: ['Local illustration · No live systems'], size: 12, fill: '#e4e4e4' },
      ...fields([
        ['Define the question', 'Scope and context'],
        ['Explore relationships', 'Conceptual connections'],
        ['Inspect source basis', 'No underlying records'],
        ['Review assumptions', 'Explicit limitations'],
        ['Reconcile counting', 'Counted-once approach'],
        ['Human review', 'No automated decision'],
        ['State remaining limits', 'No live activity'],
      ], 23.6, 27.9, 25.5, 7.7, 7.6).map(part => ({ ...part, size: 12, alignTop: true, gap: 6 })),
      { x: 57.4, y: 38.8, width: 14.1, height: 10.5, content: ['Define scope', 'State the question', 'Context'], size: 12 },
      { x: 81.3, y: 38.8, width: 14.2, height: 10.5, content: ['Review sources', 'Inspect the basis', 'Evidence'], size: 12 },
      { x: 81.3, y: 57.4, width: 14.2, height: 10.5, content: ['Human review', 'Apply judgment', 'Review'], size: 12 },
    ], mark: { x: 15, y: 15.4, width: 2.5, height: 3.3 },
  },
];

function bindArtwork(frame, definition) {
  if (artworkRecords.has(frame)) return;
  const sourceImage = frame.querySelector('img');
  if (!sourceImage) return;
  const plane = document.createElement('div');
  plane.className = 'asset-art-wording';
  plane.setAttribute('role', 'img');
  plane.setAttribute('aria-label', definition.label);
  for (const part of definition.parts) {
    const field = document.createElement('div');
    field.className = 'asset-art-field' + (part.centered ? ' asset-art-field-centered' : '') + (part.alignTop ? ' asset-art-field-top' : '');
    Object.assign(field.style, { left: part.x + '%', top: part.y + '%', width: part.width + '%', height: part.height + '%', backgroundColor: part.fill || '#FFFFFF' });
    field.style.setProperty('--asset-art-font', part.size || 36);
    field.style.setProperty('--asset-art-gap', part.gap ?? 13);
    for (const [index, line] of part.content.entries()) {
      const span = document.createElement(index ? 'span' : 'strong');
      span.textContent = line;
      field.append(span);
    }
    plane.append(field);
  }
  if (definition.mark) {
    const mark = document.createElement('span');
    mark.className = 'asset-art-mark';
    Object.assign(mark.style, { left: definition.mark.x + '%', top: definition.mark.y + '%', width: definition.mark.width + '%', height: definition.mark.height + '%' });
    const symbol = document.createElement('img'); symbol.src = '/brand/symbol-dark.svg'; symbol.alt = '';
    mark.append(symbol); plane.append(mark);
  }
  frame.append(plane);
  const position = () => {
    if (!sourceImage.naturalWidth || !sourceImage.naturalHeight) return;
    const box = sourceImage.getBoundingClientRect(), parent = frame.getBoundingClientRect();
    const computed = getComputedStyle(sourceImage);
    let width = box.width, height = box.height;
    if (computed.objectFit === 'cover' || computed.objectFit === 'contain') {
      const scale = (computed.objectFit === 'cover' ? Math.max : Math.min)(width / sourceImage.naturalWidth, height / sourceImage.naturalHeight);
      width = sourceImage.naturalWidth * scale; height = sourceImage.naturalHeight * scale;
    }
    const positions = computed.objectPosition.split(' ').map(value => Number.parseFloat(value) / 100);
    const x = Number.isFinite(positions[0]) ? positions[0] : .5, y = Number.isFinite(positions[1]) ? positions[1] : .5;
    Object.assign(plane.style, { width: width + 'px', height: height + 'px', left: box.left - parent.left + (box.width - width) * x + 'px', top: box.top - parent.top + (box.height - height) * y + 'px' });
    plane.style.setProperty('--asset-art-scale', width / definition.baseWidth);
    plane.dataset.ready = 'true';
  };
  const resize = new ResizeObserver(position);
  resize.observe(frame); sourceImage.addEventListener('load', position); position();
  artworkRecords.set(frame, () => { resize.disconnect(); sourceImage.removeEventListener('load', position); plane.remove(); });
}
function reconcileArtwork() {
  for (const [frame, cleanup] of artworkRecords) if (!frame.isConnected) { cleanup(); artworkRecords.delete(frame); }
  for (const definition of artDefinitions) for (const frame of document.querySelectorAll(definition.selector)) bindArtwork(frame, definition);
}
new MutationObserver(reconcileArtwork).observe(document.body, { childList: true, subtree: true });
reconcileArtwork();

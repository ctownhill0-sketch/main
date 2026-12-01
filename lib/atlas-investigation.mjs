/** Atlas investigation file (20 Nov 2026). One investigation, from question to human review, built
 * only from the owner-supplied fictional aggregates in content/atlas-cases.mjs.
 *  - Bramvox and Splendrel are separate cases and are never combined.
 *  - The single calculation (Bramvox every path − excluded duplicates) is computed here from the
 *    supplied values and labelled "Computed"; every other figure is labelled "Supplied".
 *  - Nothing missing is filled in: no facility, edge, ownership record, document passage, fund
 *    denominator or verification status exists, so each is listed as "Not supplied".
 *  - Review actions are local and reversible; nothing is transmitted or stored.
 * Visual grammar: Lateral anchored chapters (rail + reading pane) and Orchid typed verdict rows,
 * both already ported for the exposure story; Accrue evidence-card hierarchy. Native code. */
import {cases} from '../content/atlas-cases.mjs';
import {escape as e, jsonScript} from './html.mjs';

const m = n => '$' + n.toFixed(1) + 'm';
const b = cases.bramvox, s = cases.splendrel;
const computed = Number((b.everyPath - b.duplicates).toFixed(1));

export const investigations = Object.freeze({
  bramvox: Object.freeze({
    id: 'bramvox', name: b.name, kind: 'Exposure counted once',
    question: `How much economic exposure does the ${b.name} illustration represent when each obligation is counted once?`,
    why: 'Repeated relationship paths can make a total look larger than the obligation behind it. The question is the counting rule, not the largest number.',
    supplied: [['All relationship paths', m(b.everyPath)], ['Excluded duplicate representations', m(b.duplicates)], ['Counted once (supplied)', m(b.countedOnce)]],
    missing: ['Path-level relationship records', 'Facility and obligation definitions', 'Source documents and passages', 'Basis for classifying each duplicate'],
    calculation: {expression: `${m(b.everyPath)} − ${m(b.duplicates)}`, result: m(computed), reconciles: computed === b.countedOnce,
      note: `Computed from the two supplied figures. It ${computed === b.countedOnce ? 'matches' : 'does not match'} the supplied counted-once figure of ${m(b.countedOnce)}.`},
    duplicates: `${m(b.duplicates)} is excluded as duplicated representation of exposure already counted. The figure is supplied; the classification of each duplicate is not, so the treatment cannot be checked here.`,
    open: ['Which paths were classified as duplicates, and by what rule?', 'Do the paths share one reporting date and scope?', 'Are any guarantees or ownership links missing from the aggregate?'],
    conclusion: `On the supplied figures alone, ${m(b.countedOnce)} is the exposure counted once. It is an arithmetic reconciliation of fictional aggregates, not a verified measure of a real obligation.`,
  }),
  splendrel: Object.freeze({
    id: 'splendrel', name: s.name, kind: 'Connected exposure share',
    question: `How significant is ${s.name}'s connected exposure within the illustrative fund?`,
    why: 'A connected exposure matters in relation to the portfolio it sits in. The question is what the share means, and what it is a share of.',
    supplied: [['Connected exposure', m(s.connectedExposure)], ['Share of the illustrative fund', s.illustrativeFundShare.toFixed(2) + '%']],
    missing: ['Fund total (denominator)', 'Constituent exposures and their relationships', 'Measurement date and scope', 'Source documents and passages'],
    calculation: {expression: 'No calculation performed', result: 'Both figures supplied', reconciles: null,
      note: 'The share is supplied. The fund total is not, so it is neither derived nor shown. Inferring a denominator from the share would present an inference as a record.'},
    duplicates: 'Not applicable: no duplicate or overlap figure was supplied for this illustration.',
    open: ['What fund total and date does the 21.62% refer to?', 'Which relationships make the exposure "connected"?', 'Does any part of the exposure also appear elsewhere in the fund?'],
    conclusion: `${s.name} is presented as ${m(s.connectedExposure)} of connected exposure, ${s.illustrativeFundShare.toFixed(2)}% of an illustrative fund. Both are supplied values; neither has been verified.`,
  }),
});

export const investigationChapters = Object.freeze([
  ['question', 'Question', 'What is being asked'],
  ['records', 'Records', 'What was supplied, and what was not'],
  ['calculation', 'Calculation', 'Supplied versus computed'],
  ['duplicates', 'Duplicates', 'What is excluded, and why'],
  ['limits', 'Limits', 'Unresolved questions'],
  ['review', 'Review', 'Where judgment stays with a person'],
]);

const tag = (tone, text) => `<span class="ai-tag ai-tag--${tone}">${e(text)}</span>`;
function chapterHTML(c, chapter) {
  switch (chapter) {
    case 'question': return `<p class="ai-question">${e(c.question)}</p><p>${e(c.why)}</p>`;
    case 'records': return `<ul class="ai-rows">${c.supplied.map(([k, v]) => `<li><span>${e(k)}</span><strong>${e(v)}</strong>${tag('ok', 'Supplied')}</li>`).join('')}${c.missing.map(k => `<li class="ai-row--missing"><span>${e(k)}</span><strong>—</strong>${tag('gap', 'Not supplied')}</li>`).join('')}</ul>`;
    case 'calculation': return `<div class="ai-equation"><span>${e(c.calculation.expression)}</span>${c.calculation.reconciles === null ? '' : '<span class="ai-eq" aria-hidden="true">=</span>'}<strong>${e(c.calculation.result)}</strong>${c.calculation.reconciles === null ? tag('muted', 'Supplied only') : tag(c.calculation.reconciles ? 'ok' : 'gap', c.calculation.reconciles ? 'Computed · reconciles' : 'Computed · does not reconcile')}</div><p>${e(c.calculation.note)}</p>`;
    case 'duplicates': return `<p>${e(c.duplicates)}</p>`;
    case 'limits': return `<ol class="ai-open">${c.open.map(q => `<li>${e(q)}</li>`).join('')}</ol>`;
    case 'review': return `<p>Atlas would prepare the question, the basis and the gaps. A person decides what the figures support.</p><label class="ai-ack"><input type="checkbox" data-ai-ack> I have read the supplied basis and its limits.</label><div class="ai-actions"><button type="button" data-ai-action="ready" disabled>Mark ready for human review</button><button type="button" data-ai-action="hold" disabled>Hold: records needed</button></div>`;
  }
  return '';
}
function caseHTML(c, hidden) {
  return `<div class="ai-case" data-ai-case="${c.id}"${hidden ? ' hidden' : ''}><ol class="ai-chapters">${investigationChapters.map(([id, title], i) => `<li class="ai-chapter" data-ai-chapter="${id}" id="ai-${c.id}-${id}"><div class="ai-chapter-head"><span class="ai-index">${String(i + 1).padStart(2, '0')}</span><h4>${e(title)}</h4></div><div class="ai-chapter-body">${chapterHTML(c, id)}</div></li>`).join('')}</ol><aside class="ai-summary" aria-labelledby="ai-${c.id}-summary-title"><p class="ai-summary-kicker">Investigation summary</p><h4 id="ai-${c.id}-summary-title">${e(c.name)} · ${e(c.kind)}</h4><dl><div><dt>Supplied figures</dt><dd>${c.supplied.length}</dd></div><div><dt>Not supplied</dt><dd>${c.missing.length}</dd></div><div><dt>Open questions</dt><dd>${c.open.length}</dd></div><div><dt>Review state</dt><dd data-ai-state>Not started</dd></div></dl><p class="ai-conclusion">${e(c.conclusion)}</p><div class="ai-summary-actions"><button type="button" data-ai-export>Download summary (CSV)</button><button type="button" data-ai-reset>Reset</button></div></aside></div>`;
}

/** CSV rows for one case: supplied values, the computed check, gaps and the local review state. */
export function investigationCsv(id, state = 'Not started') {
  const c = investigations[id]; if (!c) throw new RangeError(id);
  const rows = [['case', 'item', 'value', 'status'], ...c.supplied.map(([k, v]) => [c.name, k, v, 'Supplied']),
    [c.name, 'Calculation', c.calculation.expression + (c.calculation.reconciles === null ? '' : ' = ' + c.calculation.result), c.calculation.reconciles === null ? 'Not performed' : c.calculation.reconciles ? 'Computed; reconciles' : 'Computed; does not reconcile'],
    ...c.missing.map(k => [c.name, k, '', 'Not supplied']), ...c.open.map(q => [c.name, 'Open question', q, 'Open']),
    [c.name, 'Local review state', state, 'Local only; not transmitted'], [c.name, 'Note', 'Owner-supplied fictional illustration; not a record of a real institution', '']];
  return rows.map(r => r.map(v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\n');
}

export function renderAtlasInvestigation() {
  return `<section class="ai-investigation" id="atlas-investigation" data-atlas-investigation aria-labelledby="atlas-investigation-title"><span id="reconciliation" class="ai-anchor" aria-hidden="true"></span><header class="ai-heading"><h2 id="atlas-investigation-title">Follow one investigation,<br>from question to review.</h2><p>Each case keeps what was supplied, what was computed and what is missing apart. The two fictional cases are separate and never combined.</p></header><div class="ai-switch" role="group" aria-label="Choose an investigation">${Object.values(investigations).map((c, i) => `<button type="button" data-ai-select="${c.id}" aria-pressed="${i === 0}"><strong>${e(c.name)}</strong><span>${e(c.kind)}</span></button>`).join('')}</div><div class="ai-stage" data-ai-stage>${Object.values(investigations).map((c, i) => caseHTML(c, i > 0)).join('')}</div><p class="ai-status" role="status" aria-live="polite" data-ai-status></p><p class="ai-note">Owner-supplied fictional aggregates · Splendrel is a separate supplied illustration and is never combined with Bramvox · computed only where both inputs are supplied · local review only; nothing is sent or stored.</p><script type="application/json" data-ai-data>${jsonScript(Object.fromEntries(Object.keys(investigations).map(id => [id, {csv: investigationCsv(id), name: investigations[id].name}])))}</script></section>`;
}

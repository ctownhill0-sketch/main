/** Illustrative analyst workspace (27-library milestone, 19 Nov 2026).
 * Native composition informed by owned sources, recorded in
 * docs/27-framer-library-20261119/07_INTEGRATION_MATRIX.json:
 *  - Crewmate: "Anything that sends, pays or deletes waits for you" (asks-first rules) and
 *    "Every click is on the record" (filterable audit log).
 *  - AVRA: the Ledger ("every action gets a timestamp, a status and an owner").
 *  - Orchid (ten-source batch): typed relation rows; Sightline: record tables.
 * Every string comes from the authored synthetic workforceRoles / workshopRecords. No model
 * runs, nothing is sent; the on-the-record log lists only the visitor's own local actions. */
import {workshopRecords} from '../content/workflow-samples.mjs';
import {escape as e} from './html.mjs';

const rec = id => workshopRecords.find(r => r.id === id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/** "Cannot grant credit, determine covenant compliance or approve a facility." -> rules */
export const reservedForPeople = boundary => boundary.replace(/^Cannot\s+/, '').replace(/\.$/, '').split(/,\s+|\s+or\s+/).map(s => cap(s.trim())).filter(Boolean);
/** Highlight phrases quoted verbatim from a record; throws if a phrase is not present. */
function quoted(text, phrases) {
  let html = e(text);
  for (const [phrase, label] of phrases) {
    if (!text.includes(phrase)) throw new Error(`Phrase not in record: ${phrase}`);
    html = html.replace(e(phrase), `<mark data-ws-term="${e(label)}">${e(phrase)}</mark>`);
  }
  return html;
}
const pill = (tone, text) => `<span class="aw-pill aw-pill--${tone}">${e(text)}</span>`;
const doc = (r, phrases = []) => `<article class="aw-doc"><header><span class="aw-ref">${e(r.reference)}</span><span>${e(r.label)}</span></header><p>${quoted(r.text, phrases)}</p><footer>${e(r.limitation)}</footer></article>`;
const absentRefs = () => workshopRecords.filter(r => /amendment/i.test(r.text)).map(r => r.reference);

export const workspaceKinds = Object.freeze({credit: 'terms-review', risk: 'dependency-register', research: 'source-map', document: 'comparison', operations: 'handoff-packet'});

const compositions = {
  credit: () => {const t = rec('terms'); return `<p class="aw-label">Draft terms note · extracted terms</p>${doc(t, [['quarterly', 'Review cadence'], ['an amendment for the final covenant definition', 'Final covenant definition']])}
<table class="aw-table"><caption>Extracted terms</caption><thead><tr><th scope="col">Term</th><th scope="col">Stated</th><th scope="col">Source</th><th scope="col">State</th></tr></thead><tbody>
<tr><th scope="row">Review cadence</th><td>Quarterly</td><td>${e(t.reference)}</td><td>${pill('ok', 'Stated')}</td></tr>
<tr><th scope="row">Final covenant definition</th><td>Deferred to an amendment</td><td>${e(t.reference)}</td><td>${pill('gap', 'Not available')}</td></tr></tbody></table>`;},
  risk: role => `<div class="aw-head-row"><p class="aw-label">Dependency register</p>${pill('muted', 'Risk rating · not issued')}</div>
<table class="aw-table"><thead><tr><th scope="col">Dependency</th><th scope="col">Sources</th><th scope="col">State</th><th scope="col">Effect</th></tr></thead><tbody>
${role.tasks.map((t, i) => `<tr><th scope="row">${i === 0 ? 'Referenced amendment' : 'Separate human review'}</th><td>${t.records.map(id => e(rec(id).reference)).join('<br>')}</td><td>${pill(i === 0 ? 'gap' : 'open', i === 0 ? 'Missing' : 'Open')}</td><td>${e(t.missing)}</td></tr>`).join('')}</tbody></table>`,
  research: () => `<p class="aw-label">Source map · permitted workshop set</p>
<table class="aw-table"><thead><tr><th scope="col">Source</th><th scope="col">Reference</th><th scope="col">Status</th></tr></thead><tbody>
${workshopRecords.map(r => `<tr><th scope="row">${e(r.label)}</th><td>${e(r.reference)}</td><td>${pill('ok', 'Present')}</td></tr>`).join('')}
<tr class="aw-row-gap"><th scope="row">Referenced amendment</th><td>Referenced by ${absentRefs().map(e).join(', ')}</td><td>${pill('gap', 'Absent')}</td></tr></tbody></table>
<p class="aw-note">No external browsing or new source discovery has been performed.</p>`,
  document: () => `<p class="aw-label">Comparison · two workshop notes</p><div class="aw-compare">${doc(rec('packet'), [['The referenced amendment is not included.', 'Absence statement']])}${doc(rec('terms'), [['The amendment is absent from this exercise.', 'Absence statement']])}</div>
<ul class="aw-relations"><li>${pill('ok', 'Matches')}<span>Both notes describe the amendment as absent.</span></li><li>${pill('muted', 'Not established')}<span>Consistency does not authenticate either note or give it legal effect.</span></li></ul>`,
  operations: () => `<div class="aw-head-row"><p class="aw-label">Handoff packet</p>${pill('open', 'In review · incomplete')}</div>
<ul class="aw-checklist">${workshopRecords.map(r => `<li><span class="aw-check" aria-hidden="true">✓</span><span>${e(r.label)}<small>${e(r.reference)}</small></span>${pill('ok', 'Included')}</li>`).join('')}
<li class="is-gap"><span class="aw-check" aria-hidden="true">!</span><span>Referenced amendment<small>Not part of the exercise</small></span>${pill('gap', 'Exception')}</li>
<li class="is-gap"><span class="aw-check" aria-hidden="true">!</span><span>Reviewer identity<small>Role category only</small></span>${pill('gap', 'Exception')}</li></ul>`,
};

export function renderAnalystWorkspace(role) {
  const kind = workspaceKinds[role.id], compose = compositions[role.id];
  if (!kind || !compose) throw new TypeError(`No workspace for ${role.id}`);
  const tasks = role.tasks.map((t, i) => `<div class="aw-task" data-ws-panel="${i}"${i ? ' hidden' : ''}><p class="aw-q">${e(t.question)}</p><dl><div><dt>Proposed finding</dt><dd>${e(t.finding)}</dd></div><div><dt>Suggested next step</dt><dd>${e(t.inference)}</dd></div><div class="aw-unresolved"><dt>Unresolved</dt><dd>${e(t.missing)}</dd></div></dl><p class="aw-sources">Sources: ${t.records.map(id => `<span>${e(rec(id).reference)}</span>`).join(' ')}</p></div>`).join('');
  return `<div class="aw" data-analyst-workspace="${role.id}" data-ws-kind="${kind}">
<p class="aw-bar">Illustrative workspace · authored synthetic records · no model ran · nothing is sent</p>
<div class="aw-tasks" role="group" aria-label="${e(role.short)} tasks">${role.tasks.map((t, i) => `<button type="button" data-ws-task="${i}" aria-pressed="${i === 0}">${e(t.label)}</button>`).join('')}</div>
<div class="aw-grid"><div class="aw-main">${compose(role)}</div>
<div class="aw-side">${tasks}
<div class="aw-reserved"><h4>Stays with people</h4><ul>${reservedForPeople(role.boundary).map(r => `<li><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>${e(r)}</li>`).join('')}</ul></div>
<div class="aw-review"><div class="aw-actions"><button type="button" data-ws-action="hold">Hold for human review</button><button type="button" data-ws-action="open">Keep question open</button><button type="button" class="aw-reset" data-ws-action="reset">Reset</button></div><p class="aw-status" data-ws-status role="status" aria-live="polite">Nothing has been held or recorded.</p></div></div></div>
<div class="aw-log"><p class="aw-label">On the record · this page only</p><table class="aw-table" data-ws-log><thead><tr><th scope="col">Time</th><th scope="col">Action</th><th scope="col">Task</th><th scope="col">Waiting on</th></tr></thead><tbody><tr class="aw-empty"><td colspan="4">No actions recorded yet.</td></tr></tbody></table></div>
<span data-ws-end hidden></span></div>`;
}

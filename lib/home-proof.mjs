/** Home proof sections (1 Dec 2026, branch homepage-proof-sections).
 *
 * Structure-only adaptations of owner-purchased Framer templates, rebuilt natively in STONEWARD's
 * look (#0B0B0B ground, Host Grotesk, #E4E4E4 silver, no accent colour, no gradients). No template
 * copy, colours, images, logos, testimonials, badges or numbers are used.
 *
 * Every figure is the separate synthetic Atlas walkthrough (scripts/fixtures/atlas-public-preview.csv,
 * uploaded as authored-synthetic-register.csv). tests/home-proof-sections.test.mjs recomputes these
 * constants from the fixture and runs Atlas's own calculateExposure() on the reviewed rows. */
import {escape as e} from './html.mjs';
import {signatureImg} from './refinement-media.mjs';
import {workforceRoles} from '../content/workflow-samples.mjs';
import {atlasProofTiles} from './atlas-product-preview.mjs';

const MINUS = '−';

/** The synthetic walkthrough, as Atlas calculates it (see the test for the engine cross-check). */
export const walkthrough = Object.freeze({
  file: 'authored-synthetic-register.csv',
  holder: 'preview-holder',
  currency: 'USD',
  asOf: '2026-11-01',
  rows: Object.freeze([
    Object.freeze({ref: 'row 2', key: 'preview-register-a', facility: 'preview-facility-a', position: 'preview-position-a', principal: '88,000.00', share: '0.75', contribution: '66,000.00', treatment: 'counted-once'}),
    Object.freeze({ref: 'row 3', key: 'preview-schedule-a', facility: 'preview-facility-a', position: 'preview-position-a', principal: '88,000.00', share: '0.75', contribution: '66,000.00', treatment: 'duplicate-representation', basis: 'row 2'}),
    Object.freeze({ref: 'row 4', key: 'preview-register-b', facility: 'preview-facility-b', position: 'preview-position-b', principal: '54,000.00', share: '0.50', contribution: '27,000.00', treatment: 'counted-once'}),
  ]),
  represented: 159000,
  excluded: 66000,
  counted: 93000,
  representations: 3,
  excludedCount: 1,
  countedCount: 2,
  reviewReason: 'Authored synthetic demonstration setup after inspecting the row. This is not independent financial verification.',
});

const usd = n => '$' + n.toLocaleString('en-US');
const synthetic = '<span class="hp-synthetic">Synthetic</span>';
const arrow = '<svg class="hp-flow-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';

/* 1. Counted-once flow (structure: Sluice, "Sent three times. Landed once.") ----------------------- */

function lane(row, index) {
  const repeated = row.treatment === 'duplicate-representation';
  const source = `<div class="hp-flow-cell hp-flow-source"><span class="hp-flow-step">Source</span><strong>${e(row.ref)} · ${e(row.key)}</strong><span>${e(row.facility)}</span><span class="hp-nowrap">USD ${e(row.principal)} × ${e(row.share)} = USD ${e(row.contribution)}</span></div>`;
  const review = repeated
    ? `<div class="hp-flow-cell hp-flow-review hp-flow-review--repeat"><span class="hp-flow-step">Atlas review</span><strong>Repeated representation</strong><span>Reviewed into ${e(row.position)}, the position already counted from ${e(row.basis)}. Same obligation, holder and participation, so it is not counted again.</span></div>`
    : `<div class="hp-flow-cell hp-flow-review"><span class="hp-flow-step">Atlas review</span><strong>Accepted</strong><span>Reviewed into ${e(row.position)} after inspecting the row.</span></div>`;
  const result = repeated
    ? `<div class="hp-flow-cell hp-flow-result hp-flow-result--excluded"><span class="hp-flow-step">Counted once</span><strong>Excluded</strong><span>${MINUS}USD ${e(row.contribution)} kept in view</span></div>`
    : `<div class="hp-flow-cell hp-flow-result"><span class="hp-flow-step">Counted once</span><strong>USD ${e(row.contribution)}</strong><span>Counted</span></div>`;
  return `<li class="hp-flow-lane${repeated ? ' hp-flow-lane--repeat' : ''}" style="--hp-lane:${index}" data-hp-treatment="${e(row.treatment)}">${source}<span class="hp-flow-link" aria-hidden="true">${arrow}</span>${review}<span class="hp-flow-link${repeated ? ' hp-flow-link--stop' : ''}" aria-hidden="true">${repeated ? '' : arrow}</span>${result}</li>`;
}

/** Home only. Replaces the compact Bramvox story (which stays, complete, on /atlas). Keeps the
 * #home-exposure-story anchor and heading. */
export function renderCountedOnceFlow() {
  const w = walkthrough;
  const summary = `Three synthetic source representations were reviewed. Row 3 repeats the position already counted from row 2, so Atlas excluded its ${usd(w.excluded)}. Rows 2 and 4 count once: ${usd(w.counted)} of the ${usd(w.represented)} represented.`;
  return `<section class="hp hp-flow" id="home-exposure-story" data-hp-flow aria-labelledby="home-exposure-story-heading">`
    + `<header class="hp-heading"><h2 id="home-exposure-story-heading">One exposure.<br>More than one appearance.</h2><div><p>The same position can arrive in more than one source. Atlas keeps every representation in view and counts the position once.</p>${synthetic}</div></header>`
    + `<p class="hp-sr">${e(summary)}</p>`
    + `<div class="hp-flow-columns" aria-hidden="true"><span>Sources</span><span>Atlas review</span><span>Counted once</span></div>`
    + `<ol class="hp-flow-lanes" aria-label="Three synthetic representations from ${e(w.file)}">${w.rows.map(lane).join('')}</ol>`
    + `<p class="hp-flow-tally"><span>${w.representations} representations</span><span>${w.excludedCount} excluded</span><span>${w.countedCount} counted</span><strong>${usd(w.counted)} counted once</strong></p>`
    + `<a class="hp-text-link" href="/atlas">Explore the Atlas walkthrough${arrow}</a></section>`;
}

/* 4. One method strip (structure: Orchid, "It thinks before it speaks") ---------------------------- */

/** Home only (/atlas keeps renderAtlasProductPreview with its captures). The full-app capture was not
 * legible at Home's rendered width, so it moves behind "See the working prototype" (/atlas). */
export function renderHomeAtlasProof() {
  const w = walkthrough, id = 'home-working-atlas';
  const term = (value, label, cls = '') => `<span class="hp-sum-term${cls}"><strong>${usd(value)}</strong><small>${label}</small></span>`;
  return `<section class="hp hp-method" id="${id}" aria-labelledby="${id}-title">`
    + `<header class="hp-heading"><h2 id="${id}-title">From a financial question<br>to a traceable answer.</h2><div><p>Atlas brings source inspection, explicit review and deterministic exposure counting into one local investigation workspace.</p>${synthetic}</div></header>`
    + `<figure class="hp-sum"><p class="hp-sr">${usd(w.represented)} in the sources, minus ${usd(w.excluded)} counted twice, equals ${usd(w.counted)} counted once.</p>`
    + `<p class="hp-sum-line" aria-hidden="true">${term(w.represented, 'in the sources')}<span class="hp-sum-op">${MINUS}</span>${term(w.excluded, 'counted twice')}<span class="hp-sum-op">=</span>${term(w.counted, 'counted once', ' hp-sum-result')}</p>`
    + `<figcaption>The synthetic walkthrough in ${e(w.file)}, calculated by the local Atlas prototype.</figcaption></figure>`
    + `<ol class="hp-method-strip" aria-label="How Atlas reaches the result">${atlasProofTiles.map((t, i) => `<li data-hp-step="${t.id}"><span class="hp-method-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${e(t.name)}</h3><p>${e(t.text)}</p></li>`).join('')}</ol>`
    + `<div class="hp-method-follow"><div><p class="hp-method-status"><strong>Working local prototype · In development</strong></p><details><summary>What the development build supports</summary><dl><div><dt>Source and review</dt><dd>CSV records and selectable-text PDFs, quoted passages and explicit review history.</dd></div><div><dt>Financial basis</dt><dd>Counted-once funded principal for a selected holder, currency and reporting date, with inspectable source dependencies.</dd></div><div><dt>Analyst workflow</dt><dd>Stored deterministic tasks, human-authored notes, evidence citations and calculation-linked exports.</dd></div></dl><p>Human judgment remains essential. Provider-connected AI, scanned-document OCR and broader portfolio models remain future work.</p></details></div>`
    + `<a class="hp-text-link" href="/atlas#working-atlas">See the working prototype${arrow}</a></div></section>`;
}

/* 2. Activity ledger (structure: Crewmate, "Every click is on the record") ------------------------- */

/** The walkthrough as recorded by Atlas. `event` is the actual Atlas audit action (atlas/src/service.mjs
 * audit(...)); `derived` marks steps that happen but are not written to the activity history. Times
 * are synthetic. One synthetic operator performed every human step, as in the walkthrough. */
export const ledgerRows = Object.freeze([
  {cat: 'import', time: '09:02', person: 'Synthetic operator', action: 'Investigation created', event: 'investigation.created', record: 'Synthetic product walkthrough', reason: 'Which authored source representations count once for the preview holder?'},
  {cat: 'import', time: '09:04', person: 'Synthetic operator', action: 'Register imported', event: 'document.imported', record: 'authored-synthetic-register.csv · 3 rows', reason: 'Authored synthetic register for the walkthrough.'},
  {cat: 'import', time: '09:04', person: 'Atlas', action: 'Facts extracted', derived: 'part of the import', record: 'rows 2–4 · 3 facts', reason: 'Each fact keeps its quoted row text and hash.'},
  {cat: 'review', time: '09:11', person: 'Synthetic operator', action: 'Row reviewed · accepted', event: 'claim.reviewed', record: 'row 2 · preview-register-a → preview-position-a', reason: 'Inspected the row. Authored synthetic setup, not independent verification.'},
  {cat: 'review', time: '09:12', person: 'Synthetic operator', action: 'Row reviewed · repeat', event: 'claim.reviewed', record: 'row 3 · preview-schedule-a → preview-position-a', reason: 'Same obligation, holder and participation as row 2: a repeated representation.'},
  {cat: 'review', time: '09:13', person: 'Synthetic operator', action: 'Row reviewed · accepted', event: 'claim.reviewed', record: 'row 4 · preview-register-b → preview-position-b', reason: 'Inspected the row. Authored synthetic setup, not independent verification.'},
  {cat: 'calculate', time: '09:15', person: 'Synthetic operator', action: 'Calculation run', event: 'calculation.created', record: 'USD 159,000.00 represented · USD 93,000.00 counted once', reason: `Row 3 repeats the position counted from row 2: ${MINUS}USD\u00a066,000.00.`},
  {cat: 'export', time: '09:17', person: 'Synthetic operator', action: 'Report exported', derived: 'report export', record: 'Integrity-checked report for the run', reason: 'Carries the evidence and hashes behind each figure.'},
  {cat: 'export', time: '09:18', person: 'Atlas', action: 'Report replayed · result matches', derived: 'replay check', record: 'Same result hash', reason: 'Recalculated from the stored inputs and reproduced exactly.'},
]);

const ledgerFilters = [['all', 'All'], ['import', 'Import'], ['review', 'Review'], ['calculate', 'Calculate'], ['export', 'Export']];

export function renderActivityLedger() {
  const cell = (label, html) => `<td data-label="${label}">${html}</td>`;
  const rows = ledgerRows.map(r => `<tr data-hp-cat="${r.cat}">${cell('Time', `<span class="hp-nowrap">${e(r.time)}</span>`)}${cell('Person', e(r.person))}${cell('Action', `<span><strong>${e(r.action)}</strong><code>${r.event ? e(r.event) : 'derived · ' + e(r.derived)}</code></span>`)}${cell('Record', e(r.record))}${cell('Reason', e(r.reason))}</tr>`).join('');
  return `<section class="hp hp-ledger" id="home-activity-ledger" data-hp-ledger aria-labelledby="home-activity-ledger-title">`
    + `<header class="hp-heading"><h2 id="home-activity-ledger-title">Every decision is on the record.</h2><div><p>Who did what, to which record, and why: the synthetic walkthrough as Atlas records it, from import to a replayed report.</p><span class="hp-synthetic">Synthetic investigation</span></div></header>`
    + `<div class="hp-ledger-filters" role="group" aria-label="Filter the activity ledger" data-hp-ledger-filters hidden>${ledgerFilters.map(([k, l], i) => `<button type="button" data-hp-filter="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}<p class="hp-ledger-status" role="status" aria-live="polite" data-hp-ledger-status></p></div>`
    + `<div class="hp-ledger-scroll"><table class="hp-ledger-table"><caption class="hp-sr">Synthetic activity ledger for the Atlas walkthrough. Times are synthetic.</caption><thead><tr><th scope="col">Time</th><th scope="col">Person</th><th scope="col">Action</th><th scope="col">Record</th><th scope="col">Reason</th></tr></thead><tbody>${rows}</tbody></table></div>`
    + `<p class="hp-ledger-note">Synthetic times. Action names show the Atlas activity event; “derived” steps happen in Atlas but are not written to its activity history.</p>`
    + `<a class="hp-text-link" href="/atlas#working-atlas">See Atlas activity history${arrow}</a></section>`;
}

/* 3. "Always a person" rules (structure: Crewmate, "Anything that sends, pays or deletes waits for you") */

/** Fixed rules, quoted from the authored analyst boundaries (content/workflow-samples.mjs). */
export const alwaysAPersonRules = Object.freeze([
  {decision: 'Granting credit', role: 'credit', phrase: 'grant credit'},
  {decision: 'Approving a facility', role: 'credit', phrase: 'approve a facility'},
  {decision: 'Issuing a risk rating', role: 'risk', phrase: 'issue a risk rating'},
  {decision: 'Initiating a payment', role: 'operations', phrase: 'initiate a payment'},
]);

export function renderAlwaysAPerson() {
  const rows = alwaysAPersonRules.map(rule => {
    const role = workforceRoles.find(r => r.id === rule.role);
    return `<li class="hp-rule" data-hp-rule="${e(rule.role)}"><span class="hp-rule-decision">${e(rule.decision)}</span><strong class="hp-rule-owner">Always a person</strong><span class="hp-rule-source">${e(role.name)} boundary: “${e(role.boundary)}”</span></li>`;
  }).join('');
  return `<section class="hp hp-rules" id="home-always-a-person" aria-labelledby="home-always-a-person-title">`
    + `<header class="hp-rules-heading"><h2 id="home-always-a-person-title">Some decisions never leave people.</h2><p>Fixed rules, not settings. No analyst direction can make these decisions, now or as a future capability.</p></header>`
    + `<ul class="hp-rules-list">${rows}</ul></section>`;
}

/* 5. Honest status band (structure: Orchid, "Measured, not marketed") ------------------------------ */

export const statusAsOf = '1 December 2026';
/** Each claim is checkable in the repository: atlas/README.md, atlas/src/domain.mjs (BigInt minor-unit
 * calculation), atlas/src/service.mjs exportRun({replay}), CLAUDE.md (no model, synthetic data, no deployment). */
export const statusWorking = Object.freeze([
  ['Local prototype', 'Atlas runs on a local machine, with authenticated sign-in and per-investigation access.'],
  ['Synthetic data only', 'Every source, figure and review in the prototype is authored for demonstration.'],
  ['Deterministic counting', 'Counted-once funded principal in minor units: the same inputs give the same result.'],
  ['Report replay', 'Exported reports recalculate from their stored inputs and must reproduce the same result.'],
]);
export const statusNotYet = Object.freeze([
  ['Live institutional data', 'No institution’s records, feeds or confidential documents are connected.'],
  ['Connected AI models', 'No language model or external AI provider is connected. Analyst directions are future capability.'],
  ['Production hosting', 'Nothing is deployed. There is no hosted service, uptime commitment or production security review yet.'],
]);

export function renderStatusBand() {
  const list = (items, kind) => `<ul class="hp-status-list hp-status-list--${kind}">${items.map(([t, d]) => `<li><span class="hp-status-mark" aria-hidden="true"></span><div><strong>${e(t)}</strong><p>${e(d)}</p></div></li>`).join('')}</ul>`;
  return `<section class="hp hp-status" id="home-what-works-today" aria-labelledby="home-what-works-today-title">`
    + `<header class="hp-heading"><h2 id="home-what-works-today-title">What works today.</h2><div><p>A plain account of the current build, so nothing on this page reads as more than it is.</p><span class="hp-synthetic">Synthetic data</span></div></header>`
    + `<div class="hp-status-columns"><div><h3>Working now</h3>${list(statusWorking, 'now')}</div><div><h3>Not yet</h3>${list(statusNotYet, 'not')}</div></div>`
    + `<p class="hp-status-asof">As of ${e(statusAsOf)}.</p></section>`;
}

/* 6. Tabs by institution type (structure: Accrue, "Who it's for") --------------------------------- */

/** Questions come from existing solutions content (content/industry-solutions.mjs); Private Equity has
 * no authored question there, so its existing lead is used. Photographs: three unused black-and-white
 * architectural images; Private Equity and Corporate Finance keep their existing (colour) sector photos. */
export const sectorTabs = Object.freeze([
  {id: 'private-credit', name: 'Private Credit', photo: 'sector-private-credit', question: 'Where does the economic obligation begin and end?', note: 'The primary institutional market informing Atlas.'},
  {id: 'asset-management', name: 'Asset Management', photo: 'sector-asset-management', question: 'What does the reported total include?', note: 'A clearer view of investments and their wider context.'},
  {id: 'private-equity', name: 'Private Equity', photo: 'industry-private-equity', question: 'Bring the investment, its obligations and the supporting context into a clearer view.', note: 'The investment, its obligations and the structure around it.', lead: true},
  {id: 'investment-banking', name: 'Investment Banking', photo: 'sector-investment-banking', question: 'Which entities and relationships define the question?', note: 'Financial relationships around an institutional transaction.'},
  {id: 'corporate-finance', name: 'Corporate Finance', photo: 'industry-corporate-finance', question: 'Which entities and claims belong in the financing picture?', note: 'Capital structures and the obligations within them.'},
]);

export function renderSectorTabs() {
  const tabs = sectorTabs.map((s, i) => `<button type="button" role="tab" id="hp-tab-${s.id}" aria-controls="hp-sector-${s.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-hp-tab="${s.id}">${e(s.name)}</button>`).join('');
  const panels = sectorTabs.map(s => `<article class="hp-sector" id="hp-sector-${s.id}" data-hp-panel="${s.id}" aria-labelledby="hp-sector-${s.id}-title"><figure class="hp-sector-media">${signatureImg(s.photo, {sizes: '(max-width: 900px) 100vw, 640px', className: 'hp-sector-photo'})}</figure><div class="hp-sector-copy"><h3 id="hp-sector-${s.id}-title">${e(s.name)}</h3><p class="hp-sector-question">${s.lead ? e(s.question) : `“${e(s.question)}”`}</p><p class="hp-sector-note">${e(s.note)}</p><a class="hp-text-link" href="/solutions/${s.id}">Explore ${e(s.name)}${arrow}</a></div></article>`).join('');
  return `<section class="hp hp-sectors" id="home-sector-questions" data-hp-tabs aria-labelledby="home-sector-questions-title">`
    + `<header class="hp-heading"><h2 id="home-sector-questions-title">Built around institutional questions.</h2><div><p>Five institutional settings, and the question each one brings to Atlas.</p></div></header>`
    + `<div class="hp-tablist" role="tablist" aria-label="Institution type" data-hp-tablist hidden>${tabs}</div>`
    + `<div class="hp-sector-panels">${panels}</div>`
    + `<a class="hp-text-link hp-sectors-all" href="/solutions">See all institutional settings${arrow}</a></section>`;
}

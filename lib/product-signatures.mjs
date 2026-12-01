/** Product signatures (20 Nov 2026). Before this pass Nexus, Aegis, Strata and Meridian shared one
 * rhythm: hero, tabbed feature list beside a photograph, left-text/right-photo essay, closing panel.
 * Each product now has its own composition, built from its existing synthetic teaching data
 * (content/product-samples.mjs) and owned template photography (lib/refinement-media.mjs).
 *
 *  Nexus    monument: full-bleed portal hero; colonnade with three load-bearing commitments;
 *           an elevation of product directions standing on shared foundation courses.
 *  Aegis    signal: a prism photograph opened from a narrow slit; Strand risk story (unchanged);
 *           a review queue adapted from the Vectura review-table pattern (authored sample data).
 *  Strata   section: the existing layer card; a proportional cross-section (55/25/20) through a
 *           layered landscape, driven by the existing toy waterfall model.
 *  Meridian horizon: a letterboxed dusk horizon; a two-sided ledger comparator divided by a
 *           meridian rule (what the record shows / what it does not establish).
 *
 * No node-and-connector diagrams, metallic objects or invented figures. All records are the
 * existing fictional workshop records, labelled as such. */
import {escape as e, action, arrow, jsonScript} from './html.mjs';
import {signatureImg} from './refinement-media.mjs';
import {aegisAlerts, strataLayers, capitalWaterfall, nexusLayers, nexusProducts, nexusSelection, getMeridianNetwork} from '../content/product-samples.mjs';
import {signetProfiles} from '../content/workflow-samples.mjs';

const status = (name, value) => `<span class="mp-status">${e(name)} · ${e(value)}</span>`;
const group = (label, html) => `<div class="ps-choices" role="group" aria-label="${e(label)}">${html}</div>`;

/* ---------------------------------------------------------------- Nexus */
const commitments = [
  ['Shared definitions', 'Coherent meaning.', 'Consistent financial definitions give every product the same starting point for interpretation.'],
  ['Evidence in context', 'Grounded knowledge.', 'Sources, assumptions and limitations stay attached to the information they support.'],
  ['Deliberate boundaries', 'Designed access.', 'Identity and permission are decided before a record or workflow becomes available.'],
];
export function renderNexusSignature() {
  const first = nexusSelection('atlas');
  const products = nexusProducts.map((p, i) => `<button type="button" data-ps-product="${p.id}" aria-pressed="${i === 0}" aria-controls="ps-nexus-courses"><strong>${e(p.name)}</strong><span>${e(p.status)}</span></button>`).join('');
  const courses = nexusLayers.map((l, i) => `<li data-ps-course="${l.id}" data-active="${first.product.layers.includes(l.id)}"><span class="ps-course-index">${String(i + 1).padStart(2, '0')}</span><strong>${e(l.name)}</strong><span>${e(l.description)}</span></li>`).join('');
  return `<header class="ps-hero ps-hero--monument" data-ps-hero><figure class="ps-hero-media">${signatureImg('nexus-hero', {eager: true, sizes: '100vw'})}</figure><div class="ps-hero-copy"><h1>Build on a connected foundation.</h1><p>Planned shared intelligence infrastructure for coherent information and distinct institutional products.</p>${status('Nexus', 'Planned infrastructure')}${action('Explore Nexus', '#product-story')}</div></header>
<section class="ps-colonnade" id="product-story" aria-labelledby="ps-colonnade-title"><div class="ps-heading"><h2 id="ps-colonnade-title">Three load-bearing commitments.</h2><p>The long-term ambition is shared context that supports the products above it. It rests on three commitments.</p></div><figure class="ps-colonnade-frame" data-ps-reveal>${signatureImg('nexus-foundation', {sizes: '(max-width: 900px) 100vw, 1184px'})}<ol class="ps-columns">${commitments.map(([kicker, title, body], i) => `<li style="--i:${i}"><span>${e(kicker)}</span><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join('')}</ol></figure></section>
<section class="ps-elevation" data-ps-elevation aria-labelledby="ps-elevation-title"><div class="ps-heading"><h2 id="ps-elevation-title">One foundation.<br>Room to build.</h2><p>Each product direction would draw only on the shared layers it needs. Select a direction to see which.</p></div>${group('Product directions', products)}<p class="ps-elevation-summary" aria-live="polite" data-ps-summary><strong>${e(first.product.name)}</strong> would draw on ${first.activeLayers.length} of ${nexusLayers.length} proposed layers. ${e(first.product.description)}</p><ol class="ps-courses" id="ps-nexus-courses">${courses}</ol><p class="ps-note">Conceptual architecture · Nexus is planned infrastructure. No layer, public API or integration exists today.</p><script type="application/json" data-ps-nexus>${jsonScript(nexusProducts.map(p => ({id: p.id, name: p.name, description: p.description, layers: p.layers})))}</script></section>`;
}

/* ---------------------------------------------------------------- Aegis */
export function renderAegisHero() {
  return `<header class="ps-hero ps-hero--signal" data-ps-hero><div class="ps-hero-copy"><h1>See the question behind the signal.</h1><p>A developing risk-intelligence direction that brings financial conditions into clearer context.</p>${status('Aegis', 'Experimental · In development')}${action('Explore Aegis', '#product-story')}</div><figure class="ps-hero-media ps-slit" data-ps-slit><div class="ps-slit-frame">${signatureImg('aegis-hero', {eager: true, sizes: '(max-width: 900px) 100vw, 500px'})}</div><figcaption>A signal, divided into what it contains.</figcaption></figure></header>`;
}
export function renderAegisQueue() {
  const categories = [...new Set(aegisAlerts.map(a => a.category))];
  const first = aegisAlerts[0];
  const rows = aegisAlerts.map((a, i) => `<tr data-ps-alert-row="${a.id}" data-category="${e(a.category)}"><th scope="row"><button type="button" data-ps-alert="${a.id}" aria-pressed="${i === 0}" aria-controls="ps-aegis-detail">${e(a.name)}${arrow}</button></th><td data-label="Category">${e(a.category)}</td><td data-label="Indicator">${e(a.indicator)}</td><td data-label="Status"><span class="ps-state">Open · awaiting a reviewer</span></td></tr>`).join('');
  const detail = a => `<div class="ps-detail-grid"><div><h4>Observed</h4><p data-ps-field="detected">${e(a.detected)}</p></div><div><h4>Why it matters</h4><p data-ps-field="why">${e(a.why)}</p></div><div><h4>Still uncertain</h4><p data-ps-field="uncertain">${e(a.uncertain)}</p></div><div class="ps-human"><h4>What a person decides</h4><p data-ps-field="steps">${e(a.steps)}</p></div></div><p class="ps-sources" data-ps-field="sources">${a.sources.map(e).join(' · ')}</p>`;
  return `<section class="ps-queue" data-ps-queue aria-labelledby="ps-queue-title"><div class="ps-heading"><h2 id="ps-queue-title">Every signal enters review with its limits attached.</h2><p>Aegis would not decide. It would bring a condition forward, show the basis and leave the judgment with a person.</p></div>${group('Filter signals by category', [`<button type="button" data-ps-filter="all" aria-pressed="true">All</button>`, ...categories.map(c => `<button type="button" data-ps-filter="${e(c)}" aria-pressed="false">${e(c)}</button>`)].join(''))}<div class="ps-table-wrap"><table class="ps-table"><caption class="ps-visually-hidden">Illustrative review queue of fictional workshop signals</caption><thead><tr><th scope="col">Signal</th><th scope="col">Category</th><th scope="col">Indicator</th><th scope="col">Status</th></tr></thead><tbody>${rows}</tbody></table></div><article class="ps-detail" id="ps-aegis-detail" aria-live="polite"><h3 data-ps-field="name">${e(first.name)}</h3><p class="ps-detail-entity" data-ps-field="entity">${e(first.entity)}</p>${detail(first)}</article><p class="ps-note">Fictional workshop records · Aegis is experimental and in development. No monitoring or automated review is running.</p><script type="application/json" data-ps-aegis>${jsonScript(aegisAlerts.map(({id, name, entity, detected, why, uncertain, steps, sources}) => ({id, name, entity, detected, why, uncertain, steps, sources: sources.join(' · ')})))}</script></section>`;
}

/* ---------------------------------------------------------------- Strata */
const DEFAULT_AVAILABLE = 70;
// Three editorial scenarios rather than a slider: the public Strata page deliberately avoids
// dashboard controls (see tests/transformation.test.mjs).
const SCENARIOS = [[100, 'Every claim is met'], [70, 'A 30-unit shortfall'], [40, 'A 60-unit shortfall']];
export function renderStrataSection() {
  const w = capitalWaterfall(100 - DEFAULT_AVAILABLE);
  const bands = w.allocations.map((l, i) => `<li class="ps-stratum" data-ps-stratum="${l.id}" style="--units:${l.units};--i:${i}"><div class="ps-stratum-label"><span>${['First claim', 'After senior debt', 'Residual interest'][i]}</span><strong>${e(l.name)}</strong><em>${l.units} units</em></div><div class="ps-stratum-meter" aria-hidden="true"><span data-ps-recovered style="--share:${l.recovery / l.units}"></span></div><p class="ps-stratum-result" data-ps-result>${l.recovery} of ${l.units} units recovered${l.shortfall ? ` · ${l.shortfall} short` : ''}</p></li>`).join('');
  return `<section class="ps-cut" id="product-story" data-ps-cut aria-labelledby="ps-cut-title"><div class="ps-heading"><h2 id="ps-cut-title">A section through capital.</h2><p>Layers are claims on a common foundation, in a defined order. Choose how much value is available and see which claims are met first.</p></div><figure class="ps-cut-frame">${signatureImg('strata-section', {sizes: '(max-width: 900px) 100vw, 1184px', className: 'ps-cut-photo'})}<ol class="ps-strata" id="ps-strata-bands" aria-live="polite">${bands}</ol></figure><div class="ps-cut-control"><p id="ps-scenario-label">Value available to the structure</p>${group('Value available to the structure', SCENARIOS.map(([value, label]) => `<button type="button" data-ps-scenario="${value}" aria-pressed="${value === DEFAULT_AVAILABLE}" aria-controls="ps-strata-bands"><strong>${value} of 100</strong><span>${e(label)}</span></button>`).join(''))}</div><p class="ps-note">Toy waterfall · abstract units on a fictional workshop vehicle · no fees, costs, timing or legal complexity. Senior debt is met first and equity last.</p><script type="application/json" data-ps-strata>${jsonScript(strataLayers.map(({id, name, units}) => ({id, name, units})))}</script></section>`;
}

/* ---------------------------------------------------------------- Meridian */
const meridianOrder = ['reserve', 'custody', 'registry', 'credit', 'settlement'];
export function renderMeridianHero() {
  return `<header class="ps-hero ps-hero--horizon" data-ps-hero><div class="ps-hero-copy"><h1>A wider perspective<br>on digital finance.</h1><div><p>Institutional context for digital assets, tokenized instruments and the relationships around them.</p>${status('Meridian', 'Future platform · In development')}${action('Explore Meridian', '#product-story')}</div></div><figure class="ps-horizon" data-ps-horizon>${signatureImg('meridian-hero', {eager: true, sizes: '100vw'})}<figcaption><span>On the record</span><span>Beyond the record</span></figcaption></figure></header>`;
}
export function renderMeridianLedger() {
  const network = getMeridianNetwork('harbor');
  const nodes = meridianOrder.map(id => network.nodes.find(n => n.id === id));
  const first = nodes[0];
  const facts = n => n.facts.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('');
  return `<section class="ps-meridian" id="product-story" data-ps-meridian aria-labelledby="ps-meridian-title"><div class="ps-heading"><h2 id="ps-meridian-title">Two sides of one record.</h2><p>A digital record shows what was registered. An institution still needs to know what that record does not establish. Meridian keeps both in view.</p></div>${group('Explore a sample record', nodes.map((n, i) => `<button type="button" data-ps-node="${n.id}" aria-pressed="${i === 0}" aria-controls="ps-meridian-panel">${e(n.label)}</button>`).join(''))}<div class="ps-ledger" id="ps-meridian-panel" aria-live="polite"><article class="ps-ledger-side"><span class="ps-side-label">On the record</span><h3 data-ps-node-field="type">${e(first.type)}</h3><p data-ps-node-field="description">${e(first.description)}</p><dl data-ps-node-field="facts">${facts(first)}</dl></article><div class="ps-meridian-rule" aria-hidden="true"></div><article class="ps-ledger-side ps-ledger-side--question"><span class="ps-side-label">Beyond the record</span><h3>Not established</h3><p data-ps-node-field="gap">${e(first.gap)}</p><p class="ps-source" data-ps-node-field="source">${e(first.source)}</p></article></div><p class="ps-note">${e(network.name)} · ${e(network.model)} · Fictional workshop records. Role labels are not blockchain addresses.</p><script type="application/json" data-ps-meridian-data>${jsonScript(nodes.map(({id, type, description, facts, gap, source}) => ({id, type, description, facts, gap, source})))}</script></section>`;
}

/* ---------------------------------------------------------------- Signet (added 20 Nov 2026) */
// Identity record: an archival catalogue-card composition (it answers the library hero) built from the
// existing fictional signetProfiles. Identifiers are never invented: the record states that none was supplied.
export function renderSignetRecord() {
  const card = (p, hidden) => {
    const missing = p.documents.filter(d => /Missing/i.test(d.status)).length;
    return `<article class="ps-card" data-ps-entity="${p.id}"${hidden ? ' hidden' : ''}><header class="ps-card-head"><span class="ps-card-ref">Identity record · ${e(p.id.toUpperCase())}</span><span class="ps-card-state">${missing ? `${missing} open evidence question${missing > 1 ? 's' : ''}` : 'Evidence present'}</span></header><h3>${e(p.name)}</h3><dl class="ps-card-fields"><div><dt>Category</dt><dd>${e(p.type)}</dd></div><div><dt>Parent</dt><dd>${e(p.parent)}</dd></div><div><dt>Identifier</dt><dd>${e(p.identifier)}</dd></div><div><dt>Ownership</dt><dd>${e(p.ownership)}</dd></div><div><dt>Representatives</dt><dd>${e(p.representatives)}</dd></div></dl><div class="ps-evidence"><p class="ps-evidence-title">Evidence index</p><ol>${p.documents.map((d, i) => `<li><button type="button" data-ps-doc="${p.id}:${d.id}" aria-pressed="${i === 0}" aria-controls="ps-doc-${p.id}"><span>${e(d.label)}</span><em class="${/Missing/i.test(d.status) ? 'is-missing' : ''}">${e(d.status)}</em></button></li>`).join('')}</ol><div class="ps-doc" id="ps-doc-${p.id}" aria-live="polite"><p class="ps-doc-category" data-ps-doc-category>${e(p.documents[0].category)}</p><p data-ps-doc-text>${e(p.documents[0].text)}</p></div></div></article>`;
  };
  return `<section class="ps-record" id="product-story" aria-labelledby="ps-record-title"><div class="ps-heading"><h2 id="ps-record-title">An identity is a record,<br>not an assumption.</h2><p>An institution, an ownership claim and the evidence behind them are different things. Signet would keep each with its source, and keep what is missing visibly missing.</p></div>${group('Choose a sample entity', signetProfiles.map((p, i) => `<button type="button" data-ps-entity-select="${p.id}" aria-pressed="${i === 0}">${e(p.name)}</button>`).join(''))}${signetProfiles.map((p, i) => card(p, i > 0)).join('')}<p class="ps-note">Fictional workshop entities · no official identifier, registry extract, person or identity document is represented. Signet is a future concept; no verification is performed.</p><script type="application/json" data-ps-signet>${jsonScript(signetProfiles.map(p => ({id: p.id, documents: p.documents.map(({id, category, text}) => ({id, category, text}))})))}</script></section>`;
}

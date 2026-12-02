// Home proof sections (1 Dec 2026). Figures, honesty labels, forbidden content and anchors.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {walkthrough, renderCountedOnceFlow} from '../lib/home-proof.mjs';
import {renderHomeTransformation} from '../lib/transformation-content.mjs';
import {renderProductJourney} from '../lib/product-journeys.mjs';

const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const count = (s, re) => (s.match(re) || []).length;
// Forbidden on every proof section: social proof, certification badges, pricing, unsourced statistics.
const FORBIDDEN = /testimonial|trusted by|our customers|customer logo|SOC ?2|GDPR|ISO ?27001|certified|compliant|\bpricing\b|per (?:month|seat)|\d+(?:\.\d+)?x (?:faster|more)|\d+% (?:faster|less|more)|production[- ]ready|real[- ]time feeds?/i;
const money = s => Number(String(s).replace(/[^0-9.]/g, ''));

test('walkthrough constants are exactly the authored fixture rows', async () => {
  const lines = (await readFile('scripts/fixtures/atlas-public-preview.csv', 'utf8')).trim().split('\n').slice(1).map(l => l.split(','));
  assert.equal(lines.length, walkthrough.representations);
  walkthrough.rows.forEach((row, i) => {
    const [key, , lender, kind, amount, share, currency, , hint] = lines[i];
    assert.equal(row.ref, `row ${i + 2}`); assert.equal(row.key, key); assert.equal(row.facility, hint);
    assert.equal(lender, walkthrough.holder); assert.equal(kind, 'outstanding_principal'); assert.equal(currency, 'USD');
    assert.equal(money(row.principal), Number(amount)); assert.equal(Number(row.share), Number(share));
    assert.equal(money(row.contribution), Math.round(Number(amount) * Number(share) * 100) / 100);
  });
  assert.equal(walkthrough.rows.reduce((s, r) => s + money(r.contribution), 0), walkthrough.represented);
  assert.equal(walkthrough.represented - walkthrough.excluded, walkthrough.counted);
  assert.deepEqual([walkthrough.represented, walkthrough.excluded, walkthrough.counted], [159000, 66000, 93000]);
});

test("Atlas's own engine reproduces the walkthrough: 159,000 represented, 66,000 repeated, 93,000 counted once", async () => {
  const {calculateExposure, sha256} = await import('../atlas/src/domain.mjs');
  const {parseUpload} = await import('../atlas/src/ingest.mjs');
  const csv = await readFile('scripts/fixtures/atlas-public-preview.csv');
  const {passages} = await parseUpload({name: walkthrough.file, mime: 'text/csv', contentBase64: csv.toString('base64')});
  // The reviewer decisions recorded by scripts/capture-atlas-product.mjs (accept, position by facility group).
  const records = passages.map((p, i) => { const g = p.fact.sourceKey.endsWith('-b') ? 'b' : 'a'; return {...p.fact, id: 'r' + (i + 1), tenantId: 't', investigationId: 'i', documentId: 'd', versionId: 'v', state: 'reviewed', obligationId: 'preview-obligation-' + g, positionId: 'preview-position-' + g, supersedes: null, revision: 1, review: {actorId: 'synthetic-reviewer', reason: walkthrough.reviewReason}, evidence: {id: 'p' + i, text: p.text, reference: p.reference, page: null, documentHash: sha256(csv.toString('utf8')), passageHash: sha256(p.text), method: p.method}}; });
  const out = calculateExposure({tenantId: 't', investigationId: 'i', lenderId: walkthrough.holder, currency: 'USD', asOf: walkthrough.asOf, authorizedDocumentIds: ['d']}, records);
  assert.deepEqual([out.gross, out.duplicateExclusions, out.countedOnce], ['159000.00', '66000.00', '93000.00']);
  assert.deepEqual(out.trace.map(t => [t.sourceReference, t.treatment, t.contribution]), walkthrough.rows.map(r => [r.ref.replace(' ', ':'), r.treatment, r.contribution.replace(',', '')]));
});

test('1. counted-once flow: three lanes, one repeat with its reason, exact tally and real minus sign', () => {
  const html = renderCountedOnceFlow();
  assert.equal(count(html, /<li class="hp-flow-lane/g), 3);
  assert.equal(count(html, /data-hp-treatment="duplicate-representation"/g), 1);
  assert.match(html, /Repeated representation<\/strong><span>Reviewed into preview-position-a, the position already counted from row 2\./);
  assert.match(text(html), /3 representations 1 excluded 2 counted \$93,000 counted once/);
  assert.match(html, /−USD 66,000\.00/);
  assert.doesNotMatch(text(html), /(?<![\w])-\s?(?:USD|\$)\s?\d/, 'hyphen used as a minus sign');
  assert.match(html, /<p class="hp-sr">Three synthetic source representations were reviewed\. Row 3 repeats the position already counted from row 2, so Atlas excluded its \$66,000\. Rows 2 and 4 count once: \$93,000 of the \$159,000 represented\.<\/p>/);
  assert.match(html, /class="hp-synthetic">Synthetic</);
  assert.match(html, /USD 88,000\.00 × 0\.75 = USD 66,000\.00/);
  assert.match(html, /row 2 · preview-register-a/);
  assert.doesNotMatch(html, FORBIDDEN);
  assert.doesNotMatch(html, /Bramvox|Splendrel|\$502|\$242|\$260/, 'the fictional canonical case stays on /atlas');
});

test('1. Home keeps the #home-exposure-story anchor; /atlas keeps the complete Bramvox story', () => {
  const home = renderHomeTransformation('integrations');
  assert.equal(count(home, /\bid="home-exposure-story"/g), 1);
  assert.ok(home.indexOf('id="home-exposure-story"') < home.indexOf('id="home-working-atlas"'));
  const atlas = renderProductJourney('atlas');
  assert.match(atlas, /data-lv-exposure/); assert.match(atlas, /Bramvox/);
});

import {renderHomeAtlasProof} from '../lib/home-proof.mjs';
import {atlasProofTiles} from '../lib/atlas-product-preview.mjs';

test('4. method strip: typographic sum with the three labels, five steps with their sentences', () => {
  const html = renderHomeAtlasProof();
  assert.match(html, /<section class="hp hp-method" id="home-working-atlas" aria-labelledby="home-working-atlas-title">/);
  assert.match(html, /<p class="hp-sr">\$159,000 in the sources, minus \$66,000 counted twice, equals \$93,000 counted once\.<\/p>/);
  const line = text(html.match(/<p class="hp-sum-line"[\s\S]*?<\/p>/)[0]);
  assert.equal(line, '$159,000 in the sources − $66,000 counted twice = $93,000 counted once');
  assert.deepEqual([...html.matchAll(/data-hp-step="([a-z]+)"/g)].map(m => m[1]), ['import', 'inspect', 'review', 'calculate', 'export']);
  for (const t of atlasProofTiles) assert.ok(html.includes(`<h3>${t.name}</h3><p>${t.text.replaceAll("'", '&#39;')}</p>`), t.id);
  assert.match(html, /Working local prototype · In development/);
  assert.match(html, /Human judgment remains essential/);
  assert.match(html, /Provider-connected AI, scanned-document OCR and broader portfolio models remain future work/);
  assert.match(html, /class="hp-synthetic">Synthetic</);
  assert.deepEqual([...html.matchAll(/\bhref="([^"]+)"/g)].map(m => m[1]), ['/atlas#working-atlas']);
  assert.match(html, />See the working prototype</);
  assert.doesNotMatch(html, /<img\b|<picture\b/, 'the illegible full-app capture moved behind the link');
  assert.doesNotMatch(html, FORBIDDEN);
});

test('4. /atlas keeps the captured-product proof; Home order is flow, proof, vision', () => {
  assert.match(renderProductJourney('atlas'), /class="ap-proof" id="working-atlas"[\s\S]*atlas-workspace-desktop\.png/);
  const home = renderHomeTransformation('integrations');
  const order = ['id="home-exposure-story"', 'id="home-working-atlas"', 'data-cinematic-products'].map(s => home.indexOf(s));
  assert.ok(order.every(i => i >= 0) && order[0] < order[1] && order[1] < order[2], order.join());
});

import {renderActivityLedger, ledgerRows} from '../lib/home-proof.mjs';

test('2. activity ledger: real Atlas event names, labelled derived steps, walkthrough figures', async () => {
  const html = renderActivityLedger();
  const atlasSource = (await Promise.all(['atlas/src/service.mjs', 'atlas/src/phase2-service.mjs'].map(f => readFile(f, 'utf8')))).join('\n');
  for (const r of ledgerRows) {
    if (r.event) assert.ok(atlasSource.includes(`"${r.event}"`), `${r.event} must be an actual Atlas audit action`);
    else assert.ok(r.derived, `${r.action} needs a derived label`);
  }
  assert.deepEqual(ledgerRows.filter(r => !r.event).map(r => r.action), ['Facts extracted', 'Report exported', 'Report replayed · result matches']);
  assert.equal(count(html, /<tr data-hp-cat=/g), 9);
  assert.deepEqual([...new Set(ledgerRows.map(r => r.cat))], ['import', 'review', 'calculate', 'export']);
  assert.equal(count(html, /<th scope="col">/g), 5);
  assert.match(html, /<th scope="col">Time<\/th><th scope="col">Person<\/th><th scope="col">Action<\/th><th scope="col">Record<\/th><th scope="col">Reason<\/th>/);
  assert.match(html, /USD 159,000\.00 represented · USD 93,000\.00 counted once/);
  assert.match(html, /−USD[ \u00a0]66,000\.00/);
  assert.match(html, /row 3 · preview-schedule-a → preview-position-a/);
  assert.match(html, /class="hp-synthetic">Synthetic investigation</);
  assert.match(html, /Synthetic times\./);
  assert.match(html, /data-hp-ledger-filters hidden>/, 'filters only appear once JS can apply them');
  assert.deepEqual([...html.matchAll(/data-hp-filter="([a-z]+)"/g)].map(m => m[1]), ['all', 'import', 'review', 'calculate', 'export']);
  assert.equal(count(html, /<button type="button"/g), 5);
  assert.doesNotMatch(html, /<tr[^>]*\shidden/, 'without JS every row is visible');
  assert.match(html, /href="\/atlas#working-atlas">See Atlas activity history/);
  assert.doesNotMatch(html, FORBIDDEN);
});

test('2. ledger sits directly after the Atlas proof on Home', () => {
  const home = renderHomeTransformation('integrations');
  const proofEnd = home.indexOf('</section>', home.indexOf('id="home-working-atlas"'));
  assert.equal(home.indexOf('<section', proofEnd), home.indexOf('<section class="hp hp-ledger" id="home-activity-ledger"'));
});

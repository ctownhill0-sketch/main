import {siteOrigin} from './helpers/server.mjs';
// Refinement pass, 20 November 2026: product signatures, Home pacing and responsive imagery.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderProductJourney} from '../lib/product-journeys.mjs';
import {renderHomeTransformation} from '../lib/transformation-content.mjs';
import {renderCinematicHomeStory} from '../lib/cinematic-home.mjs';
import {marketingAssets} from '../lib/marketing-assets.mjs';
import {productSignatureMedia, storyVariants, refinementMediaFiles, withResponsiveImages, storySrcset} from '../lib/refinement-media.mjs';
import {renderPlatformProcess} from '../lib/platform-marketing.mjs';
import {aegisAlerts, capitalWaterfall, getMeridianNetwork, nexusLayers, nexusProducts} from '../content/product-samples.mjs';

const sha = b => createHash('sha256').update(b).digest('hex');
const origin = await siteOrigin();
const four = ['nexus', 'aegis', 'strata', 'meridian'];
const firstImg = html => (html.match(/<img[^>]+src="([^"]+)"/) || [])[1];

test('the four products no longer share one page rhythm', () => {
  const signatures = {nexus: 'ps-hero--monument', aegis: 'ps-hero--signal', strata: 'data-ps-cut', meridian: 'ps-hero--horizon'};
  for (const id of four) {
    const html = renderProductJourney(id);
    assert.match(html, new RegExp(signatures[id]), id);
    for (const other of four.filter(o => o !== id)) assert.doesNotMatch(html, new RegExp(signatures[other]), `${id} does not reuse the ${other} composition`);
    assert.doesNotMatch(html, /data-pj-select|pj-photo-essay/, `${id}: shared feature tabs and photo essay are retired`);
    assert.equal((html.match(/id="product-story"/g) || []).length, 1, `${id}: one CTA destination`);
  }
  const heroes = four.map(id => firstImg(renderProductJourney(id)));
  assert.equal(new Set(heroes).size, 4, 'four distinct lead photographs');
});

test('scales-and-gavel photograph and the repeated warm facade are gone from these products', () => {
  for (const id of four) assert.doesNotMatch(renderProductJourney(id), /8f6e5938|c72af580/, id);
  assert.equal(marketingAssets['/__story-asset/ballance/8f6e5938.jpg'], undefined, 'no longer publicly served');
});

test('no forbidden visual vocabulary in the new compositions', () => {
  for (const id of four) {
    const html = renderProductJourney(id);
    assert.doesNotMatch(html, /<svg[^>]*>(?:(?!<\/svg>)[\s\S])*<(?:line|circle)\b/, `${id}: no node-and-connector drawing`);
    assert.doesNotMatch(html, /metallic|cube|hardware render/i, id);
  }
});

test('Aegis queue lists every existing fictional alert and keeps the human boundary', () => {
  const html = renderProductJourney('aegis');
  assert.equal((html.match(/data-ps-alert-row=/g) || []).length, aegisAlerts.length);
  for (const a of aegisAlerts) assert.ok(html.includes(a.name), a.id);
  assert.match(html, /What a person decides/);
  assert.match(html, /Fictional workshop records/);
  assert.match(html, /No monitoring or automated review is running/);
});

test('Strata cross-section shows the toy waterfall exactly, with scenario buttons and no slider', () => {
  const html = renderProductJourney('strata');
  assert.doesNotMatch(html, /type="range"/);
  assert.deepEqual([...html.matchAll(/data-ps-scenario="(\d+)"/g)].map(m => +m[1]), [100, 70, 40]);
  for (const l of capitalWaterfall(30).allocations) assert.ok(html.includes(`${l.recovery} of ${l.units} units recovered`), l.id);
  assert.match(html, /abstract units/);
});

test('Meridian ledger pairs each sample record with what it does not establish', () => {
  const html = renderProductJourney('meridian'), node = getMeridianNetwork('harbor').nodes[0];
  assert.ok(html.includes(node.description) && html.includes(node.gap));
  assert.match(html, /Role labels are not blockchain addresses/);
});

test('Nexus elevation is driven by the declared conceptual layers and keeps APIs planned', () => {
  const html = renderProductJourney('nexus');
  assert.equal((html.match(/data-ps-course=/g) || []).length, nexusLayers.length);
  assert.equal((html.match(/data-ps-product=/g) || []).length, nexusProducts.length);
  assert.match(html, /No layer, public API or integration exists today/);
  assert.doesNotMatch(html, /What a shared/, 'the duplicated three-principle study is merged into the colonnade');
});

test('Home: retired sections leave no copy behind, and their links survive in the closing panel', () => {
  assert.equal(renderHomeTransformation('reviews'), '');
  assert.equal(renderHomeTransformation('pricing'), '');
  const closing = renderCinematicHomeStory('closing');
  assert.match(closing, /href="\/company\/design-partnerships"/);
  assert.match(closing, /href="\/company\/vision"/);
  assert.match(closing, /href="\/contact"/);
  assert.doesNotMatch(renderCinematicHomeStory('trust'), /c72af580/, 'the warm facade now appears once on Home (closing)');
  assert.doesNotMatch(renderCinematicHomeStory('products'), /36ed3f58|70b82966|ae347d84/);
});

test('refinement media is an exact allowlist of hashed derivatives of unchanged sources', async () => {
  const entries = Object.entries(refinementMediaFiles);
  // Sanity cap on the allowlist size (raised from 80 on 1 Dec 2026 for the Home sector-tab photographs).
  assert.ok(entries.length > 10 && entries.length < 100);
  for (const m of Object.values(productSignatureMedia)) {
    assert.equal(sha(await readFile(m.source)), m.sourceSha256, m.source);
    assert.ok(m.alt.length > 12 && /confirm the underlying stock-photo licence/.test(m.licence));
    for (const r of m.renditions) {
      assert.equal(sha(await readFile(r.file)), r.sha256, r.file);
      assert.ok(r.bytes < 720_000 && r.width <= 2400, `${r.file} ${r.bytes}`);
    }
  }
  for (const [src, v] of Object.entries(storyVariants)) {
    assert.equal(marketingAssets[src], v.source, src);
    for (const x of v.variants) {assert.equal(sha(await readFile(x.file)), x.sha256); assert.ok(x.bytes < v.originalBytes, `${x.file} is smaller than its original`);}
  }
});

test('responsive injection adds srcset only to allowlisted story photographs without one', () => {
  const src = Object.keys(storyVariants)[0];
  const out = withResponsiveImages(`<img src="${src}" alt="a">`);
  assert.match(out, /srcset="\/media\/r\/[^"]+ 800w, \/media\/r\/[^"]+ 1200w, \/__story-asset\/[^"]+ \d+w"/);
  assert.match(out, /sizes="/);
  const kept = `<img src="${src}" srcset="x 1w" alt="a">`;
  assert.equal(withResponsiveImages(kept), kept);
  assert.equal(withResponsiveImages('<img src="/library-media/x.jpg" alt="a">'), '<img src="/library-media/x.jpg" alt="a">');
});

test('workflow stages carry their srcset so the image swap cannot show a stale stage', () => {
  const data = JSON.parse(renderPlatformProcess().match(/data-platform-process-data>([\s\S]*?)<\/script>/)[1]);
  for (const step of data) assert.equal(step.srcset, storySrcset(step.src), step.name);
  assert.ok(data.every(step => step.srcset.includes(step.src)));
});

test('server delivers allowlisted refinement media only', async () => {
  const [url] = Object.keys(refinementMediaFiles);
  const ok = await fetch(origin + url);
  assert.equal(ok.status, 200); assert.equal(ok.headers.get('content-type'), 'image/jpeg');
  assert.equal((await fetch(origin + '/media/r/unknown.jpg')).status, 404);
  assert.equal((await fetch(origin + '/media/r/../../package.json')).status, 404);
  const page = await (await fetch(origin + '/products/aegis')).text();
  assert.match(page, /runtime\/product-signatures\.js/);
  assert.doesNotMatch(await (await fetch(origin + '/products/meridian')).text(), /strand-atmosphere\.js/, 'no unused WebGL bundle on Meridian');
});

// Found in the 20 Nov audit: runtime/branding.js replaced the authored alt text of images served
// as /media/r/ renditions with a generic template disclaimer (its allowlist predated those paths).
test('authored alt text survives the branding script on responsive renditions', async () => {
  const {chromium} = await import('@playwright/test');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 900}});
    for (const route of ['/products/relay', '/products/signet', '/products/aegis', '/company', '/']) {
      await page.goto(origin + route, {waitUntil: 'load'});
      await page.waitForTimeout(900);
      const bad = await page.evaluate(() => [...document.images].filter(i => /\/media\/r\//.test(i.currentSrc) && /Illustrative template artwork/.test(i.alt)).map(i => i.currentSrc));
      assert.deepEqual(bad, [], route);
    }
  } finally { await browser.close(); }
});

test('Atlas investigation keeps supplied, computed and missing apart, and never combines the cases', async () => {
  const {renderAtlasInvestigation, investigations, investigationCsv} = await import('../lib/atlas-investigation.mjs');
  const {cases} = await import('../content/atlas-cases.mjs');
  const b = investigations.bramvox, s = investigations.splendrel;
  assert.equal(b.calculation.result, '$' + (cases.bramvox.everyPath - cases.bramvox.duplicates).toFixed(1) + 'm');
  assert.equal(b.calculation.reconciles, true);
  assert.equal(s.calculation.reconciles, null, 'no Splendrel calculation is performed');
  const html = renderAtlasInvestigation();
  const implied = (cases.splendrel.connectedExposure / (cases.splendrel.illustrativeFundShare / 100)).toFixed(1);
  assert.doesNotMatch(html, new RegExp(implied.replace('.', '\\.')), 'the fund denominator is never derived');
  const bvxBlock = html.slice(html.indexOf('data-ai-case="bramvox"'), html.indexOf('data-ai-case="splendrel"'));
  assert.doesNotMatch(bvxBlock, /Splendrel|\$116\.0m|21\.62%/, 'Bramvox case contains no Splendrel figures');
  assert.match(html, /id="reconciliation"/, 'incoming /atlas#reconciliation links keep their target');
  for (const id of ['bramvox', 'splendrel']) {const csv = investigationCsv(id); assert.match(csv, /Not supplied/); assert.match(csv, /Local only; not transmitted/);}
  assert.equal(renderProductJourney('atlas').includes('data-axon-correct'), false, 'the repeated Axon counting scene is retired from /atlas');
});

test('Signet identity record uses the existing fictional profiles and invents no identifier', async () => {
  const {signetProfiles} = await import('../content/workflow-samples.mjs');
  const html = renderProductJourney('signet');
  assert.match(html, /class="ps-record" id="product-story"/);
  for (const p of signetProfiles) {assert.ok(html.includes(p.name)); for (const d of p.documents) assert.ok(html.includes(d.label), d.label);}
  assert.equal((html.match(/No official identifier supplied/g) || []).length, signetProfiles.length);
  assert.doesNotMatch(html, /data-pj-select|e602e853/);
});

test('briefing validation is ready for a future endpoint and is not wired to any route', async () => {
  const {validateBriefingRequest, BRIEFING_LIMITS} = await import('../lib/briefing-request.mjs');
  const good = {name: ' Ada  Analyst ', email: 'ada@example.org', organization: 'Example Fund', role: '', topic: 'Atlas development', details: 'How would Atlas treat repeated exposure paths?'};
  const ok = validateBriefingRequest(good);
  assert.equal(ok.ok, true); assert.equal(ok.value.name, 'Ada Analyst');
  assert.equal(validateBriefingRequest({...good, website: 'http://spam'}).spam, true);
  assert.ok(validateBriefingRequest({...good, email: 'not-an-email'}).errors.email);
  assert.ok(validateBriefingRequest({...good, topic: 'Wire transfer'}).errors.topic);
  assert.ok(validateBriefingRequest({...good, details: 'Card 4111 1111 1111 1111 please'}).errors.details);
  assert.ok(validateBriefingRequest({...good, details: 'x'.repeat(BRIEFING_LIMITS.details[1] + 1)}).errors.details);
  assert.equal(validateBriefingRequest({...good, details: 'Line one\u0007\r\nline two is long enough'}).value.details, 'Line one\nline two is long enough');
  // The form's own limits match the validator's.
  const {renderPage} = await import('../lib/public-site.mjs');
  const form = renderPage('/contact');
  for (const [field, [, max]] of Object.entries(BRIEFING_LIMITS)) if (form.includes(`name="${field}"`)) assert.match(form, new RegExp(`name="${field}"[^>]*maxlength="${max}"`), field);
  // Nothing imports it into the server or the browser yet: delivery stays unconfigured.
  const {readFile} = await import('node:fs/promises');
  for (const f of ['server.mjs', 'runtime/public-site.js', 'lib/public-site.mjs']) assert.doesNotMatch(await readFile(f, 'utf8'), /briefing-request\.mjs/, f);
});

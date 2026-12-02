import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {escape as e} from '../lib/html.mjs';
import {renderAnalystRoleCards} from '../lib/analyst-role-cards.mjs';
import {analystMarketingCopy, renderAnalystMarketingStory} from '../lib/analyst-marketing-story.mjs';
import {renderHomeTransformation} from '../lib/transformation-content.mjs';
import {renderProductJourney} from '../lib/product-journeys.mjs';
import {refinementMediaFiles, productSignatureMedia} from '../lib/refinement-media.mjs';
import {homeBlockMedia} from '../lib/home-blocks-media.data.mjs';
import {workforceRoles} from '../content/workflow-samples.mjs';

const html = renderAnalystRoleCards();
const cardOf = id => html.slice(html.indexOf(`data-arc-role="${id}"`), html.indexOf('</article>', html.indexOf(`data-arc-role="${id}"`)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('Home shows the five authored analyst directions as cards, each with its full question, scope and human boundary', () => {
  assert.deepEqual([...html.matchAll(/data-arc-role="([a-z]+)"/g)].map(m => m[1]), workforceRoles.map(r => r.id));
  for (const role of workforceRoles) {
    const card = cardOf(role.id), copy = analystMarketingCopy[role.id];
    assert.ok(card.includes(`>${e(role.short)}.</h3>`), role.id);
    assert.ok(card.includes(e(copy.sentence)), role.id + ' sentence');
    for (const step of copy.steps) assert.ok(card.includes(`<li>${e(step)}</li>`), step);
    for (const value of [role.tasks[0].question, role.scope, role.boundary]) assert.ok(card.includes(e(value)), `${role.id}: ${value.slice(0, 30)}`);
    for (const label of ['Starts from', 'Works within', 'Stays with people']) assert.ok(card.includes(`<dt>${label}</dt>`), label);
  }
});

test('the cards keep the honest maturity statement and never claim a running agent', () => {
  assert.match(html, /Illustrative preview · Future capability · Human review remains central\./);
  assert.equal((html.match(/AI Analyst<\/p>/g) || []).length, 5);
  assert.doesNotMatch(html, /live autonomous|messages sent|running now|<script\b|<form\b|<input\b|https?:/i);
  assert.deepEqual([...html.matchAll(/\bhref="([^"]+)"/g)].map(m => m[1]), ['/products/ai-workforce#analyst-story']);
});

test('details are native, closed by default, keyboard reachable and announce which analyst they describe', () => {
  assert.equal((html.match(/<details class="arc-more">/g) || []).length, 5);
  assert.doesNotMatch(html, /<details[^>]*\sopen\b/);
  for (const role of workforceRoles) assert.ok(cardOf(role.id).includes(`<span class="arc-sr"> for the ${e(role.name)}</span>`), role.id);
  assert.match(html, /<section class="arc" id="home-analyst-roles" data-analyst-role-cards aria-labelledby="arc-title">/);
  assert.equal((html.match(/<h2\b/g) || []).length, 1);
  assert.equal((html.match(/<h3 id="arc-[a-z]+-title">/g) || []).length, 5);
  // <dl> holds only <div> groups (valid HTML), inside the overlay panel.
  for (const dl of html.match(/<dl>[\s\S]*?<\/dl>/g)) assert.doesNotMatch(dl.replace(/<div><dt>[^<]+<\/dt><dd>[^<]*<\/dd><\/div>/g, ''), /<(?!\/?dl>)/);
});

test('each card photograph is an architecture-only, allowlisted, hashed derivative with descriptive alt text', async () => {
  const imgs = [...html.matchAll(/<img class="arc-photo"[^>]*>/g)].map(m => m[0]);
  assert.equal(imgs.length, 5);
  for (const [i, role] of workforceRoles.entries()) {
    const m = productSignatureMedia[`analyst-${role.id}`];
    assert.ok(m && homeBlockMedia[`analyst-${role.id}`], role.id);
    assert.ok(imgs[i].includes(`alt="${e(m.alt)}"`), role.id);
    assert.doesNotMatch(m.alt, /\b(man|woman|person|people|analyst|portrait|face)\b/i, 'no person is presented as an analyst');
    assert.match(imgs[i], /loading="lazy"/);
    for (const url of imgs[i].match(/\/media\/r\/[a-z0-9-]+\.jpg/g)) assert.ok(refinementMediaFiles[url], url);
  }
  for (const m of Object.values(homeBlockMedia)) {
    assert.equal(sha(await readFile(m.source)), m.sourceSha256, m.source);
    for (const r of m.renditions) { assert.equal(sha(await readFile(r.file)), r.sha256, r.file); assert.ok(r.bytes < 200_000, r.file); }
  }
  // Photographs are new to the site: none repeats an existing signature or story photograph source.
  const others = Object.entries(productSignatureMedia).filter(([k]) => !homeBlockMedia[k]).map(([, m]) => m.source.split('/').pop());
  for (const m of Object.values(homeBlockMedia)) assert.ok(!others.includes(m.source.split('/').pop()), m.source);
});

test('Home uses the cards while AI Workforce keeps its interactive analyst workspace', () => {
  const home = renderHomeTransformation('about');
  assert.match(home, /data-analyst-role-cards/);
  assert.doesNotMatch(home, /data-analyst-marketing-story|role="tablist"/);
  const workforce = renderProductJourney('ai-workforce');
  assert.match(workforce, /data-analyst-marketing-story/);
  assert.match(workforce, /id="analyst-story"/);
  assert.doesNotMatch(workforce, /data-analyst-role-cards/);
  assert.ok(renderAnalystMarketingStory({workspace: true}).includes('ams-story--workspace'));
});

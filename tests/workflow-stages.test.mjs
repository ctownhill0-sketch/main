import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPlatformProcess, platformProcessSteps} from '../lib/platform-marketing.mjs';
import {cases} from '../content/atlas-cases.mjs';

// Visual/motion pass (19 Nov 2026): each workflow stage changes headline, copy, photograph,
// a four-segment progress strip and an evidence overlay on the visual. Reconcile carries the
// canonical Bramvox arithmetic; Review states what is unresolved and who decides. No nodes.
const money = n => '$' + n.toFixed(1) + 'm';

test('every stage carries its own evidence for the visual', () => {
  assert.equal(platformProcessSteps.length, 4);
  for (const s of platformProcessSteps) assert.ok(Array.isArray(s.evidence) && s.evidence.length >= 2 && s.evidence.every(t => typeof t === 'string' && t.length > 3), s.name);
});

test('Reconcile shows the canonical Bramvox figures; Review shows uncertainty and the human boundary', () => {
  const b = cases.bramvox, reconcile = platformProcessSteps.find(s => s.name === 'Reconcile').evidence.join(' ');
  for (const v of [b.everyPath, b.duplicates, b.countedOnce]) assert.ok(reconcile.includes(money(v)), money(v));
  assert.equal(b.everyPath - b.duplicates, b.countedOnce);
  const review = platformProcessSteps.find(s => s.name === 'Review').evidence.join(' ');
  assert.match(review, /not supplied/i); assert.match(review, /person|reviewer/i);
});

test('rendered workflow has a four-segment progress strip and the first stage evidence', () => {
  const html = renderPlatformProcess();
  assert.equal((html.match(/data-platform-progress-segment/g) || []).length, 4);
  assert.match(html, /data-platform-progress-segment="0"[^>]*class="is-active"/);
  assert.match(html, /data-platform-evidence/);
  for (const t of platformProcessSteps[0].evidence) assert.ok(html.includes(t), t);
  assert.doesNotMatch(html, /<svg[^>]*class="[^"]*(?:node|edge|graph)/i);
});

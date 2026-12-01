import test from 'node:test';
import assert from 'node:assert/strict';
import {renderProductJourney} from '../lib/product-journeys.mjs';
import {relayInstruction, relayPhases} from '../content/workflow-samples.mjs';
import {escape as e} from '../lib/html.mjs';

// 19 Nov 2026: Relay stops repeating the homepage four-step workflow. Its #product-story is
// an exception story: Ordina problem/resolution statement, an Ayro/Sightline-style record
// built only from the authored relayInstruction, and an Orchid-style phase strip.
const page = renderProductJourney('relay');
const story = page.slice(page.indexOf('data-relay-exception'), page.indexOf('</section>', page.indexOf('data-relay-exception')));

test('Relay no longer duplicates the homepage workflow', () => {
  assert.doesNotMatch(page, /data-platform-process/);
  assert.match(page, /<section[^>]+id="product-story"[^>]+data-relay-exception/);
});

test('exception record is built only from the authored synthetic instruction', () => {
  for (const text of [relayInstruction.reference, relayInstruction.purpose, relayInstruction.dependency, relayInstruction.settlement, relayInstruction.sender, relayInstruction.recipient, ...relayInstruction.records.map(r => r.label)])
    assert.ok(story.includes(e(text)), text);
  assert.match(story, /Synthetic workshop record/);
  const claims = story.replace(/<p class="rx-boundary">.*?<\/p>/, '');
  assert.doesNotMatch(claims, /\$\d|approved for execution|settled|transmitted/i, 'no affirmative execution claims');
  assert.match(story, /<p class="rx-boundary">[^<]*Nothing is approved for execution, transmitted or settled\./, 'explicit boundary disclaimer');
});

test('phase strip shows every authored phase with the exception as the current step', () => {
  const steps = story.match(/data-relay-phase="([a-z]+)"/g).map(s => s.split('"')[1]);
  assert.deepEqual(steps, relayPhases);
  assert.match(story, /data-relay-phase="exception"[^>]*aria-current="step"/);
});

test('resolution statement is fully present as text for every reader', () => {
  assert.match(story, /data-relay-reveal/);
  assert.match(story.replace(/<[^>]+>/g, ''), /keeping the issue, its context, the evidence and the review requirement together/);
});

test('Relay keeps its local review moment but drops the smartphone and repeated fin imagery', () => {
  assert.match(page, /data-vectura-review/);
  assert.doesNotMatch(page, /9dcb4cf0|c72af580/);
});

test('Relay hero uses a photograph large enough for its frame', () => {
  assert.match(page, /pj-hero-image[\s\S]*?src="\/__story-asset\/augment\/1f3a9eb4\.jpg"/);
});

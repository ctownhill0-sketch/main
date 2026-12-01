import test from 'node:test';
import assert from 'node:assert/strict';
import {renderLateralExposureStory, bramvoxBasis} from '../lib/lateral-vectura.mjs';
import {cases} from '../content/atlas-cases.mjs';

// 19 Nov 2026: chapter 3 ("Review the evidence") shows an Orchid-adapted basis check
// (typed verdict rows with reference chips) instead of a generic laptop photograph.
const story = renderLateralExposureStory();
const card = story.slice(story.indexOf('data-basis-check'), story.indexOf('</figure>', story.indexOf('data-basis-check')));

test('evidence chapter renders the basis check instead of a stock photograph', () => {
  assert.ok(card.length > 0, 'basis check present');
  assert.doesNotMatch(story, /d360fd57/);
  for (const text of ['$502.0m', '$242.0m', '$260.0m', 'Reconciles', 'Not supplied', 'Open for review']) assert.ok(card.includes(text), text);
  assert.doesNotMatch(card, /Splendrel|116\.0|21\.62/, 'Splendrel stays separate');
});

test('reconciliation status is computed from the canonical aggregate, not asserted', () => {
  const b = cases.bramvox;
  assert.equal(bramvoxBasis.reconciles, b.everyPath - b.duplicates === b.countedOnce);
  assert.equal(bramvoxBasis.reconciles, true);
  assert.deepEqual(bramvoxBasis.supplied.map(r => r.value), [502, 242, 260]);
});

test('basis export contains only supplied figures and explicit gaps', () => {
  // A Blob download from a button (the Contact page pattern): data: URL downloads are
  // blocked in Chromium and a site-wide link handler cancels anchor clicks.
  const btn = card.match(/<button type="button" class="lv-basis-export" data-basis-export="bramvox-basis\.csv" data-basis-csv="([^"]+)" hidden>/);
  assert.ok(btn, 'progressively enhanced CSV export button');
  const csv = decodeURIComponent(btn[1]);
  assert.match(csv, /^item,value_usd_million,status,source/);
  assert.match(csv, /Every path,502\.0,Supplied/);
  assert.match(csv, /Excluded duplicates,242\.0,Supplied/);
  assert.match(csv, /Counted once,260\.0,Supplied/);
  assert.match(csv, /Path-level records,,Not supplied/);
  assert.match(csv, /Source documents,,Not supplied/);
  assert.match(csv, /Fictional illustration/);
});

test('compact Home story carries the same basis check', () => {
  assert.match(renderLateralExposureStory({compact: true}), /data-basis-check/);
});

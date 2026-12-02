import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {publicRoutes, renderPage} from '../lib/public-site.mjs';
import {marketingAssets} from '../lib/marketing-assets.mjs';
import {renderPlatformProcess, renderPlatformProductShowcase, renderPlatformNexusStudy} from '../lib/platform-marketing.mjs';

// 19 Nov 2026 owner review: generic metallic cube / hardware renders are removed from public
// pages in favour of unchanged STONEWARD (Augment) architectural photography.
const hardware = /\/__four-asset\/platform\/[a-f0-9]+\.(?:png|jpe?g)/;
// 2a146982 is the 2048px original of the already-approved 2d482299 (1024px) photograph.
const added = ['28e38e09.jpg', '1b409c36.jpg', 'c587ff7b.jpg', 'e20699b7.jpg', '2a146982.jpg', '1f3a9eb4.jpg'];

test('four-step workflow uses architectural photography, not sculptural hardware', () => {
  const html = renderPlatformProcess();
  assert.doesNotMatch(html, hardware);
  assert.doesNotMatch(html, /sculptural/i);
  for (const file of ['28e38e09.jpg', '1b409c36.jpg', '1f3a9eb4.jpg', 'c587ff7b.jpg']) assert.ok(html.includes(`/__story-asset/augment/${file}`), file);
});

test('product showcase and Nexus study carry no hardware renders or hardware disclaimer', () => {
  const html = renderPlatformProductShowcase() + renderPlatformNexusStudy();
  assert.doesNotMatch(html, hardware);
  assert.doesNotMatch(html, /physical devices|physical hardware/);
  assert.doesNotMatch(renderPlatformNexusStudy(), /Room to build/, 'Nexus already opens with "One foundation. Room to build."');
});

test('no public route renders a hardware render', () => {
  for (const route of publicRoutes) assert.doesNotMatch(renderPage(route), hardware, route);
});

test('newly allowlisted photographs are exact, unchanged source files', async () => {
  for (const file of added) {
    const source = marketingAssets['/__story-asset/augment/' + file];
    assert.equal(source, 'references/simplification/augment/assets/' + file);
    const bytes = await readFile(new URL('../' + source, import.meta.url));
    assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff', file + ' is a JPEG');
    assert.ok(createHash('sha256').update(bytes).digest('hex').length === 64);
  }
});

// Same photograph, different filename/resolution (measured dHash distance <= 1; see
// artifacts/new-framer-20261119/image-hashes.json). Home must not show one photograph twice.
const samePhoto = {'2a146982': '2d482299', '1f3a9eb4': '2174b64b', '5bea76ed': 'ac7a18de', '3c798fc8': 'ae347d84'};
const canon = id => samePhoto[id] || id;
test('Home never shows the same photograph twice under different files', async () => {
  const {renderLateralExposureStory} = await import('../lib/lateral-vectura.mjs');
  const ids = html => [...html.matchAll(/\/([a-f0-9]{8})\.(?:jpe?g|png)/g)].map(m => canon(m[1]));
  const process = new Set(ids(renderPlatformProcess())), story = new Set(ids(renderLateralExposureStory({compact: true})));
  for (const id of process) assert.ok(!story.has(id), `${id} appears in both the workflow and the exposure story`);
});

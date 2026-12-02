import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {publicRoutes, renderPage} from '../lib/public-site.mjs';
import {marketingAssets} from '../lib/marketing-assets.mjs';
import {editorialAssets} from '../lib/editorial-pages.mjs';

// Visual/motion pass (19 Nov 2026): three 1024px photographs were rendered up to 1187px wide
// (upscaled, soft) on 3-5 routes each, and two of them were also served under a second URL
// with identical bytes. The project already holds 2048px originals of the same photographs
// (dHash distance 0, same 16:9 frame); public pages use those instead.
const low = /\/(?:__story-asset\/augment|template-assets\/five-new\/lateral)\/(?:ac7a18de|2d482299|2174b64b)\.jpg/;

test('no public route uses the 1024px versions as an image src or via the duplicate URLs', () => {
  const lowSrc = /src="\/(?:__story-asset\/augment|template-assets\/five-new\/lateral)\/(?:ac7a18de|2d482299|2174b64b)\.jpg"/;
  const dup = /\/template-assets\/five-new\/lateral\/(?:ac7a18de|2d482299)\.jpg/;
  for (const route of publicRoutes) {const html = renderPage(route); assert.doesNotMatch(html, lowSrc, route); assert.doesNotMatch(html, dup, route);}
});

// The 1024px originals return as responsive candidates so phones avoid the 2048px files.
test('the 2048px photographs are served responsively with their 1024px originals', () => {
  for (const route of ['/company', '/company/design-partnerships', '/company/principles', '/solutions/insurance', '/atlas']) {
    const html = renderPage(route);
    const img = html.match(/<img[^>]+src="\/__story-asset\/augment\/(?:5bea76ed|2a146982|1f3a9eb4)\.jpg"[^>]*>/);
    assert.ok(img, route);
    assert.match(img[0], /srcset="\/__story-asset\/augment\/(?:ac7a18de|2d482299|2174b64b)\.jpg 1024w, \/__story-asset\/augment\/(?:5bea76ed|2a146982|1f3a9eb4)\.jpg 2048w"/, route);
    assert.match(img[0], /sizes="[^"]+"/, route);
  }
});

test('the 2048px originals are allowlisted, unchanged source files', () => {
  for (const id of ['5bea76ed', '2a146982', '1f3a9eb4']) assert.equal(marketingAssets[`/__story-asset/augment/${id}.jpg`], `references/simplification/augment/assets/${id}.jpg`);
  for (const a of editorialAssets) assert.doesNotMatch(a.file, /ac7a18de|2d482299|2174b64b/);
});

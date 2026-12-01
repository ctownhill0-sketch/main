import test from 'node:test';
import assert from 'node:assert/strict';
import {renderMarketingClose, closingVariants} from '../lib/product-marketing.mjs';
import {renderProductJourney} from '../lib/product-journeys.mjs';
import {marketingAssets} from '../lib/marketing-assets.mjs';

// 19 Nov 2026: the shared closing section becomes a contained panel (adapted from Pixkit
// components/call-to-action) with a per-product photograph and heading, replacing one
// identical text-only band with an empty right half on every product page.
const products = ['atlas', 'meridian', 'aegis', 'strata', 'signet', 'relay', 'nexus', 'ai-workforce'];
const imageOf = html => (html.match(/<img[^>]+src="([^"]+)"/) || [])[1];

test('every product closes with a contained panel and an allowlisted photograph', () => {
  for (const id of products) {
    const html = renderMarketingClose(id);
    assert.match(html, /class="mp-close mp-close--panel"/, id);
    const src = imageOf(html);
    assert.ok(src && marketingAssets[src], `${id}: ${src} must be an allowlisted story asset`);
    assert.match(html, /alt="[^"]{8,}"/, `${id} has descriptive alt text`);
  }
});

test('closing photographs and headings are not one repeated composition', () => {
  const headings = products.map(id => renderMarketingClose(id).match(/<h2>(.*?)<\/h2>/)[1]);
  assert.equal(new Set(headings).size, products.length, 'each product has its own closing heading');
  const counts = {};
  for (const id of products) counts[imageOf(renderMarketingClose(id))] = (counts[imageOf(renderMarketingClose(id))] || 0) + 1;
  for (const [src, n] of Object.entries(counts)) assert.ok(n <= 2, `${src} closes ${n} product pages`);
});

test('a closing photograph never repeats an image already shown on the same product page', () => {
  for (const id of products) {
    const page = renderProductJourney(id), src = imageOf(renderMarketingClose(id));
    // Count rendered images (src attributes); a responsive srcset repeats the URL in the same <img>.
    assert.equal(page.split(`src="${src}"`).length - 1, 1, `${id}: ${src} appears elsewhere on the page`);
  }
});

test('closing keeps truthful actions and Atlas keeps its briefing call', () => {
  assert.match(renderMarketingClose('atlas'), /A clearer view starts with a question\./);
  assert.match(renderMarketingClose('atlas'), /href="\/contact"/);
  for (const id of products.filter(p => p !== 'atlas')) assert.match(renderMarketingClose(id), /href="\/atlas"[^>]*>Explore Atlas/, id);
  assert.equal(Object.keys(closingVariants).length, products.length);
});

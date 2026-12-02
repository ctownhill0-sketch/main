import {siteOrigin} from './helpers/server.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {libraryMedia} from '../lib/library-media.mjs';
import {renderArticleImage} from '../lib/transformation-content.mjs';
import {renderProductJourney} from '../lib/product-journeys.mjs';

// 27-library milestone (19 Nov 2026): a few unused, high-quality owned photographs (Verkas,
// Focusbrand) replace the most repeated architecture. Only optimised derivatives of the
// selected files ship; every entry records its exact source file and hashes.
const sha = b => createHash('sha256').update(b).digest('hex');
const origin = await siteOrigin();

test('library media is an exact allowlist of optimised derivatives with provenance', async () => {
  const entries = Object.entries(libraryMedia);
  assert.ok(entries.length >= 5 && entries.length <= 12, 'only a few selected photographs (no bulk import)');
  for (const [url, m] of entries) {
    assert.match(url, /^\/library-media\/[a-z]+-[a-f0-9]{8}\.jpg$/);
    assert.match(m.file, /^media\/library-20261119\/[a-z]+-[a-f0-9]{8}\.jpg$/);
    assert.match(m.source, /^references\/(?:simplification|four-template)\/[a-z]+\/assets\/[a-f0-9]{8}\.(?:jpe?g|png)$/);
    const bytes = await readFile(m.file); assert.equal(sha(bytes), m.sha256, url);
    assert.equal(sha(await readFile(m.source)), m.sourceSha256, `${url} source unchanged`);
    assert.ok(bytes.length <= 700_000, `${url} is ${bytes.length} bytes`);
    // Orientation-neutral: long side <= 2400px; short side >= 900px (>= 1.75x the smallest frames;
    // never upscaled beyond the source - accrue-79fe0d98's source is 1218x948).
    assert.ok(Math.max(m.width, m.height) <= 2400 && Math.max(m.width, m.height) >= 1200 && Math.min(m.width, m.height) >= 900, `${url} ${m.width}x${m.height}`);
    assert.ok(m.alt.length > 12 && m.licence, `${url} alt + licence note`);
  }
});

test('articles, Strata and Nexus no longer reuse the most repeated architecture', () => {
  for (const slug of ['one-obligation-many-paths', 'identity-before-relationship', 'evidence-with-the-conclusion']) {
    const html = renderArticleImage(slug);
    assert.match(html, /src="\/library-media\//, slug);
    assert.doesNotMatch(html, /70b82966|ae347d84|36ed3f58/, slug);
  }
  assert.doesNotMatch(renderProductJourney('strata'), /c72af580/);
  const nexus = renderProductJourney('nexus');
  assert.ok((nexus.match(/70b82966/g) || []).length === 0, 'Nexus essay no longer uses 70b82966');
});

test('server delivers allowlisted library media and refuses anything else', async () => {
  const [url] = Object.keys(libraryMedia);
  const ok = await fetch(origin + url);
  assert.equal(ok.status, 200); assert.equal(ok.headers.get('content-type'), 'image/jpeg');
  assert.equal((await fetch(origin + '/library-media/verkas-00000000.jpg')).status, 404);
  assert.equal((await fetch(origin + '/library-media/../package.json')).status, 404);
});

// Visual/motion pass: industry stories and Signet drop generic stock people (two people at a
// monitor, people reviewing a report, a person walking, a stock document-review scene).
test('industry stories and Signet use distinct owned photography, not stock people', async () => {
  const {renderAccrueIndustryStory, renderAccrueDocumentStory} = await import('../lib/accrue-marketing.mjs');
  const people = /08e3d026|8c6c8fb6|db8c4188|e602e853/;
  const srcs = {};
  for (const id of ['investment-banking', 'asset-management', 'private-equity', 'corporate-finance']) {
    const html = renderAccrueIndustryStory(id);
    assert.doesNotMatch(html, people, id);
    srcs[id] = html.match(/<img src="([^"]+)"/)[1];
    assert.match(srcs[id], /^\/library-media\//, id);
  }
  assert.equal(new Set(Object.values(srcs)).size, 4, 'four distinct photographs');
  assert.doesNotMatch(renderAccrueDocumentStory({context: 'signet'}), people);
  assert.doesNotMatch(renderProductJourney('signet'), people);
});

// Visual/motion pass: two Accrue photographs shipped as PNG (1.37 MB and 476 KB) for ~512px
// frames; industry pages now use JPEG derivatives of the same photographs.
test('industry stories no longer ship heavyweight PNG photographs', async () => {
  const {renderAccrueIndustryStory} = await import('../lib/accrue-marketing.mjs');
  for (const id of ['private-credit', 'insurance', 'sports-finance', 'digital-assets']) {
    const html = renderAccrueIndustryStory(id);
    assert.doesNotMatch(html, /__four-asset\/accrue\/(?:08d8ac20|79fe0d98)\.png/, id);
    const src = html.match(/<img src="([^"]+)"/)[1];
    assert.ok(libraryMedia[src] && libraryMedia[src].bytes < 260_000, `${id}: ${src}`);
  }
});

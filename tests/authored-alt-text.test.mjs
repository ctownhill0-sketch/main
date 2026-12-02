import {siteOrigin} from './helpers/server.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {libraryMedia} from '../lib/library-media.mjs';

// Visual/motion pass (19 Nov 2026): runtime/branding.js replaced the alt text of every image
// outside two legacy paths with a generic template disclaimer, wiping the authored,
// descriptive alt text of native modules (/template-assets/, /library-media/).
const origin = await siteOrigin();

test('authored alt text survives the branding script on native modules', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(origin + '/insights/one-obligation-many-paths');
    await page.waitForTimeout(400);
    const hero = await page.locator('.tr-article-hero img').getAttribute('alt');
    assert.equal(hero, libraryMedia['/library-media/verkas-45388331.jpg'].alt);
    await page.goto(origin + '/atlas');
    await page.waitForTimeout(400);
    // The exposure story's chapter photographs (now served from /__story-asset/ at 2048px).
    const lateral = await page.locator('#product-story .lv-story-art > img').first().getAttribute('alt');
    assert.doesNotMatch(lateral, /Illustrative template artwork/);
    assert.ok(lateral.length > 10);
  } finally { await browser.close(); }
});

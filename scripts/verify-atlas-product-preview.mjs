/** Real public-page evidence for the working-product bridge. No private workspace is opened. */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit, expect } from '@playwright/test';

const args = process.argv.slice(2);
function argument(name, fallback) {
  const at = args.indexOf(name);
  if (at < 0) return fallback;
  if (!args[at + 1] || args[at + 1].startsWith('--')) throw Error(`${name} requires a value.`);
  return args[at + 1];
}
for (const value of args.filter(value => value.startsWith('--')))
  if (!['--base', '--out', '--engines'].includes(value)) throw Error(`Unknown argument ${value}.`);
const suppliedBase = argument('--base', 'http://127.0.0.1:3000');
const base = new URL(/^\d+$/.test(suppliedBase) ? `http://127.0.0.1:${suppliedBase}` : suppliedBase).origin;
const output = path.resolve(argument('--out', `artifacts/product-integration-20261129/public-preview-${Date.now()}`));
const engines = argument('--engines', 'chromium,webkit').split(',');
assert.ok(engines.length && new Set(engines).size === engines.length && engines.every(name => ['chromium', 'webkit'].includes(name)), '--engines must contain chromium and/or webkit.');
const widths = [1440, 1024, 768, 390, 375];
// 1 Dec 2026: Home's proof became the typographic sum and method strip (lib/home-proof.mjs), verified by
// scripts/verify-homepage-proof-sections.mjs; the captured-product proof is verified on /atlas.
const routes = [{ path: '/atlas', name: 'atlas', id: 'working-atlas', cta: '/company/design-partnerships' }];
await mkdir(output, { recursive: false });
const report = {
  base, output, started: new Date().toISOString(), engines, widths, expectedViews: engines.length * widths.length * routes.length,
  views: [], engineFailures: [], complete: false,
  limitations: [
    'Chromium and WebKit viewport emulation, not physical-device Safari, a screen-reader audit or a performance benchmark.',
    'Screenshots use real public pages, natural scrolling and original source styles. No private account, API, session or workspace is opened.',
    'This focused check preserves and exercises the existing fictional case switch; it is not the full public or authenticated application suite.'
  ]
};
const privatePath = /^\/(?:app|api|login|auth)(?:\/|$)/i;
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
function pngDimensions(bytes) {
  assert.ok(bytes.length >= 24 && bytes.subarray(0, 8).equals(signature), 'Curated image response must be a PNG.');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
async function scrollReady(page) {
  for (let top = 0; top < await page.evaluate(() => document.documentElement.scrollHeight); top += 650) {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1400);
}
async function captureProof(page, proof, filename) {
  // Ordinary scrolling keeps the existing sticky navigation above the crop;
  // no visibility, image-loading, animation or source-style overrides are used.
  await proof.evaluate(element => {
    const headerBottom = document.querySelector('[data-sw-nav]')?.getBoundingClientRect().bottom || 0;
    scrollTo({ top: Math.max(0, scrollY + element.getBoundingClientRect().top - headerBottom - 16), behavior: 'instant' });
  });
  await page.waitForTimeout(180);
  await proof.screenshot({ path: filename });
}
async function layout(page) {
  return page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    visibleFooters: [...document.querySelectorAll('footer')].filter(element => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && !element.closest('[hidden]') && getComputedStyle(element).visibility !== 'hidden';
    }).length
  }));
}
function noOverflow(metrics, phase) {
  assert.ok(metrics.documentWidth <= metrics.clientWidth + 1, `${phase}: document overflow ${metrics.documentWidth - metrics.clientWidth}px.`);
  assert.ok(metrics.bodyWidth <= metrics.clientWidth + 1, `${phase}: body overflow ${metrics.bodyWidth - metrics.clientWidth}px.`);
  assert.equal(metrics.visibleFooters, 1, `${phase}: exactly one rendered footer is required.`);
}
async function caseSwitch(page, proof) {
  const investigation = page.locator('[data-atlas-investigation]');
  await expect(investigation).toHaveCount(1);
  await expect(investigation).toHaveAttribute('data-ai-ready', 'true');
  const before = await proof.locator('.ap-proof-counting').innerText();
  const splendrel = investigation.locator('[data-ai-select="splendrel"]');
  await splendrel.click();
  await expect(splendrel).toHaveAttribute('aria-pressed', 'true');
  const active = investigation.locator('[data-ai-case]');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveAttribute('data-ai-case', 'splendrel');
  await expect(active).toContainText('$116.0m');
  await expect(active).toContainText('21.62%');
  await expect(active).not.toContainText('$502.0m');
  await splendrel.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(investigation.locator('[data-ai-select="bramvox"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(active).toHaveAttribute('data-ai-case', 'bramvox');
  for (const figure of ['$502.0m', '$242.0m', '$260.0m']) await expect(active).toContainText(figure);
  await expect(active).not.toContainText('$116.0m');
  assert.equal(await proof.locator('.ap-proof-counting').innerText(), before, 'Canonical case changes must not change the separate captured-product case.');
  return { pointerSelected: 'splendrel', keyboardReturned: 'bramvox', syntheticProofUnchanged: true };
}

for (const engine of engines) {
  let browser;
  try { browser = await ({ chromium, webkit })[engine].launch(); }
  catch (error) {
    report.engineFailures.push({ engine, error: error.message });
    console.error(`FAIL ${engine} launch: ${error.message}`);
    continue;
  }
  try {
    for (const width of widths) for (const route of routes) {
      const row = { engine, width, route: route.path, passed: false, errors: [], consoleErrors: [], failedResources: [], blockedRequests: [] };
      report.views.push(row);
      const prefix = `${engine}-${route.name}-${width}`;
      let context, page;
      try {
        context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 1000 }, deviceScaleFactor: 1, isMobile: width <= 390, hasTouch: width <= 390, reducedMotion: 'no-preference' });
        page = await context.newPage();
        page.setDefaultTimeout(15000);
        page.on('pageerror', error => row.errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') row.consoleErrors.push(message.text()); });
        page.on('response', response => { if (response.status() >= 400) row.failedResources.push({ url: response.url(), status: response.status() }); });
        // No mutations, private URLs or cross-origin navigation are needed for this public proof.
        await context.route('**/*', intercepted => {
          const request = intercepted.request(), url = new URL(request.url());
          if (!['GET', 'HEAD'].includes(request.method()) || (url.origin === base && privatePath.test(url.pathname)) || (url.origin !== base && ['http:', 'https:'].includes(url.protocol))) {
            row.blockedRequests.push({ method: request.method(), url: request.url() });
            return intercepted.abort('blockedbyclient');
          }
          return intercepted.continue();
        });
        const response = await page.goto(base + route.path, { waitUntil: 'domcontentloaded' });
        assert.equal(response?.status(), 200, 'Public page must return 200.');
        row.release = response.headers()['x-stoneward-release'] || null;
        await page.evaluate(async () => document.fonts.ready);
        await page.waitForTimeout(1300);
        const proof = page.locator(`#${route.id}`);
        await expect(proof).toHaveCount(1);
        await expect(page.locator('.ap-proof')).toHaveCount(1);
        row.placement = await proof.evaluate((element, home) => {
          const before = document.querySelector(home ? '#home-exposure-story' : '.pj-product-hero');
          const after = document.querySelector(home ? '[data-cinematic-products]' : '#product-story');
          return {
            beforeFound: !!before, afterFound: !!after,
            followsBefore: !!before && !!(before.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING),
            precedesAfter: !!after && !!(element.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING)
          };
        }, route.path === '/');
        assert.ok(Object.values(row.placement).every(Boolean), 'The proof must occupy its scoped Home or Atlas narrative slot.');
        const privateLinks = await page.locator('a[href]').evaluateAll((links, origin) => links.map(link => new URL(link.getAttribute('href'), location.href)).filter(url => url.origin === origin && /^\/(?:app|api|login|auth)(?:\/|$)/i.test(url.pathname)).map(url => url.pathname), base);
        assert.deepEqual(privateLinks, [], 'Public pages must not expose a private application or API destination.');
        await scrollReady(page);
        await proof.scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await expect(proof.getByRole('heading', { name: 'From a financial question to a traceable answer.' })).toBeVisible();
        await expect(proof).toContainText('Working local prototype · In development');
        await expect(proof).toContainText('sources and classifications authored for this demonstration');
        for (const value of ['$159,000', '$66,000', '$93,000']) await expect(proof.locator('.ap-proof-counting')).toContainText(value);
        await expect(proof).not.toContainText(/Bramvox|Splendrel|\$(?:502|242|260|116)\.0m/);
        const image = proof.locator('picture img');
        await expect(image).toHaveCount(1);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate(element => element.complete && element.naturalWidth > 0)).toBe(true);
        await image.evaluate(element => element.decode());
        row.image = await image.evaluate(element => ({ src: new URL(element.currentSrc).pathname, naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight, declaredWidth: element.getAttribute('width'), declaredHeight: element.getAttribute('height'), alt: element.alt }));
        const expectedImage = width <= 680 ? '/brand/product/atlas-source-mobile.png' : '/brand/product/atlas-workspace-desktop.png';
        assert.equal(row.image.src, expectedImage, 'Responsive picture must use the intended real capture.');
        assert.ok(row.image.alt.includes('working Atlas prototype') && row.image.alt.includes('synthetic investigation'), 'Actual-product image needs its synthetic-scope alternative text.');
        const imageResponse = await page.request.get(base + expectedImage);
        assert.equal(imageResponse.status(), 200, 'Curated image must be locally available.');
        row.image.encoded = pngDimensions(await imageResponse.body());
        assert.deepEqual(row.image.encoded, { width: row.image.naturalWidth, height: row.image.naturalHeight }, 'Decoded dimensions must match actual PNG bytes.');
        assert.deepEqual(row.image.encoded, width <= 680 ? { width: 358, height: 701 } : { width: 1600, height: 1000 }, 'The responsive capture must match its actual published dimensions.');
        await expect(proof.locator('picture source')).toHaveAttribute('width', '358');
        await expect(proof.locator('picture source')).toHaveAttribute('height', '701');
        assert.equal(row.image.declaredWidth, '1600');
        assert.equal(row.image.declaredHeight, '1000');
        const publicLinks = await proof.locator('a[href]').evaluateAll(links => links.map(link => ({ href: link.getAttribute('href'), name: (link.innerText || link.getAttribute('aria-label') || '').trim() })));
        assert.equal(publicLinks.length, 1, 'The proof requires one meaningful onward destination.');
        assert.equal(publicLinks[0].href, route.cta);
        assert.ok(publicLinks[0].name.length > 5);
        assert.equal(await proof.locator('iframe,form,input,canvas,script').count(), 0, 'The public proof is curated HTML and media, never a private embed.');
        const details = proof.locator('details'), summary = details.locator('summary');
        assert.equal(await details.getAttribute('open'), null, 'Native disclosure begins closed.');
        row.closedLayout = await layout(page);
        noOverflow(row.closedLayout, 'Closed disclosure');
        await expect(page.getByRole('contentinfo')).toHaveCount(1);
        row.closedScreenshot = path.join(output, `${prefix}-proof.png`);
        await captureProof(page, proof, row.closedScreenshot);
        await summary.focus();
        await page.keyboard.press('Enter');
        await expect(details).toHaveAttribute('open', '');
        await expect(details.getByText('Human judgment remains essential.', { exact: false })).toBeVisible();
        row.openLayout = await layout(page);
        noOverflow(row.openLayout, 'Open disclosure');
        row.openScreenshot = path.join(output, `${prefix}-details.png`);
        await captureProof(page, proof, row.openScreenshot);
        await summary.focus();
        await page.keyboard.press('Enter');
        await expect(details).not.toHaveAttribute('open', '');
        row.nativeDetailsKeyboard = true;
        if (route.path === '/atlas') row.canonicalCases = await caseSwitch(page, proof);
        // Follow the real public CTA after capturing its original page state.
        await proof.locator('a[href]').click();
        await expect.poll(() => { const current = new URL(page.url()); return current.pathname + current.hash; }).toBe(route.cta);
        await expect(page.locator('h1')).toHaveCount(1);
        if (route.path === '/') await expect(page.locator('#working-atlas')).toBeVisible();
        row.ctaDestination = new URL(page.url()).pathname + new URL(page.url()).hash;
        assert.deepEqual(row.errors, [], 'No uncaught page errors.');
        assert.deepEqual(row.consoleErrors, [], 'No console errors.');
        assert.deepEqual(row.failedResources, [], 'No failed public resources.');
        assert.deepEqual(row.blockedRequests, [], 'The proof should not attempt a private, external or mutation request.');
        row.passed = true;
        console.log(`PASS ${engine} ${route.path} ${width}px — image, native disclosure, layout, public CTA${route.path === '/atlas' ? ', separate canonical cases' : ''}`);
      } catch (error) {
        row.failure = error.message;
        console.error(`FAIL ${engine} ${route.path} ${width}px: ${error.message}`);
        if (page && !page.isClosed()) try { row.failureScreenshot = path.join(output, `${prefix}-failure.png`); await page.screenshot({ path: row.failureScreenshot }); } catch (captureError) { row.captureFailure = captureError.message; }
      } finally {
        if (context) await context.close().catch(error => { row.closeFailure = error.message; row.passed = false; });
        await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
      }
    }
  } finally { await browser.close(); }
}
report.finished = new Date().toISOString();
report.complete = report.engineFailures.length === 0 && report.views.length === report.expectedViews && report.views.every(view => view.passed);
report.passed = report.views.filter(view => view.passed).length;
report.failed = report.views.filter(view => !view.passed).length + report.engineFailures.length;
await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`${report.complete ? 'PASS' : 'INCOMPLETE'} ${report.passed}/${report.expectedViews} public product-preview views; report ${path.join(output, 'report.json')}`);
if (!report.complete) process.exitCode = 1;

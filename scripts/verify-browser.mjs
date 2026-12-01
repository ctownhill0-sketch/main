import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const argument = (name, fallback) => { const index = process.argv.indexOf(name); return index < 0 ? fallback : process.argv[index + 1]; };
const base = argument('--base', 'http://127.0.0.1:3000');
const original = argument('--original', 'http://localhost:3215');
const phase = argument('--phase', `baseline-verification-${Date.now()}`);
const interactionsOnly = process.argv.includes('--interactions-only');
if (!/^[a-z0-9-]+$/.test(phase) || !phase.startsWith('baseline-')) throw Error('Use a new baseline-* phase name.');
const output = path.join('artifacts', phase);
await mkdir(output, { recursive: true });
const report = { phase, started: new Date().toISOString(), base, original, interactionsOnly, views: [], checks: [], pageErrors: [], consoleErrors: [], failedResponses: [], externalRequests: [], mutationRequests: [], expected404: [], limitations: ['Chromium desktop/tablet viewports and synthesized mobile touch; no physical-device, Safari, Firefox or assistive-technology audit.', 'Original Asset controls and motion are preserved at baseline. Accessibility enhancements are a later phase.', 'Screenshots show real source rendering; no image loading attributes, styles, animation state or visibility are rewritten.'] };
const browser = await chromium.launch();
const expected404Message = message => /Failed to load resource: the server responded with a status of 404/.test(message.text()) && new URL(message.location().url || base).pathname === '/404';
async function fresh(origin, viewport = { width: 1440, height: 900 }, mobile = false) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, ...(mobile ? { isMobile: true, hasTouch: true } : {}) });
  expect(await context.cookies()).toEqual([]);
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin) { report.externalRequests.push({ origin, url: request.url(), type: request.resourceType() }); return route.abort('blockedbyclient'); }
    if (!['GET', 'HEAD'].includes(request.method())) { report.mutationRequests.push({ origin, method: request.method(), url: request.url() }); return route.abort('blockedbyclient'); }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => report.pageErrors.push({ page: page.url(), error: error.message }));
  page.on('console', message => { if (message.type() === 'error') (expected404Message(message) ? report.expected404 : report.consoleErrors).push({ page: page.url(), location: message.location().url, message: message.text() }); });
  page.on('response', response => {
    if (response.status() < 400) return;
    const row = { page: page.url(), url: response.url(), status: response.status(), type: response.request().resourceType() };
    if (response.status() === 404 && row.type === 'document' && new URL(response.url()).pathname === '/404') report.expected404.push(row);
    else report.failedResponses.push(row);
  });
  return { context, page };
}
async function settle(page) {
  await page.locator('h1').waitFor();
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(1500);
}
async function check(name, callback) {
  try { report.checks.push({ name, passed: true, ...await callback() }); console.log(`PASS ${name}`); }
  catch (error) { report.checks.push({ name, passed: false, error: String(error) }); console.log(`FAIL ${name}: ${error.message}`); }
}
const oldClaims = /(?:\b(?:Asset|Aion|John Williams|Daniel Brooks|Emily Watson|Michael Turner|Sophia Reed|Oliver Bennett|James Carter)\b|contact@asset\.com|\+1 \(234\) 567 890|Proven by leading financial|Trusted by investors and teams|Continuously audited and tested|Dedicated environments ensuring isolation|The platform aligns with SOC2|Yes, financial agents automate|Yes, you can build, deploy|Portfolio Manager at Investwise|Head of Research at Northcap|Analyst at Brightpath|Operations Lead at Smartly|Analyst at Lumen Capital|Director of Strategy at Finax)/g;
async function claimScan(page) {
  const text = await page.locator('body').innerText();
  expect(text.match(oldClaims) ?? [], 'Original company claims must not become STONEWARD claims').toEqual([]);
}
async function scanPaintedImages(page) {
  await page.waitForFunction(() => [...document.images].filter(image => {
    const rect = image.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return false;
    for (let el = image; el; el = el.parentElement) { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) <= .01) return false; }
    return true;
  }).every(image => image.complete && image.naturalWidth > 0), null, { timeout: 10000 });
  return page.evaluate(() => [...document.images].filter(image => {
    const rect = image.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) return false;
    for (let el = image; el; el = el.parentElement) { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) <= .01) return false; }
    return true;
  }).map(image => ({ source: image.currentSrc, decoded: image.complete && image.naturalWidth > 0 })));
}
async function naturalScroll(page) {
  const images = new Map();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.max(360, Math.round((await page.viewportSize()).height * .7));
  for (let top = 0; top < height; top += step) {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
    await page.waitForTimeout(220);
    for (const image of await scanPaintedImages(page)) images.set(image.source, image);
  }
  await page.waitForTimeout(1000);
  for (const image of await scanPaintedImages(page)) images.set(image.source, image);
  return [...images.values()];
}
try {
  if (!interactionsOnly) for (const [name, origin, branded] of [['stoneward', base, true], ['original', original, false]]) {
    const { context, page } = await fresh(origin);
    for (const route of ['/', '/contact', '/privacy-policy', '/404']) for (const width of [1440, 1024, 390]) {
      await check(`${name} ${route} renders at ${width}px`, async () => {
        // A reload of the same URL can preserve the previous natural-scroll
        // position. A fresh document navigation gives a genuine opening view.
        await page.goto('about:blank');
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
        expect(response?.status()).toBe(route === '/404' ? 404 : 200);
        await settle(page);
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
        await expect(page.locator('h1')).toHaveCount(1);
        const h1 = page.locator('h1'); await expect(h1).toBeVisible();
        if (branded && route === '/') await expect(h1).toHaveText('The intelligence behind institutional finance.');
        if (route === '/') {
          // The supplied capture intentionally hides its commercial purchase
          // links. Branding must preserve that source visibility and geometry.
          const commercial = page.locator('a[href*="framer.link"]');
          expect(await commercial.count()).toBeGreaterThan(0);
          for (const link of await commercial.all()) await expect(link).not.toBeVisible();
        }
        if (branded) await claimScan(page);
        const opening = path.join(output, `${name}-${route === '/' ? 'home' : route.slice(1)}-${width}-opening.png`);
        await page.screenshot({ path: opening });
        const images = await naturalScroll(page);
        const metrics = await page.evaluate(() => {
          const heading = document.querySelector('h1'), style = getComputedStyle(heading);
          return { width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth, height: document.documentElement.scrollHeight, headingFont: style.fontFamily, headingSize: style.fontSize, headingLineHeight: style.lineHeight, sectionCount: document.querySelectorAll('#main section').length, loadedFonts: [...document.fonts].filter(font => font.status === 'loaded').map(font => ({ family: font.family, weight: font.weight })) };
        });
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.width + 1);
        expect(metrics.bodyWidth).toBeLessThanOrEqual(metrics.width + 1);
        expect(metrics.headingFont).toContain('Host Grotesk');
        expect(metrics.loadedFonts.some(font => font.family.includes('Host Grotesk'))).toBe(true);
        const result = { site: name, route, viewport: width, status: response.status(), opening, images, ...metrics };
        report.views.push(result);
        return { site: name, route, viewport: width, imageCount: images.length, sectionCount: metrics.sectionCount };
      });
    }
    await context.close();
  }
  const { context, page } = await fresh(base);
  await page.goto(base, { waitUntil: 'networkidle' }); await settle(page);
  const overview = page.locator('section[data-framer-name="Overview"]'); await overview.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
  const choices = overview.locator('.framer-XpDN5'); expect(await choices.count()).toBe(5);
  for (const index of [1, 2, 3, 4, 0]) await check(`Overview selects original state ${index + 1}`, async () => {
    const choice = choices.nth(index); await choice.click(); await expect(choice).toHaveAttribute('data-framer-name', 'Open');
    const description = choice.locator('[data-framer-name="Description"]').first(); await expect(description).toBeVisible();
    expect((await description.innerText()).trim().length).toBeGreaterThan(15);
    await claimScan(page);
    return { title: await choice.locator('[data-framer-name="Title"]').first().innerText(), description: await description.innerText() };
  });
  await check('Overview original keyboard Enter selection works', async () => {
    await choices.nth(1).focus(); await page.keyboard.press('Enter'); await expect(choices.nth(1)).toHaveAttribute('data-framer-name', 'Open'); return { keyboard: 'Enter' };
  });
  await page.goto(base, { waitUntil: 'networkidle' }); await settle(page);
  const faq = page.locator('section[data-framer-name="FAQ"]'); await faq.scrollIntoViewIfNeeded(); await page.waitForTimeout(1000);
  const questions = faq.locator('.framer-ZVxDj'); expect(await questions.count()).toBe(8);
  for (let index = 0; index < 8; index++) await check(`FAQ ${index + 1} expands a real answer and collapses`, async () => {
    const item = questions.nth(index), before = (await item.innerText()).trim();
    await item.click(); await expect(item).toHaveAttribute('data-framer-name', 'Open');
    await expect.poll(async () => (await item.innerText()).length).toBeGreaterThan(before.length + 15);
    const expanded = (await item.innerText()).trim(); await claimScan(page);
    await item.click(); await expect(item).toHaveAttribute('data-framer-name', 'Closed'); await expect(item).toHaveText(before);
    return { question: before, expanded, collapsed: true };
  });
  await check('Original Monthly/Yearly numeric reels switch and restore', async () => {
    const pricing = page.locator('section[data-framer-name="Pricing"]'); await pricing.scrollIntoViewIfNeeded(); await page.waitForTimeout(1400);
    const component = pricing.locator('.framer-XRT2R'); const initial = await component.getAttribute('data-framer-name');
    const amounts = () => pricing.locator('h3').evaluateAll(elements => elements.filter(element => {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > .01;
    }).map(element => element.textContent.replace(/\s|\$/g, '')));
    await expect.poll(amounts, { timeout: 20000 }).toEqual(['0', '49', '99']);
    await expect(pricing).toContainText('Not STONEWARD pricing or offers.');
    await pricing.locator('[data-framer-name="Switch"]').click(); await expect(component).not.toHaveAttribute('data-framer-name', initial);
    await expect.poll(amounts, { timeout: 20000 }).toEqual(['0', '39', '79']); const yearly = await component.getAttribute('data-framer-name');
    await pricing.locator('[data-framer-name="Switch"]').click(); await expect(component).toHaveAttribute('data-framer-name', initial); await expect.poll(amounts, { timeout: 20000 }).toEqual(['0', '49', '99']);
    return { monthly: ['0', '49', '99'], yearly: ['0', '39', '79'], initial, yearlyVariant: yearly, status: 'Original template illustrations, not STONEWARD offers' };
  });
  await context.close();
  const mobile = await fresh(base, { width: 390, height: 844 }, true);
  await mobile.page.goto(base, { waitUntil: 'networkidle' }); await settle(mobile.page);
  await check('Original mobile menu opens and closes with synthesized touch', async () => {
    const nav = mobile.page.locator('nav'); const trigger = nav.locator('.framer-SpEw4');
    await trigger.tap(); await expect(nav).toHaveAttribute('data-framer-name', /Open/);
    await mobile.page.screenshot({ path: path.join(output, 'stoneward-mobile-menu-open.png') });
    const open = await nav.getAttribute('data-framer-name'); await trigger.tap(); await expect(nav).toHaveAttribute('data-framer-name', /Closed/);
    return { open, closed: await nav.getAttribute('data-framer-name'), input: 'Chromium synthesized touch', triggerTag: await trigger.evaluate(element => element.tagName), triggerRole: await trigger.getAttribute('role'), triggerLabel: await trigger.getAttribute('aria-label') };
  });
  await check('Original mobile menu reaches the existing Features anchor', async () => {
    const nav = mobile.page.locator('nav'); await nav.locator('.framer-SpEw4').tap(); await nav.getByRole('link', { name: 'Features', exact: true }).tap();
    await expect(mobile.page).toHaveURL(/\/#features$/); await expect(mobile.page.locator('#features')).toBeInViewport();
    return { destination: mobile.page.url(), menuAfterNavigation: await nav.getAttribute('data-framer-name') };
  });
  await mobile.context.close();
  const contact = await fresh(base); await contact.page.goto(base + '/contact', { waitUntil: 'networkidle' }); await settle(contact.page);
  await check('Contact stays local and sends no HTTP mutation', async () => {
    const form = contact.page.locator('form');
    for (const field of await form.locator('input').all()) {
      if (!await field.isVisible()) continue;
      const type = (await field.getAttribute('type')) ?? 'text'; if (['hidden', 'checkbox', 'radio', 'submit'].includes(type)) continue;
      await field.fill(type === 'email' ? 'source-review@example.invalid' : type === 'tel' ? '0000000000' : 'Synthetic preview');
    }
    for (const select of await form.locator('select').all()) if (await select.isVisible()) await select.selectOption({ index: 1 });
    for (const message of await form.locator('textarea').all()) if (await message.isVisible()) await message.fill('Synthetic local preview only. Do not deliver this inquiry.');
    const dialog = new Promise(resolve => contact.page.once('dialog', async notice => {
      const message = notice.message(); await notice.accept(); resolve(message);
    }));
    await form.locator('button[type="submit"]').click(); const text = await dialog;
    expect(text).toContain('Nothing has been sent.'); await contact.page.waitForTimeout(300);
    expect(await contact.page.evaluate(() => window.__assetSite.blocked)).toContain('form'); expect(report.mutationRequests).toEqual([]); expect(new URL(contact.page.url()).search).toBe('');
    return { notice: text, submitted: false, URL: contact.page.url() };
  });
  await check('Original footer Contact and navigation logo reach local pages', async () => {
    await contact.page.goto(base + '/privacy-policy', { waitUntil: 'networkidle' }); await settle(contact.page);
    await contact.page.getByRole('link', { name: 'Contact', exact: true }).last().click(); await expect(contact.page).toHaveURL(base + '/contact');
    await contact.page.locator('nav a[data-framer-name="Logo"]').click();
    await expect(contact.page).toHaveURL(url => url.origin === base && url.pathname === '/' && ['', '#hero'].includes(url.hash));
    await expect(contact.page.locator('h1')).toHaveText('The intelligence behind institutional finance.');
    await expect(contact.page.locator('h1')).toBeInViewport();
    return { contact: '/contact', home: new URL(contact.page.url()).pathname + new URL(contact.page.url()).hash };
  });
  await contact.context.close();
} finally {
  await browser.close();
  report.completed = new Date().toISOString(); report.counts = { views: report.views.length, checks: report.checks.length, passed: report.checks.filter(check => check.passed).length, failed: report.checks.filter(check => !check.passed).length, pageErrors: report.pageErrors.length, consoleErrors: report.consoleErrors.length, failedResponses: report.failedResponses.length, externalRequests: report.externalRequests.length, mutationRequests: report.mutationRequests.length };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
}
console.log(JSON.stringify({ output, counts: report.counts, failures: report.checks.filter(check => !check.passed), pageErrors: report.pageErrors, consoleErrors: report.consoleErrors, failedResponses: report.failedResponses, externalRequests: report.externalRequests }, null, 2));
if (report.counts.failed || report.counts.pageErrors || report.counts.consoleErrors || report.counts.failedResponses || report.counts.externalRequests || report.counts.mutationRequests) process.exitCode = 1;

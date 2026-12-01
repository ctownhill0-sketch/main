import { chromium, expect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { publicRoutes } from '../lib/public-site.mjs';
import { productStudies } from '../content/product-pages.mjs';

const argument = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
};
const base = new URL(argument('--base', 'http://127.0.0.1:3000')).origin;
const phase = argument('--phase', `buildout-review-${Date.now()}`);
if (!/^buildout-[a-z0-9-]+$/.test(phase)) throw Error('Use a unique buildout-* phase name.');
const output = path.join('artifacts', 'buildout', phase);
await mkdir(path.dirname(output), { recursive: true }); // parent may be absent in a fresh Codespace
await mkdir(output, { recursive: false });
const interactionsOnly = process.argv.includes('--interactions-only');
const viewsOnly = process.argv.includes('--views-only');
const isolatedViews=process.argv.includes('--fresh-context-per-route');
const defaultMotion = process.argv.includes('--reduced-motion') ? 'reduce' : 'no-preference';
const requiredWidths = [1440, 1024, 768, 390, 320];
const widths = argument('--widths', requiredWidths.join(',')).split(',').map(Number);
if (!widths.length || widths.some(width => !requiredWidths.includes(width))) throw Error('Widths must be selected from 1440,1024,768,390,320.');
const insights = await import(pathToFileURL(path.resolve('content/insights.mjs')).href);
const publicContent = await import(pathToFileURL(path.resolve('content/public-content.mjs')).href);
if (!Array.isArray(insights.articles) || insights.articles.length !== 3) throw Error('Expected the three authored Insights articles.');
const articleRoutes = insights.articles.map(article => article.path || article.href || `/insights/${article.slug}`);
const requiredRoutes = ['/', ...publicRoutes, '/404'];
const routes = argument('--routes', requiredRoutes.join(',')).split(',');
if (!routes.length || routes.some(route => !requiredRoutes.includes(route))) throw Error('Routes must be selected from the completed public route inventory.');
const report = {
  phase, started: new Date().toISOString(), base, widths, routes, interactionsOnly, viewsOnly, motion: defaultMotion,
  checks: [], views: [], links: [], pageErrors: [], consoleErrors: [], resourceFailures: [],
  externalRequests: [], mutationRequests: [], expected404: [],
  limitations: [
    'Chromium viewport emulation and synthesized touch, not physical devices, Safari, Firefox or native screen readers.',
    'No external contact delivery, production deployment, legal approval or comprehensive WCAG certification is claimed.',
    'Navigation timing is diagnostic only; this is not a controlled performance benchmark.',
    'Screenshots use actual rendered pages with natural lazy-media scrolling; no visibility, source style or image loading overrides.'
  ]
};
const internalLinks = new Set();
const internalAnchors = new Set();
const browser = await chromium.launch();
let contexts = [];
let currentCheck = '';

async function check(name, run) {
  currentCheck = name;
  try {
    const detail = await run();
    report.checks.push({ name, passed: true, ...(detail || {}) });
    console.log(`PASS ${name}`);
  } catch (error) {
    report.checks.push({ name, passed: false, error: String(error) });
    console.log(`FAIL ${name}: ${error.message}`);
  }
}

async function fresh(width = 1440, reducedMotion = defaultMotion) {
  const context = await browser.newContext({
    viewport: { width, height: width <= 390 ? 844 : 900 }, deviceScaleFactor: 1,
    reducedMotion, ...(width <= 390 ? { isMobile: true, hasTouch: true } : {})
  });
  contexts.push(context);
  expect(await context.cookies()).toEqual([]);
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (!['GET', 'HEAD'].includes(request.method())) {
      report.mutationRequests.push({ check: currentCheck, method: request.method(), url: request.url() });
      return route.abort('blockedbyclient');
    }
    if (url.origin !== base && !['data:', 'blob:', 'about:'].includes(url.protocol)) {
      report.externalRequests.push({ check: currentCheck, url: request.url(), type: request.resourceType() });
      return route.abort('blockedbyclient');
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => report.pageErrors.push({ check: currentCheck, page: page.url(), error: error.message }));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    const row = { check: currentCheck, page: page.url(), message: message.text(), url: message.location().url };
    if (/status of 404/.test(message.text()) && new URL(message.location().url || base).pathname === '/404') report.expected404.push(row);
    else report.consoleErrors.push(row);
  });
  page.on('response', response => {
    if (response.status() < 400) return;
    const row = { check: currentCheck, page: page.url(), url: response.url(), status: response.status(), type: response.request().resourceType() };
    if (response.status() === 404 && row.type === 'document' && new URL(response.url()).pathname === '/404') report.expected404.push(row);
    else report.resourceFailures.push(row);
  });
  return { context, page };
}

async function open(page, route = '/') {
  // The original source router preserves scroll on same-URL navigation. A fresh
  // document is essential for a truthful opening screenshot.
  await page.goto('about:blank');
  const start = performance.now();
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(route === '/404' ? 404 : 200);
  await page.locator('h1').waitFor();
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(1300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  return { response, renderMs: Math.round(performance.now() - start) };
}

async function paintedImages(page) {
  const filter = () => [...document.images].filter(image => {
    const r = image.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
    for (let el = image; el; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) <= .01) return false;
    }
    return true;
  });
  await page.waitForFunction(() => [...document.images].filter(image => {
    const r = image.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
    for (let el = image; el; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) <= .01) return false;
    }
    return true;
  }).every(image => image.complete && image.naturalWidth > 0), null, { timeout: 12000 });
  return page.evaluate(`(${filter.toString()})().map(image => ({ source: image.currentSrc, alt: image.getAttribute('alt'), decoded: image.complete && image.naturalWidth > 0 }))`);
}

async function scrollAndInspect(page) {
  const images = new Map();
  const step = Math.max(400, Math.round(page.viewportSize().height * .75));
  for (let top = 0; top < await page.evaluate(() => document.documentElement.scrollHeight); top += step) {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top);
    await page.waitForTimeout(140);
    for (const image of await paintedImages(page)) images.set(image.source, image);
  }
  await page.waitForTimeout(600);
  for (const image of await paintedImages(page)) images.set(image.source, image);
  return [...images.values()];
}

async function captureComponent(page, locator, filename) {
  // Use ordinary scroll positioning to keep the sticky header out of a short
  // component capture. The implementation and its sticky geometry stay intact.
  await locator.evaluate(el => {
    const headerBottom = document.querySelector('[data-sw-nav]')?.getBoundingClientRect().bottom || 0;
    scrollTo({ top: Math.max(0, scrollY + el.getBoundingClientRect().top - headerBottom - 16), behavior: 'instant' });
  });
  await page.waitForTimeout(180);
  await locator.screenshot({ path: path.join(output, filename) });
}

async function auditLinks(page, route) {
  const links = await page.locator('a[href]:visible').evaluateAll(nodes => nodes.map(a => ({ href: a.getAttribute('href'), text: (a.getAttribute('aria-label') || a.innerText || a.querySelector('img')?.alt || '').trim() })));
  for (const link of links) {
    expect(link.href, `${route}: visible link has a target`).toBeTruthy();
    expect(link.href, `${route}: no JavaScript placeholder link`).not.toMatch(/^javascript:/i);
    const url = new URL(link.href, base + route);
    if (url.origin !== base || !['http:', 'https:'].includes(url.protocol)) continue;
    if (url.hash && url.pathname === route) {
      const target = decodeURIComponent(url.hash.slice(1));
      expect(await page.evaluate(id => !!document.getElementById(id) || !!document.querySelector(`[name="${CSS.escape(id)}"]`), target), `${route}: anchor ${url.hash} exists`).toBe(true);
    }
    if (url.hash) internalAnchors.add(url.pathname + url.search + url.hash);
    internalLinks.add(url.pathname + url.search);
  }
}

async function captureMatrix() {
  for (const width of widths) {
    let current=await fresh(width);
    for (const route of routes){
    if(isolatedViews&&route!==routes[0]){await current.context.close();contexts=contexts.filter(c=>c!==current.context);current=await fresh(width)}
    const {context,page}=current;
    await check(`${route} renders at ${width}px`, async () => {
      const { response, renderMs } = await open(page, route);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      if (route === '/') await expect(page.locator('h1')).toHaveText('The intelligence behind institutional finance.');
      await expect(page.locator('[data-sw-nav]')).toHaveCount(1);
      await expect(page.locator('[data-atlas-workshop],[data-sw-atlas],[data-product-experience],[data-trace-viewer],[data-ask-atlas],[data-flagship-scene],[data-product-scene],[data-company-source-port],[data-owned-platform-orbit],[data-industry-workshop],[data-methodology-miniatures],.sw-public-suite'),'Retired technical renderers stay outside public pages').toHaveCount(0);
      const filename = `${route === '/' ? 'home' : route.slice(1).replaceAll('/', '--')}-${width}`;
      const opening = path.join(output, filename + '-opening.png');
      await page.screenshot({ path: opening });
      const images = await scrollAndInspect(page);
      expect(images.filter(image => image.alt === null), `${route}: painted images have an explicit alt attribute`).toEqual([]);
      await auditLinks(page, route);
      const metrics = await page.evaluate(() => {
        const style = getComputedStyle(document.querySelector('h1'));
        return {
          width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth, height: document.documentElement.scrollHeight,
          h1: document.querySelector('h1').innerText, headingFont: style.fontFamily,
          headingSize: style.fontSize, headingLineHeight: style.lineHeight,
          loadedFonts: [...document.fonts].filter(font => font.status === 'loaded').map(font => ({ family: font.family, weight: font.weight })),
          positiveTabindices: [...document.querySelectorAll('[tabindex]')].filter(el => Number(el.getAttribute('tabindex')) > 0).length
        };
      });
      expect(metrics.scrollWidth, `${route}: document overflow at ${width}`).toBeLessThanOrEqual(metrics.width + 1);
      expect(metrics.bodyWidth, `${route}: body overflow at ${width}`).toBeLessThanOrEqual(metrics.width + 1);
      expect(metrics.headingFont).toContain('Host Grotesk');
      expect(metrics.loadedFonts.some(font => font.family.includes('Host Grotesk'))).toBe(true);
      expect(metrics.positiveTabindices, 'No positive tabindex overrides').toBe(0);
      const fullpage = path.join(output, filename + '-full.png');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(180);
      await page.screenshot({ path: fullpage, fullPage: true });
      report.views.push({ route, viewport: width, status: response.status(), opening, fullpage, renderMs, images, ...metrics });
      return { route, width, imageCount: images.length, opening, fullpage, height: metrics.height };
    });
    }
    await current.context.close();
    contexts = contexts.filter(item => item !== current.context);
  }
}

async function navChecks(page) {
  await check('Primary navigation links and active page are meaningful', async () => {
    await open(page, '/platform');
    const nav = page.locator('[data-sw-nav]');
    for (const [name, href] of [['Platform', '/platform'], ['Atlas', '/atlas'], ['Solutions', '/solutions'], ['Company', '/company'], ['Insights', '/insights']]) {
      await expect(nav.getByRole('link', { name, exact: true }).first()).toHaveAttribute('href', href);
    }
    await expect(nav.getByRole('link', { name: 'Platform', exact: true }).first()).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Request a briefing', exact: true }).first()).toHaveAttribute('href', /\/contact/);
    await expect(nav.getByRole('link', { name: /log ?in|sign ?in/i })).toHaveCount(0);
  });
  await check('Products menu opens by keyboard and dismisses with Escape and outside pointer', async () => {
    const trigger = page.locator('[data-sw-products-toggle]');
    const menu = page.locator('[data-sw-products-menu]');
    await trigger.focus(); await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toBeVisible();
    for (const name of ['Atlas', 'Meridian', 'Aegis', 'Strata', 'Signet', 'Relay', 'Nexus']) await expect(menu.getByRole('link', { name: new RegExp(name) }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await trigger.click(); await expect(menu).toBeVisible();
    await page.locator('h1').click(); await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
}

async function atlasChecks(page, route = '/atlas') {
  await open(page, route);
  const atlas = page.locator('[data-sw-atlas]');
  await expect(atlas).toHaveCount(1);
  await expect(atlas).toContainText(/illustrati(?:ve|on)|fictional/i);
  for (const selectedCase of ['bramvox', 'splendrel']) await check(`${route} ${selectedCase} has five meaningful, separate workflow states`, async () => {
    const choose = atlas.locator(`[data-case="${selectedCase}"]`);
    await choose.click(); await expect(choose).toHaveAttribute('aria-pressed', 'true');
    const tabs = atlas.getByRole('tab');
    expect(await tabs.count()).toBe(5);
    const states = [];
    for (let i = 0; i < 5; i++) {
      await tabs.nth(i).click(); await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      const panel = atlas.getByRole('tabpanel'); await expect(panel).toBeVisible();
      const text = (await panel.innerText()).replace(/\s+/g, ' ').trim();
      expect(text.length).toBeGreaterThan(60);
      if (selectedCase === 'bramvox') expect(text).not.toMatch(/116\.0|21\.62/);
      else expect(text).not.toMatch(/502\.0|242\.0|260\.0/);
      if (i === 3 && selectedCase === 'bramvox') {
        for (const amount of ['502.0', '242.0', '260.0']) expect(text).toContain(amount);
        expect(text).toMatch(/counted once/i);
      }
      if (i === 3 && selectedCase === 'splendrel') {
        expect(text).toContain('116.0'); expect(text).toContain('21.62%');
        expect(text).toMatch(/denominator|fund value|fund total|not reconstruct/i);
      }
      if (i === 4) expect(text).toMatch(/not (?:supplied|available|provided)|no (?:source|supporting|underlying)|unavailable|absen[ct]|missing/i);
      states.push({ step: i + 1, name: await tabs.nth(i).innerText(), text });
    }
    expect(new Set(states.map(state => state.text)).size).toBe(5);
    await captureComponent(page, atlas, `${route === '/' ? 'home' : 'atlas'}-${selectedCase}-evidence.png`);
    return { selectedCase, states };
  });
  await check(`${route} Atlas workflow supports arrow, Home and End keys`, async () => {
    const tabs = atlas.getByRole('tab');
    await tabs.first().focus(); await page.keyboard.press('Home');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight'); await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End'); await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight'); await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowLeft'); await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  });
  await check(`${route} Atlas reset restores the current case's initial workflow state`, async () => {
    await atlas.getByRole('button', { name: /Reset view/i }).click();
    await expect(atlas.locator('[data-case="bramvox"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(atlas.locator('[data-case="splendrel"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(atlas.getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
    await expect(atlas.getByRole('tabpanel')).toContainText('Splendrel');
    await expect(atlas.getByRole('tabpanel')).toContainText('116.0');
    await expect(atlas.getByRole('tabpanel')).toContainText('21.62%');
    await expect(atlas.getByRole('tabpanel')).not.toContainText(/502\.0|242\.0|260\.0/);
  });
}

async function selectorChecks(page) {
  await open(page, '/platform');
  await check('Seven-product selector changes the actual product narrative and status', async () => {
    const selector = page.locator('[data-sw-product-selector]');
    const tabs = selector.getByRole('tab'); expect(await tabs.count()).toBe(7);
    const states = [];
    for (const product of ['Atlas', 'Meridian', 'Aegis', 'Strata', 'Signet', 'Relay', 'Nexus']) {
      const tab = selector.getByRole('tab', { name: product === 'Atlas' ? /^Atlas(?:\s+Flagship)?$/ : product, exact: product !== 'Atlas' });
      await tab.click(); await expect(tab).toHaveAttribute('aria-selected', 'true');
      const text = await selector.getByRole('tabpanel').innerText();
      expect(text).toContain(product);
      expect(text).toMatch(product === 'Atlas' ? /in development/i : /future|concept|experimental|planned|in development/i);
      if (product === 'Meridian') for (const pattern of [/cryptocurrenc/i, /stablecoin/i, /tokeni[sz]ed/i, /on.chain/i, /off.chain/i]) expect(text).toMatch(pattern);
      states.push({ product, text });
    }
    expect(new Set(states.map(state => state.text)).size).toBe(7);
    await tabs.first().focus(); await page.keyboard.press('ArrowRight'); await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    return { states };
  });
  await open(page, '/solutions');
  await check('All intended-audience tabs change use cases without customer claims', async () => {
    const selector = page.locator('[data-sw-audience-selector]');
    const tabs = selector.getByRole('tab'); expect(await tabs.count()).toBe(publicContent.audiences.length);
    const states = [];
    for (let i = 0; i < publicContent.audiences.length; i++) {
      await tabs.nth(i).click(); await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      const text = await selector.getByRole('tabpanel').innerText();
      expect(text.length).toBeGreaterThan(80);
      expect(text).not.toMatch(/our customers|trusted by|already use STONEWARD/i);
      states.push(text);
    }
    expect(new Set(states).size).toBe(publicContent.audiences.length);
    await tabs.last().focus(); await page.keyboard.press('Home'); await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    return { states };
  });
  await open(page, '/');
  await check('Institutional engagement replaces fictional prices and all three CTAs lead somewhere', async () => {
    const engagement = page.locator('[data-asset-restoration="pricing"]');
    const text = await engagement.innerText();
    expect(text).toMatch(/A conversation with a clear purpose/i);
    expect(text).not.toMatch(/\$|monthly|yearly|\/month|\/year/i);
    for (const name of [/Explore Atlas/i, /Prepare a conversation/i, /Prepare a briefing/i]) {
      const link = engagement.getByRole('link', { name }).first();
      await expect(link).toBeVisible();
      const href = await link.getAttribute('href'); expect(new URL(href,base).pathname).toMatch(/^\/(?:atlas|contact)/);
      const response = await fetch(new URL(href, base), { method: 'HEAD' }); expect(response.status).toBe(200);
    }
    expect(await engagement.getByRole('link').count()).toBe(3);
    expect(text).toMatch(/conversation|not (?:yet )?open|not accepting|subject to/i);
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/\$\s*(?:0|39|49|79|99)(?:\.00)?\s*(?:\/|per|monthly|yearly)/i);
    await captureComponent(page, engagement, 'engagement-desktop.png');
  });
  await check('Six principles retain useful composition without misleading portraits', async () => {
    const principles = page.locator('[data-asset-restoration="reviews"]');
    for (const name of ['Structure', 'Evidence', 'Reconciliation', 'Human Judgment', 'Boundaries', 'Endurance']) await expect(principles.getByText(name, { exact: true })).toHaveCount(1);
    expect(await principles.locator('.framer-bqos1f img').count()).toBe(6);
    expect(await principles.locator('img[src^="/brand/principles/"]').count()).toBe(6);
    expect(await principles.locator('a[data-principle-card]').count()).toBe(6);
    expect((await principles.innerText()).length).toBeGreaterThan(300);
    await captureComponent(page, principles, 'principles-desktop.png');
  });
  await check('Eight original Asset FAQ answers expand and collapse through keyboard controls', async () => {
    const items = page.locator('[data-asset-restoration="faq"] [data-asset-faq]');
    expect(await items.count()).toBe(8);
    const questions = [];
    for (const item of await items.all()) {
      await item.focus();
      if(await item.getAttribute('aria-expanded')==='true'){await page.keyboard.press('Enter');await expect(item).toHaveAttribute('aria-expanded','false')}
      await page.keyboard.press('Enter');
      await expect(item).toHaveAttribute('aria-expanded','true');
      const answer=item.locator('.framer-1n78og9');await expect(answer).toBeVisible();
      expect((await answer.innerText()).length).toBeGreaterThan(30);
      questions.push(await item.getAttribute('aria-label'));
      await page.keyboard.press('Space');await expect(item).toHaveAttribute('aria-expanded','false');
    }
    return {questions};
  });
}

async function contactChecks(page, context) {
  await open(page, '/contact');
  await check('Briefing request prepares a local draft with labelled fields and explicit not-sent feedback', async () => {
    const form = page.locator('[data-briefing-form]');
    await expect(form).toHaveCount(1);
    await form.getByRole('button', { name: 'Prepare request', exact: true }).click();
    expect(await form.locator(':invalid').count(), 'Native validation rejects an empty required request').toBeGreaterThan(0);
    await expect(form.locator('.sw-draft-preview')).toBeHidden();
    for (const [name, value] of [['name', 'Local QA Example'], ['email', 'qa@example.invalid'], ['organization', 'Synthetic QA organization'], ['details', 'Local browser verification only. This request must not be transmitted.']]) {
      const field = form.locator(`[name="${name}"]`);
      expect(await field.evaluate(el => !!el.labels?.length || !!el.getAttribute('aria-label'))).toBe(true);
      await field.fill(value);
    }
    const topic = form.locator('[name="topic"]');
    if (await topic.evaluate(el => el.tagName === 'SELECT')) {
      const value = await topic.locator('option').evaluateAll(options => options.find(option => option.value)?.value);
      expect(value).toBeTruthy(); await topic.selectOption(value);
    } else await topic.fill('Atlas briefing');
    await form.getByRole('button', { name: 'Prepare request', exact: true }).click();
    await expect(page.getByRole('status')).toContainText(/prepared locally|not sent/i);
    await expect(page.locator('[data-sw-contact]')).toContainText('Local QA Example');
    await expect(page.locator('[data-sw-contact]')).not.toContainText(/successfully sent|message delivered|we.received your/i);
    await page.screenshot({ path: path.join(output, 'contact-local-draft-desktop.png'), fullPage: true });
  });
  await check('Prepared briefing draft downloads its real local text', async () => {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download request', exact: true }).click();
    const download = await pending;
    const filename = path.join(output, 'contact-local-request.txt'); await download.saveAs(filename);
    const text = await readFile(filename, 'utf8');
    expect(text).toContain('Local QA Example'); expect(text).toContain('Synthetic QA organization');
    expect(text).toContain('qa@example.invalid'); expect(text).toMatch(/not (?:been )?sent|local/i);
    return { filename, suggestedFilename: download.suggestedFilename() };
  });
  await check('Prepared briefing draft copies through the actual clipboard action', async () => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
    await page.getByRole('button', { name: 'Copy request', exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Local QA Example');
    await expect(page.getByRole('status')).toContainText(/copied|not sent/i);
  });
}

async function mobileChecks() {
  const { context, page } = await fresh(390);
  await open(page, '/');
  await check('Mobile navigation locks document scrolling while open', async () => {
    const trigger = page.locator('[data-sw-mobile-toggle]'), menu = page.locator('[data-sw-mobile-menu]');
    await trigger.tap(); await expect(trigger).toHaveAttribute('aria-expanded', 'true'); await expect(menu).toBeVisible();
    const before = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 600); await page.waitForTimeout(350);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });
  await check('Mobile navigation contains keyboard focus and restores it on Escape', async () => {
    const trigger = page.locator('[data-sw-mobile-toggle]');
    if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.tap();
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement.closest('[data-sw-mobile-menu], [data-sw-mobile-toggle]')), 'Focus remains within open mobile navigation').toBe(true);
    }
    await page.screenshot({ path: path.join(output, 'mobile-navigation-open.png') });
    await page.keyboard.press('Escape'); await expect(trigger).toHaveAttribute('aria-expanded', 'false'); await expect(trigger).toBeFocused();
  });
  await check('Mobile primary link navigates and dismisses the menu', async () => {
    const trigger = page.locator('[data-sw-mobile-toggle]');
    if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.tap();
    await page.locator('[data-sw-mobile-menu]').getByRole('link', { name: 'Atlas', exact: true }).first().tap();
    await expect(page).toHaveURL(base + '/atlas');
    await expect(page.locator('[data-sw-mobile-toggle]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-sw-atlas]')).toBeVisible();
  });
  await check('Mobile Atlas selection remains usable with synthesized touch', async () => {
    await open(page, '/atlas');
    const atlas = page.locator('[data-sw-atlas]');
    await atlas.locator('[data-case="splendrel"]').tap();
    await atlas.getByRole('tab').nth(3).tap();
    await expect(atlas.getByRole('tabpanel')).toContainText('116.0');
    await expect(atlas.getByRole('tabpanel')).toContainText('21.62%');
    await atlas.screenshot({ path: path.join(output, 'atlas-mobile-splendrel.png') });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow).toBe(false);
  });
  await context.close(); contexts = contexts.filter(item => item !== context);
}

async function reducedMotionChecks() {
  const { context, page } = await fresh(390, 'reduce');
  await check('Reduced motion preserves readable homepage and immediate product selection', async () => {
    await open(page, '/');
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.locator('h1').evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(.9);
    await page.screenshot({ path: path.join(output, 'home-reduced-motion-390.png') });
    await open(page, '/platform');
    const selector = page.locator('[data-sw-product-selector]');
    await selector.getByRole('tab', { name: 'Meridian', exact: true }).click();
    await expect(selector.getByRole('tabpanel')).toContainText('Meridian');
    await selector.screenshot({ path: path.join(output, 'product-reduced-motion-390.png') });
    const animations = await page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').map(animation => ({ duration: animation.effect?.getTiming().duration, target: animation.effect?.target?.className || animation.effect?.target?.tagName })));
    return { runningAnimations: animations };
  });
  await context.close(); contexts = contexts.filter(item => item !== context);
}

try {
  if (!interactionsOnly) await captureMatrix();
  if (!viewsOnly) {
    const { context, page } = await fresh();
    await navChecks(page);
    await atlasChecks(page, '/atlas');
    await atlasChecks(page, '/');
    await selectorChecks(page);
    for(const [id,study] of Object.entries(productStudies))await check(`${id} conceptual workflow has three distinct, honest states`,async()=>{
      await open(page,'/products/'+id);const component=page.locator('[data-sw-concept]'),tabs=component.getByRole('tab');expect(await tabs.count()).toBe(3);const states=[];
      for(let i=0;i<3;i++){await tabs.nth(i).click();await expect(tabs.nth(i)).toHaveAttribute('aria-selected','true');const text=await component.getByRole('tabpanel').innerText();expect(text).toContain(study.stages[i].title);expect(text).toContain(study.stages[i].boundary);states.push(text)}
      expect(new Set(states).size).toBe(3);await tabs.last().focus();await page.keyboard.press('Home');await expect(tabs.first()).toHaveAttribute('aria-selected','true');return{states};
    });
    await contactChecks(page, context);
    await check('Privacy and Terms remain provisional and free of invented credentials', async () => {
      for (const route of ['/privacy-policy', '/terms']) {
        await open(page, route); const text = await page.locator('body').innerText();
        expect(text).toMatch(/provisional|draft|legal review/i);
        expect(text).not.toMatch(/(?:we are|is) SOC ?2 (?:certified|compliant)|ISO 27001 certified|audited by/i);
      }
    });
    await check('Authored article citations retain usable verified source links', async () => {
      const verifiedHosts = new Set(['bis.org', 'www.bis.org', 'gleif.org', 'www.gleif.org', 'w3.org', 'www.w3.org']);
      const citations = [];
      for (const route of articleRoutes) {
        await open(page, route);
        const links = page.locator('main a[href^="https://"]');
        expect(await links.count()).toBeGreaterThan(0);
        for (const link of await links.all()) {
          const href = await link.getAttribute('href');
          expect(verifiedHosts.has(new URL(href).hostname), `Authored source host: ${href}`).toBe(true);
          // Observe whether the application silently blocks its citation. A
          // temporary final listener prevents actual offsite navigation only
          // after reading the application's own event result.
          const permitted = await link.evaluate(anchor => {
            let appPrevented = null;
            const stopNavigation = event => {
              if (!event.composedPath().includes(anchor)) return;
              appPrevented = event.defaultPrevented;
              event.preventDefault();
            };
            document.addEventListener('click', stopNavigation);
            anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
            document.removeEventListener('click', stopNavigation);
            return appPrevented === false;
          });
          expect(permitted, `${href}: application permits the visible citation`).toBe(true);
          citations.push(href);
        }
      }
      return { citations: [...new Set(citations)], externalNavigation: 'Prevented by the QA observer after verifying application permission; remote availability is not claimed.' };
    });
    await context.close(); contexts = contexts.filter(item => item !== context);
    await mobileChecks();
    await reducedMotionChecks();
  }
  await check('All captured visible internal destinations respond successfully', async () => {
    for (const href of internalLinks) {
      const response = await fetch(base + href, { method: 'HEAD' });
      report.links.push({ href, status: response.status });
      expect(response.status, href).toBe(href.split('?')[0] === '/404' ? 404 : 200);
    }
    return { checked: internalLinks.size };
  });
  if (internalAnchors.size) await check('Captured cross-page anchors resolve to real destination elements', async () => {
    const { context, page } = await fresh();
    for (const href of internalAnchors) {
      await page.goto('about:blank');
      await page.goto(base + href, { waitUntil: 'domcontentloaded' });
      await page.locator('h1').waitFor(); await page.waitForTimeout(1300);
      const target = decodeURIComponent(new URL(href, base).hash.slice(1));
      expect(await page.evaluate(id => !!document.getElementById(id) || !!document.querySelector(`[name="${CSS.escape(id)}"]`), target), href).toBe(true);
    }
    await context.close(); contexts = contexts.filter(item => item !== context);
    return { checked: internalAnchors.size, anchors: [...internalAnchors] };
  });
} catch (error) {
  report.fatal = String(error);
  console.error(error);
} finally {
  for (const context of contexts) await context.close();
  await browser.close();
  report.finished = new Date().toISOString();
  report.summary = {
    passed: report.checks.filter(check => check.passed).length,
    failed: report.checks.filter(check => !check.passed).length,
    views: report.views.length, pageErrors: report.pageErrors.length,
    consoleErrors: report.consoleErrors.length, resourceFailures: report.resourceFailures.length,
    externalRequests: report.externalRequests.length, mutationRequests: report.mutationRequests.length
  };
  report.summary.success = !report.fatal && !report.summary.failed && !report.summary.pageErrors && !report.summary.consoleErrors && !report.summary.resourceFailures && !report.summary.externalRequests && !report.summary.mutationRequests;
  await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ output, ...report.summary, fatal: report.fatal || null }));
  if (report.fatal || report.summary.failed || report.summary.pageErrors || report.summary.consoleErrors || report.summary.resourceFailures || report.summary.externalRequests || report.summary.mutationRequests) process.exitCode = 1;
}

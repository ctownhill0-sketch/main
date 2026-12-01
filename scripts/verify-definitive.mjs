/** Focused current-build verification. Never starts/stops a server or overrides source styles. */
import { chromium, expect } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i < 0 ? fallback : process.argv[i + 1]; };
const base = new URL(arg('--base', 'http://127.0.0.1:3000')).origin;
const phase = arg('--phase', `definitive-${Date.now()}`);
if (!/^[a-z0-9][a-z0-9-]*$/.test(phase)) throw new Error('Use a unique lowercase phase containing letters, numbers and hyphens.');
const output = path.join('artifacts', 'definitive', 'qa', phase);
await mkdir(output, { recursive: false });
const before = JSON.parse(await readFile(arg('--baseline', 'artifacts/definitive/before/report.json'), 'utf8'));
const report = { phase, base, started: new Date().toISOString(), checks: [], screenshots: [], views: [], scenes: [], pageErrors: [], consoleErrors: [], failedRequests: [], resourceFailures: [], externalRequests: [], mutationRequests: [], limitations: ['Local Chromium emulation and synthesized keyboard/touch; not Safari/Firefox, physical devices or native screen readers.', 'Actual rendered captures; no CSS, opacity, content-visibility, motion-endpoint, screenshot masks or production-style overrides.', 'Financial checks cover the owner-supplied fictional aggregates only; no independent source evidence or financial operation is claimed.', 'This focused suite complements the existing whole-site route/HTTP/unit and ecosystem journey suites.'] };
let currentCheck = '';
const browser = await chromium.launch();
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function check(name, run) { currentCheck = name; try { const detail = await run(); report.checks.push({ name, passed: true, ...(detail || {}) }); console.log(`PASS ${name}`); } catch (error) { report.checks.push({ name, passed: false, error: String(error) }); console.log(`FAIL ${name}: ${error.message}`); } }
async function fresh(width = 1440, reducedMotion = 'no-preference') {
 const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 950 }, reducedMotion, deviceScaleFactor: 1, ...(width <= 390 ? { isMobile: true, hasTouch: true } : {}) });
 await context.route('**/*', route => { const req = route.request(), url = new URL(req.url()); if (!['GET', 'HEAD'].includes(req.method())) { report.mutationRequests.push({ check: currentCheck, url: req.url(), method: req.method() }); return route.abort('blockedbyclient'); } if (url.origin !== base && !['about:', 'blob:', 'data:'].includes(url.protocol)) { report.externalRequests.push({ check: currentCheck, url: req.url(), type: req.resourceType() }); return route.abort('blockedbyclient'); } return route.continue(); });
 const page = await context.newPage(); page.setDefaultTimeout(10000);
 page.on('pageerror', error => report.pageErrors.push({ check: currentCheck, page: page.url(), error: error.message }));
 page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push({ check: currentCheck, page: page.url(), error: message.text() }); });
 page.on('response', response => { if (response.status() >= 400) report.resourceFailures.push({ check: currentCheck, page: page.url(), url: response.url(), status: response.status() }); });
 page.on('requestfailed', req => report.failedRequests.push({ check: currentCheck, page: page.url(), url: req.url(), error: req.failure()?.errorText }));
 return { context, page };
}
async function withPage(width, run, reducedMotion = 'no-preference') { const { context, page } = await fresh(width, reducedMotion); try { return await run(page); } finally { await context.close(); } }
async function open(page, route = '/') { await page.goto('about:blank'); const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' }); expect(response?.status()).toBe(200); await page.locator('h1').waitFor(); await page.locator('[data-sw-atlas][data-sw-bound]').waitFor(); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1400); expect(await page.evaluate(() => scrollY)).toBe(0); }
async function settle(page) { await page.waitForTimeout(420); }
async function scrollPage(page) { for (let top = 0; top < await page.evaluate(() => document.documentElement.scrollHeight); top += Math.round(page.viewportSize().height * .72)) { await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), top); await page.waitForTimeout(150); } await page.waitForTimeout(600); }
async function screenshot(page, name, locator, fullPage = false) { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(180); const clip = locator ? await locator.boundingBox() : undefined; if (locator && (!clip || !clip.width || !clip.height)) throw new Error('Screenshot target has no geometry.'); const file = path.join(output, `${name}.png`); await page.screenshot({ path: file, fullPage: !!locator || fullPage, ...(clip ? { clip } : {}) }); report.screenshots.push({ check: currentCheck, file, page: page.url(), ...(clip ? { clip } : {}) }); }
async function noOverflow(page) { const geometry = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: innerWidth })); expect(geometry.scroll).toBeLessThanOrEqual(geometry.width); return geometry; }
async function noClippedAmounts(root) { const clipped = await root.locator('.si-financial-visual strong').evaluateAll(nodes => nodes.flatMap(node => { const range = document.createRange(); range.selectNodeContents(node); const text = range.getBoundingClientRect(), container = (node.closest('button') || node.closest('.si-completeness-row') || node.parentElement).getBoundingClientRect(); return text.left < container.left - 2 || text.right > container.right + 2 || text.top < container.top - 2 || text.bottom > container.bottom + 2 ? [{ text: node.textContent, textBounds: text.toJSON(), container: container.toJSON() }] : []; })); expect(clipped, 'Financial text fits its actual control or row').toEqual([]); }
const instrument = page => page.locator('[data-sw-atlas]');
const steps = root => root.getByRole('tablist', { name: 'Atlas investigation steps' }).getByRole('tab');
async function selectStep(root, index) { await steps(root).nth(index).click(); await expect(steps(root).nth(index)).toHaveAttribute('aria-selected', 'true'); await expect(root.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', await steps(root).nth(index).getAttribute('id')); }
async function canonicalAmounts(root, caseId, requireAll = false) { const text = await root.innerText(), allowed = caseId === 'bramvox' ? ['502.0', '242.0', '260.0'] : ['116.0', '21.62'], forbidden = caseId === 'bramvox' ? ['116.0', '21.62'] : ['502.0', '242.0', '260.0']; if (requireAll) for (const amount of allowed) expect(text).toContain(amount); for (const amount of forbidden) expect(text, `No foreign ${amount} in ${caseId}`).not.toContain(amount); for (const match of text.matchAll(/\$([0-9,.]+)\s*m\b/g)) expect(allowed, 'No invented monetary aggregate').toContain(match[1]); }
async function selectionKeys(root) { return root.locator('[data-atlas-select]').evaluateAll(nodes => [...new Set(nodes.map(node => node.dataset.atlasSelect))]); }
const selectionButton = (root, key) => root.locator(`[data-atlas-select="${key}"]`).first();
async function actualVisual(root) { return root.locator('.si-financial-visual').evaluate(el => { const base = el.getBoundingClientRect(); return { classes: [...el.classList], children: [...el.querySelectorAll('*')].map(child => { const r = child.getBoundingClientRect(), style = getComputedStyle(child); return { tag: child.tagName, class: child.getAttribute('class'), x: Math.round(r.x - base.x), y: Math.round(r.y - base.y), width: Math.round(r.width), height: Math.round(r.height), d: child.getAttribute('d'), points: child.getAttribute('points'), stroke: style.stroke, fill: style.fill, opacity: style.opacity, background: style.backgroundColor, color: style.color, border: style.borderColor, outline: style.outlineColor }; }), svgCount: el.querySelectorAll('svg').length, text: el.textContent.trim() }; }); }

for (const width of [1440, 1024, 768, 390, 320]) {
 await check(`Home natural opening, scroll, fonts and responsive geometry ${width}`, () => withPage(width, async page => {
  await open(page); await screenshot(page, `home-${width}-opening`);
  const heading = await page.locator('h1').first().evaluate(el => ({ text: el.textContent, rect: el.getBoundingClientRect().toJSON(), font: getComputedStyle(el).fontFamily, fontSize: getComputedStyle(el).fontSize }));
  const baseline = before.views.find(view => view.width === width)?.heading; expect(baseline, 'Matching pre-change baseline exists').toBeTruthy(); expect(heading.text).toBe(baseline.text); expect(heading.font).toBe(baseline.font); expect(heading.fontSize).toBe(baseline.fontSize);
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(heading.rect[key] - baseline.rect[key]), `Asset headline ${key} preserved`).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.fonts.check('16px "Host Grotesk"'))).toBe(true);
  await scrollPage(page); const geometry = await noOverflow(page); await noClippedAmounts(instrument(page)); await screenshot(page, `home-${width}-full`, null, true); await screenshot(page, `atlas-${width}-default`, instrument(page));
  const missingVisibleImages = await page.locator('img').evaluateAll(images => images.filter(image => { const r = image.getBoundingClientRect(); return r.width && r.height && (!image.complete || !image.naturalWidth); }).map(image => image.currentSrc)); expect(missingVisibleImages).toEqual([]);
  report.views.push({ width, heading, geometry });
 }));
 await check(`Navigation keyboard, dismissal, viewport bounds and scroll recovery ${width}`, () => withPage(width, async page => {
  await open(page); const mobile = width < 900, toggle = page.locator(mobile ? '[data-sw-mobile-toggle]' : '[data-sw-products-toggle]'), menu = page.locator(mobile ? '[data-sw-mobile-menu]' : '[data-sw-products-menu]');
  await expect(toggle).toBeVisible(); await toggle.focus(); await page.keyboard.press('Enter'); await expect(toggle).toHaveAttribute('aria-expanded', 'true'); await expect(menu).toBeVisible(); await settle(page);
  const bounds = await menu.boundingBox(); expect(bounds.x).toBeGreaterThanOrEqual(0); expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1); expect(bounds.y).toBeGreaterThanOrEqual(0); expect(bounds.y + bounds.height).toBeLessThanOrEqual(page.viewportSize().height + 1);
  if (mobile) { await page.getByRole('navigation', { name: 'Mobile primary' }).getByText('Browse products', { exact: true }).click(); await expect(menu.locator('a[href="/products/ai-workforce"]')).toBeVisible(); const scroll = await page.evaluate(() => scrollY); await page.mouse.wheel(0, 500); await page.waitForTimeout(250); expect(await page.evaluate(() => scrollY)).toBe(scroll); }
  else { await expect(menu.locator('a[data-product]')).toHaveCount(7); await expect(menu.locator('a[href="/products/ai-workforce"]')).toBeVisible(); }
  await screenshot(page, `navigation-${width}-${mobile ? 'mobile' : 'products'}-open`); await page.keyboard.press('Escape'); await expect(menu).toBeHidden(); await expect(toggle).toBeFocused(); await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.mouse.wheel(0, 400); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0); await noOverflow(page);
 }));
}

for (const width of [1440, 390]) {
 await check(`Home relationship, scope and assumption controls ${width}`, () => withPage(width, async page => {
  await open(page); const story = page.locator('[data-home-story][data-hs-bound]'); await story.waitFor(); await story.getByRole('tab', { name: 'Relationships', exact: true }).click();
  const relationNames = [], diagrams = [];
  for (const kind of ['obligation', 'ownership', 'guarantee', 'collateral']) { await story.locator(`[data-home-relation="${kind}"]`).click(); await expect(story.locator(`[data-home-relation="${kind}"]`)).toHaveAttribute('aria-pressed', 'true'); relationNames.push(await story.locator('.hs-stage-basis h4').innerText()); diagrams.push(await story.locator('.hs-relation-map').getAttribute('aria-label')); }
  expect(new Set(relationNames).size).toBe(4); expect(new Set(diagrams).size).toBe(4); await expect(story.locator('[data-home-follow]')).toHaveAttribute('aria-pressed', 'false'); await settle(page); await screenshot(page, `home-${width}-relationship-selected`, story.locator('.hs-story-stage'));
  await story.getByRole('tab', { name: 'Exposure', exact: true }).click(); await expect(story.locator('[data-home-scene-panel="exposure"]')).toBeVisible(); await expect(story.locator('.hs-scope-model > div')).toHaveCount(3);
  const atlas = instrument(page); await atlas.locator('[data-case="splendrel"]').click(); await story.locator('[data-atlas-jump-step="3"]').click(); await expect(steps(atlas).nth(3)).toHaveAttribute('aria-selected', 'true'); await expect(atlas.locator('[data-case="splendrel"]')).toHaveAttribute('aria-pressed', 'true'); await canonicalAmounts(atlas, 'splendrel', true);
  await story.getByRole('tab', { name: 'Scenarios', exact: true }).focus(); await page.keyboard.press('Enter'); const assumptions = [];
  for (const kind of ['default', 'collateral', 'guarantee']) { await story.locator(`[data-home-scenario="${kind}"]`).click(); await expect(story.locator(`[data-home-scenario="${kind}"]`)).toHaveAttribute('aria-pressed', 'true'); assumptions.push(await story.locator('.hs-scenario-question').innerText()); }
  expect(new Set(assumptions).size).toBe(3); await expect(story.locator('a[href="/atlas#ax-scenario-title"]')).toBeVisible(); await settle(page); await screenshot(page, `home-${width}-scenario-selected`, story.locator('.hs-story-stage')); await noOverflow(page);
 }));
 await check(`Home review bases, escaped question, clearing and evidence handoff ${width}`, () => withPage(width, async page => {
  await open(page); const review = page.locator('[data-home-review][data-hs-bound]'); await review.waitFor(); const panels = [];
  for (const kind of ['source', 'calculation', 'judgment']) { await review.locator(`[data-home-review-kind="${kind}"]`).click(); await expect(review.locator(`[data-home-review-kind="${kind}"]`)).toHaveAttribute('aria-selected', 'true'); panels.push(await review.getByRole('tabpanel').innerText()); } expect(new Set(panels).size).toBe(3);
  await review.locator('[data-home-question-record]').click(); await expect(review.locator('[data-home-question-status]')).toContainText('Enter a question');
  const note = '<img src=x onerror="window.definitiveInjected=true"> Which record supports this interpretation?'; await review.locator('[data-home-question]').fill(note); await review.locator('[data-home-question-record]').click(); await expect(review.locator('[data-home-question-output]')).toHaveText(note); await expect(review.locator('[data-home-question-output] img')).toHaveCount(0); expect(await page.evaluate(() => window.definitiveInjected)).toBeUndefined(); await expect(review.locator('[data-home-question-status]')).toContainText('page memory');
  await review.locator('[data-home-review-kind="source"]').click(); await expect(review.locator('[data-home-question-output]')).toHaveText(note); await settle(page); await screenshot(page, `home-${width}-investigation-question`, review);
  await review.locator('[data-home-question-clear]').click(); await expect(review.locator('[data-home-question]')).toHaveValue(''); await expect(review.locator('[data-home-question-output]')).toBeHidden();
  await page.locator('.hs-evidence-actions [data-atlas-jump-step="4"]').click(); await expect(steps(instrument(page)).last()).toHaveAttribute('aria-selected', 'true'); await expect(steps(instrument(page)).last()).toBeFocused(); await noOverflow(page);
 }));
 await check(`Home seven product architectures, maturity and institutional destinations ${width}`, () => withPage(width, async page => {
  await open(page); const ecosystem = page.locator('[data-home-ecosystem][data-hs-bound]'); await ecosystem.waitFor(); const productIds = ['atlas', 'meridian', 'aegis', 'strata', 'signet', 'relay', 'nexus'], expectedStatuses = [/In development/i, /In development/i, /Experimental/i, /Future concept/i, /Future concept/i, /Future concept/i, /Planned infrastructure/i], structures = [];
  for (let index = 0; index < productIds.length; index++) { const tab = ecosystem.locator(`[data-product-index="${index}"]`); await tab.click(); await expect(tab).toHaveAttribute('aria-selected', 'true'); const panel = ecosystem.getByRole('tabpanel'); await expect(panel.locator('.sw-status')).toHaveText(expectedStatuses[index]); await expect(panel.locator('a')).toHaveAttribute('href', productIds[index] === 'atlas' ? '/atlas' : `/products/${productIds[index]}`); const model = panel.locator('.hs-foundation-model'); await expect(model).toBeVisible(); expect(await model.getAttribute('aria-label')).toContain('Planned architecture'); structures.push(await model.locator('.is-relevant').count()); }
  expect(new Set(structures).size).toBeGreaterThan(1); await ecosystem.getByRole('tab').first().focus(); await page.keyboard.press('End'); await expect(ecosystem.getByRole('tab').last()).toHaveAttribute('aria-selected', 'true'); await settle(page); await screenshot(page, `home-${width}-platform-nexus`, ecosystem);
  await expect(page.locator('.hs-ai-link a')).toHaveAttribute('href', '/products/ai-workforce'); const engagement = page.locator('[data-sw-engagement]'); await expect(engagement.locator('article')).toHaveCount(3); expect(await engagement.locator('a').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(['/atlas', '/contact?topic=Design%20partnership%20discussion', '/contact']); await noOverflow(page);
 }));
 await check(`Atlas 10 distinct actual visual scenes, selections and exact aggregates ${width}`, () => withPage(width, async page => {
  await open(page); const root = instrument(page); await expect(steps(root)).toHaveCount(5);
  const types = { bramvox: ['si-scope-visual', 'si-path-visual', 'si-duplicate-visual', 'si-equation-visual', 'si-evidence-visual'], splendrel: ['si-concentration-visual', 'si-boundary-visual', 'si-completeness-visual', 'si-share-visual', 'si-evidence-visual'] };
  for (const caseId of ['bramvox', 'splendrel']) {
   await root.locator(`[data-case="${caseId}"]`).click(); await expect(root.locator(`[data-case="${caseId}"]`)).toHaveAttribute('aria-pressed', 'true');
   const signatures = [];
   for (let index = 0; index < 5; index++) {
    await selectStep(root, index); await settle(page); await canonicalAmounts(root, caseId, [0, 3].includes(index)); await noClippedAmounts(root); const panel = root.getByRole('tabpanel'); await expect(panel).toHaveAttribute('data-scene-case', caseId); await expect(root.locator(`.${types[caseId][index]}`)).toBeVisible();
    const visual = await actualVisual(root); expect(visual.children.length, 'Nonempty visual geometry').toBeGreaterThan(3); expect(visual.children.some(item => item.width > 20 && item.height > 10), 'Substantial financial geometry').toBe(true); signatures.push(digest(visual.children));
    const keys = await selectionKeys(root); expect(keys.length, 'Distinct interactive visual selections').toBeGreaterThanOrEqual(2); const [firstKey, secondKey] = keys;
    await selectionButton(root, firstKey).click(); await expect(panel).toHaveAttribute('data-selection', firstKey); await expect(selectionButton(root, firstKey)).toHaveAttribute('aria-pressed', 'true'); const firstInspector = await root.locator('.si-inspector').innerText(); await steps(root).nth(index).focus(); await settle(page); const firstSelectionVisual = await actualVisual(root);
    await selectionButton(root, secondKey).focus(); await page.keyboard.press('Enter'); await expect(panel).toHaveAttribute('data-selection', secondKey); await expect(selectionButton(root, secondKey)).toHaveAttribute('aria-pressed', 'true'); const secondInspector = await root.locator('.si-inspector').innerText(); expect(secondInspector).not.toBe(firstInspector); await steps(root).nth(index).focus(); await settle(page); expect(digest((await actualVisual(root)).children), 'Selection visibly changes financial composition').not.toBe(digest(firstSelectionVisual.children)); await canonicalAmounts(root, caseId);
    await screenshot(page, `atlas-${width}-${caseId}-step-${index + 1}`, root); report.scenes.push({ width, caseId, step: index + 1, type: types[caseId][index], geometrySignature: signatures.at(-1), svgCount: visual.svgCount, selections: [firstKey, secondKey], inspectorChanged: firstInspector !== secondInspector });
   }
   expect(new Set(signatures).size, 'Every step changes actual geometry, not just explanatory prose').toBe(5);
  }
  await noOverflow(page);
 }));
 await check(`Atlas current-case reset and accessible workflow keyboard ${width}`, () => withPage(width, async page => {
  await open(page); const root = instrument(page);
  for (const caseId of ['bramvox', 'splendrel']) {
   const caseButton = root.locator(`[data-case="${caseId}"]`); await caseButton.focus(); await page.keyboard.press('Space'); await expect(caseButton).toHaveAttribute('aria-pressed', 'true'); await selectStep(root, 0); const defaultSelection = await root.getByRole('tabpanel').getAttribute('data-selection');
   await steps(root).first().focus(); await page.keyboard.press('ArrowRight'); await expect(steps(root).nth(1)).toHaveAttribute('aria-selected', 'true'); await expect(steps(root).nth(1)).toBeFocused(); await page.keyboard.press('End'); await expect(steps(root).last()).toHaveAttribute('aria-selected', 'true'); await page.keyboard.press('Home'); await expect(steps(root).first()).toHaveAttribute('aria-selected', 'true'); await page.keyboard.press('ArrowLeft'); await expect(steps(root).last()).toHaveAttribute('aria-selected', 'true');
   const keys = await selectionKeys(root); await selectionButton(root, keys[1]).click(); await root.locator('[data-atlas-reset]').click(); await expect(caseButton).toHaveAttribute('aria-pressed', 'true'); await expect(steps(root).first()).toHaveAttribute('aria-selected', 'true'); await expect(root.getByRole('tabpanel')).toHaveAttribute('data-selection', defaultSelection); await canonicalAmounts(root, caseId, true); await screenshot(page, `atlas-${width}-${caseId}-current-case-reset`, root);
  }
 }));
}

await check('Narrow 320px canonical states retain full financial text and usable controls', () => withPage(320, async page => {
 await open(page); const root = instrument(page);
 for (const caseId of ['bramvox', 'splendrel']) { await root.locator(`[data-case="${caseId}"]`).click(); for (let index = 0; index < 5; index++) { await selectStep(root, index); await settle(page); await canonicalAmounts(root, caseId, [0, 3].includes(index)); await noClippedAmounts(root); const keys = await selectionKeys(root); await selectionButton(root, keys.at(-1)).click(); await noClippedAmounts(root); await noOverflow(page); await screenshot(page, `atlas-320-${caseId}-step-${index + 1}`, root); } }
}));

await check('Desktop scroll narrative follows chapters and preserves a manual choice', () => withPage(1440, async page => {
 await open(page); const story = page.locator('[data-home-story][data-hs-bound]'); await story.waitFor(); await expect(story.locator('[data-home-follow]')).toHaveAttribute('aria-pressed', 'true');
 const chapter = name => story.locator(`[data-home-chapter="${name}"]`);
 await chapter('scenarios').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * .25, behavior: 'instant' })); await expect(story).toHaveAttribute('data-home-scene', 'scenarios');
 await story.getByRole('tab', { name: 'Relationships', exact: true }).click(); await expect(story.locator('[data-home-follow]')).toHaveAttribute('aria-pressed', 'false'); await chapter('exposure').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * .25, behavior: 'instant' })); await settle(page); await expect(story).toHaveAttribute('data-home-scene', 'relationships'); await screenshot(page, 'home-1440-manual-scroll-choice', story.locator('.hs-story-stage'));
}));

await check('Atlas reduced motion retains final financial state and keyboard interaction', () => withPage(390, async page => {
 await open(page); const root = instrument(page); await selectStep(root, 3); await canonicalAmounts(root, 'bramvox', true);
 const story = page.locator('[data-home-story][data-hs-bound]'); await expect(story.locator('[data-home-follow]')).toBeDisabled(); await expect(story.locator('[data-home-follow]')).toHaveAttribute('aria-pressed', 'false'); await story.getByRole('tab', { name: 'Scenarios', exact: true }).click(); await expect(story.locator('[data-home-scene-panel="scenarios"]')).toBeVisible();
 const styles = await root.locator('.si-financial-visual, .si-financial-visual *, .si-inspector').evaluateAll(nodes => nodes.map(node => { const style = getComputedStyle(node); return { transition: style.transitionDuration, animation: style.animationDuration }; }));
 const seconds = value => value.split(',').map(x => x.trim().endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x)); for (const style of styles) for (const duration of [...seconds(style.transition), ...seconds(style.animation)]) expect(duration).toBeLessThanOrEqual(.01);
 await root.locator('[data-case="splendrel"]').focus(); await page.keyboard.press('Enter'); await canonicalAmounts(root, 'splendrel'); await selectStep(root, 4); await root.locator('[data-atlas-select]').nth(1).focus(); await page.keyboard.press('Space'); await expect(root.locator('[data-atlas-select]').nth(1)).toHaveAttribute('aria-pressed', 'true'); await screenshot(page, 'atlas-390-reduced-motion-evidence', root); await noOverflow(page);
}, 'reduce'));

await check('Browser, resource and transport health', async () => { for (const key of ['pageErrors', 'consoleErrors', 'failedRequests', 'resourceFailures', 'externalRequests', 'mutationRequests']) expect(report[key], key).toEqual([]); });
report.finished = new Date().toISOString(); report.passed = report.checks.every(check => check.passed); report.summary = { total: report.checks.length, passed: report.checks.filter(check => check.passed).length, failed: report.checks.filter(check => !check.passed).length, screenshots: report.screenshots.length };
await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2)); await browser.close(); console.log(JSON.stringify(report.summary)); if (!report.passed) process.exitCode = 1;

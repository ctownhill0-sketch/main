// Refinement QA (20 Nov 2026), runnable in chromium, webkit or firefox (Playwright engines).
// 1. Every public route at 1440 and 390: page errors, failed same-origin requests, horizontal
//    overflow, visible text under 11 px, images that failed to decode.
// 2. The four product-signature interactions, the Relay word reveal and the Home workflow srcset swap,
//    including keyboard operation and reduced motion (same states, zero running animations).
// 3. Canonical financial values where they are shown.
// Usage: node scripts/verify-refinement.mjs --browser webkit --out artifacts/refinement-20261120/qa-webkit.json
import playwright from 'playwright';
import {readFile, writeFile} from 'node:fs/promises';

const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const base = arg('--base', 'http://127.0.0.1:3000'), engine = arg('--browser', 'chromium'), out = arg('--out');
const routesFile = JSON.parse(await readFile('docs/five-new/ROUTES.json', 'utf8'));
const routes = (Array.isArray(routesFile) ? routesFile : routesFile.routes || Object.values(routesFile)).map(r => typeof r === 'string' ? r : r.route || r.path).filter(Boolean);
const browser = await playwright[engine].launch();
const report = {recorded: new Date().toISOString(), engine, version: browser.version(), base, routes: [], checks: [], failures: []};
const check = (name, ok, detail = '') => {report.checks.push({name, ok, detail}); if (!ok) report.failures.push(`${name}: ${detail}`); console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : detail);};

async function page(width, {reduced = false} = {}) {
  const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}, reducedMotion: reduced ? 'reduce' : 'no-preference'});
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push('pageerror: ' + e.message));
  p.on('requestfailed', r => {if (r.url().startsWith(base)) p.errors.push('requestfailed: ' + r.url().replace(base, '') + ' ' + (r.failure()?.errorText || ''));});
  p.on('response', r => {if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith('/404')) p.errors.push(`http ${r.status()}: ${r.url().replace(base, '')}`);});
  return {ctx, p};
}
async function settle(p) {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(90);}
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
}

// 1. Route sweep
for (const width of [1440, 390]) for (const route of routes) {
  const {ctx, p} = await page(width);
  await p.goto(base + route, {waitUntil: 'load', timeout: 60000}); await p.waitForTimeout(500); await settle(p);
  const m = await p.evaluate(() => {
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const small = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {const n = walker.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      if (r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && +cs.opacity > .05 && parseFloat(cs.fontSize) < 11 && !el.closest('[aria-hidden=true],.ps-visually-hidden,.sw-skip,noscript,script,style')) small.push(n.textContent.trim().slice(0, 30) + ' @' + cs.fontSize);}
    const broken = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getBoundingClientRect().width > 0).map(i => i.currentSrc || i.src);
    return {overflow, small: small.slice(0, 5), broken};
  });
  report.routes.push({route, width, errors: p.errors, ...m});
  if (p.errors.length || m.overflow > 1 || m.small.length || m.broken.length) report.failures.push(`${route}@${width}: ${[...p.errors, m.overflow > 1 ? 'overflow ' + m.overflow : '', ...m.small.map(s => 'small text ' + s), ...m.broken.map(s => 'broken image ' + s)].filter(Boolean).join('; ')}`);
  await ctx.close();
}
console.log(engine, 'route sweep:', report.routes.length, 'views,', report.failures.length, 'with findings');

// 2. Interactions
for (const reduced of [false, true]) {
  const tag = reduced ? ' [reduced motion]' : '';
  for (const width of [1440, 390]) {
    const {ctx, p} = await page(width, {reduced});
    const animations = () => p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !a.effect?.target?.closest?.('[data-strand-atmosphere],canvas')).length);

    await p.goto(base + '/products/nexus', {waitUntil: 'load'});
    await p.locator('[data-ps-product="aegis"]').click();
    check(`Nexus selection updates courses @${width}${tag}`, await p.locator('[data-ps-course="identity"]').getAttribute('data-active') === 'false' && /Aegis would draw on 7 of 10/.test(await p.locator('[data-ps-summary]').textContent()));
    await p.locator('[data-ps-product="aegis"]').focus(); await p.keyboard.press('ArrowRight');
    check(`Nexus arrow key moves selection @${width}${tag}`, await p.locator('[data-ps-product="strata"]').getAttribute('aria-pressed') === 'true');
    if (reduced) check(`Nexus no animations under reduced motion @${width}`, await animations() === 0);

    await p.goto(base + '/products/aegis', {waitUntil: 'load'});
    await p.locator('[data-ps-alert="refinance"]').click();
    check(`Aegis selects a signal @${width}${tag}`, (await p.locator('.ps-detail [data-ps-field="name"]').textContent()) === 'Refinancing dependency');
    await p.locator('[data-ps-filter="Documentation"]').click();
    check(`Aegis filter never describes a hidden signal @${width}${tag}`, (await p.locator('.ps-detail [data-ps-field="name"]').textContent()) === 'Collateral evidence gap' && await p.locator('[data-ps-alert-row="refinance"]').isHidden());
    if (reduced) check(`Aegis no animations under reduced motion @${width}`, await animations() === 0);

    await p.goto(base + '/products/strata', {waitUntil: 'load'});
    await p.locator('[data-ps-scenario="40"]').click();
    const strata = await p.locator('[data-ps-result]').allTextContents();
    check(`Strata 40-unit scenario follows the waterfall @${width}${tag}`, strata[0].startsWith('40 of 55') && strata[1].startsWith('0 of 25') && strata[2].startsWith('0 of 20'), strata.join(' | '));
    await p.locator('[data-ps-scenario="100"]').click();
    check(`Strata full scenario meets every claim @${width}${tag}`, (await p.locator('[data-ps-result]').allTextContents()).every(t => /^(\d+) of \1 units recovered$/.test(t)));

    await p.goto(base + '/products/meridian', {waitUntil: 'load'});
    await p.locator('[data-ps-node="registry"]').click();
    check(`Meridian ledger switches both sides @${width}${tag}`, /Tokenized security/.test(await p.locator('[data-ps-node-field="type"]').textContent()) && /Transfer restrictions/.test(await p.locator('[data-ps-node-field="gap"]').textContent()));

    await p.goto(base + '/products/relay', {waitUntil: 'load'});
    const statement = p.locator('[data-relay-reveal]');
    await statement.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    // Wait for the one-shot word appear to finish (bounded), then judge the settled state.
    await p.waitForFunction(() => !document.querySelector('[data-relay-reveal]').getAnimations({subtree: true}).some(a => a.playState === 'running'), null, {timeout: 6000}).catch(() => {});
    const words = await statement.evaluate(el => [...el.querySelectorAll('.rx-word')].map(w => ({o: +getComputedStyle(w).opacity, c: getComputedStyle(w).color})));
    const lum = c => {const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(v => {v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;}); return .2126 * r + .7152 * g + .0722 * b;};
    const bgL = lum('rgb(11, 11, 11)'), ratio = c => (lum(c) + .05) / (bgL + .05);
    check(`Relay statement ends fully legible @${width}${tag}`, words.length > 10 && words.every(w => w.o > .99 && ratio(w.c) >= 4.5), JSON.stringify(words.slice(0, 2)));

    await p.goto(base + '/', {waitUntil: 'load'}); await p.waitForTimeout(1500);
    const proc = p.locator('[data-platform-process]').first();
    await proc.scrollIntoViewIfNeeded(); await proc.locator('[data-platform-step="2"]').click(); await p.waitForTimeout(900);
    const img = await proc.locator('[data-platform-process-image]').evaluate(i => ({src: i.getAttribute('src'), current: i.currentSrc, srcset: i.getAttribute('srcset') || ''}));
    check(`Home workflow swap shows the selected stage's photograph @${width}${tag}`, /1f3a9eb4/.test(img.src) && /1f3a9eb4/.test(img.current) && /1f3a9eb4/.test(img.srcset), JSON.stringify(img));
    check(`Home workflow keeps canonical reconcile figures @${width}${tag}`, /\$502\.0m/.test(await proc.textContent()) && /\$260\.0m/.test(await proc.textContent()));
    check(`Home closing keeps the retired sections' links @${width}${tag}`, await p.locator('.ch-closing a[href="/company/design-partnerships"]').count() === 1 && await p.locator('.ch-closing a[href="/company/vision"]').count() === 1);
    if (p.errors.length) report.failures.push(`interactions@${width}${tag}: ${p.errors.join('; ')}`);
    await ctx.close();
  }
}
// Atlas investigation file, then leave the page (the Chromium phone-emulation suite saw a renderer crash
// after this flow; this checks each engine with the same steps). isMobile is unsupported in Firefox.
for (const width of [1440, 390]) {
  const ctx = await browser.newContext({viewport: {width, height: width < 600 ? 844 : 900}, ...(width < 600 && engine !== 'firefox' ? {isMobile: true, hasTouch: true} : {})});
  const p = await ctx.newPage(); let crashed = false; p.on('crash', () => {crashed = true;}); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + '/atlas', {waitUntil: 'load'});
  const inv = p.locator('[data-atlas-investigation]'), bvx = inv.locator('[data-ai-case="bramvox"]');
  await bvx.locator('[data-ai-ack]').check(); await bvx.locator('[data-ai-action="ready"]').click();
  const state = await bvx.locator('[data-ai-state]').textContent(), status = await inv.locator('[data-ai-status]').textContent();
  await inv.locator('[data-ai-select="splendrel"]').click();
  const spl = await inv.evaluate(r => r.querySelector('[data-ai-case="splendrel"]')?.innerText || '');
  let left = true; try {await p.goto(base + '/products/meridian', {waitUntil: 'load'});} catch {left = false;}
  check(`Atlas investigation review, switch and leave @${width}`, state === 'Ready for human review' && /local only/.test(status) && /\$116\.0m/.test(spl) && /21\.62%/.test(spl) && left && !crashed && !errs.length, JSON.stringify({state, left, crashed, errs}));
  await ctx.close().catch(() => {});
}
{const {ctx, p} = await page(1440); await p.goto(base + '/atlas', {waitUntil: 'load'}); const t = await p.textContent('body');
  check('Atlas canonical values present and separate', ['$502.0m', '$242.0m', '$260.0m', '$116.0m', '21.62%'].every(v => t.includes(v))); await ctx.close();}

await browser.close();
report.summary = {views: report.routes.length, checks: report.checks.length, passed: report.checks.filter(c => c.ok).length, failures: report.failures.length};
console.log(engine, JSON.stringify(report.summary));
if (out) await writeFile(out, JSON.stringify(report, null, 1));

// Browser verification for the Home proof sections (1 Dec 2026).
// Usage: node scripts/verify-homepage-proof-sections.mjs --base http://127.0.0.1:3100 --out artifacts/homepage-proof-sections
// Checks: section screenshots at 1440/1024/768/390/360; ledger-filter and sector-tab keyboard use; no horizontal
// overflow at 360; CLS < 0.1 while scrolling Home; no photograph repeated on Home; text contrast >= 4.5:1 in the
// new sections (manual WCAG computation, no axe dependency); no console/page errors on /, /atlas,
// /products/ai-workforce and /resources/demonstrations. Exits non-zero if any check fails.
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from '@playwright/test';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const base = arg('--base', 'http://127.0.0.1:3000'), out = path.resolve(arg('--out', 'artifacts/homepage-proof-sections'));
fs.mkdirSync(path.join(out, 'screens'), {recursive: true});
const sections = [['1-counted-once', '[data-hp-flow]'], ['2-activity-ledger', '[data-hp-ledger]'], ['3-always-a-person', '#home-always-a-person'], ['4-method-strip', '#home-working-atlas'], ['5-status-band', '#home-what-works-today'], ['6-sector-tabs', '[data-hp-tabs]']];
const report = {base, checks: [], failed: 0};
const check = (name, ok, detail = '') => { report.checks.push({name, ok, detail}); if (!ok) report.failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const hideFixedHeader = p => p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); if ((s.position === 'fixed' || s.position === 'sticky') && r.top < 5 && r.height < 140) el.style.visibility = 'hidden'; } });

const browser = await chromium.launch();
try {
  // Screenshots and overflow at five widths.
  for (const width of [1440, 1024, 768, 390, 360]) {
    const ctx = await browser.newContext({viewport: {width, height: 900}, deviceScaleFactor: width > 500 ? 1 : 2});
    const p = await ctx.newPage();
    await p.goto(base + '/', {waitUntil: 'load'}); await p.waitForTimeout(1500); await hideFixedHeader(p);
    for (const [name, sel] of sections) {
      const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(1300);
      await l.screenshot({path: path.join(out, 'screens', `after-${name}-${width}.jpg`), type: 'jpeg', quality: 72});
    }
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(`no horizontal overflow at ${width}px`, overflow <= 0, `scrollWidth - innerWidth = ${overflow}`);
    await ctx.close();
  }

  // Keyboard: ledger filters and sector tabs.
  {
    const p = await browser.newPage({viewport: {width: 1440, height: 900}});
    await p.goto(base + '/', {waitUntil: 'load'}); await p.waitForTimeout(1500);
    const ledger = p.locator('[data-hp-ledger]'); await ledger.scrollIntoViewIfNeeded();
    const rows = () => ledger.locator('tbody tr:visible').count();
    await ledger.locator('[data-hp-filter=all]').focus();
    const expected = {import: 3, review: 3, calculate: 1, export: 2};
    let ok = true; const seen = [];
    for (const key of ['import', 'review', 'calculate', 'export']) { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); const n = await rows(); seen.push(`${key}:${n}`); ok &&= n === expected[key] && await ledger.locator(`[data-hp-filter=${key}]`).getAttribute('aria-pressed') === 'true'; }
    for (let i = 0; i < 4; i++) await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Space'); ok &&= await rows() === 9;
    check('ledger filters work by keyboard (Tab + Enter/Space)', ok, seen.join(' ') + ' all:' + await rows());
    const tabs = p.locator('[data-hp-tabs]'); await tabs.scrollIntoViewIfNeeded();
    await tabs.locator('[role=tab]').first().focus();
    const order = []; const heights = new Set();
    for (let i = 0; i < 5; i++) { await p.keyboard.press('ArrowRight'); order.push(await p.evaluate(() => document.activeElement.dataset.hpTab)); heights.add(await tabs.evaluate(e => Math.round(e.getBoundingClientRect().height))); }
    await p.keyboard.press('End'); const end = await p.evaluate(() => document.activeElement.dataset.hpTab);
    await p.keyboard.press('Home'); const home = await p.evaluate(() => document.activeElement.dataset.hpTab);
    check('sector tabs: Arrow/Home/End keyboard with one visible panel', order.join() === 'asset-management,private-equity,investment-banking,corporate-finance,private-credit' && end === 'corporate-finance' && home === 'private-credit' && await tabs.locator('[data-hp-panel]:visible').count() === 1, order.join('>'));
    check('sector tabs: no layout shift between tabs at 1440px', heights.size === 1, [...heights].join(','));
    await p.close();
  }

  // CLS while scrolling Home, and photo uniqueness on the live page.
  for (const width of [1440, 390]) {
    const p = await browser.newPage({viewport: {width, height: 900}});
    await p.goto(base + '/', {waitUntil: 'load'}); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__cls = 0; new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({type: 'layout-shift', buffered: false}); });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 400) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(120); }
    await p.waitForTimeout(800);
    const cls = await p.evaluate(() => window.__cls);
    check(`CLS while scrolling Home at ${width}px < 0.1`, cls < 0.1, cls.toFixed(4));
    if (width === 1440) {
      const photos = await p.evaluate(() => [...document.querySelectorAll('img')].map(i => (i.currentSrc || i.src)).filter(s => /\/media\/r\/|__story-asset|\/media\//.test(s)).map(s => new URL(s).pathname.replace(/-\d+\.jpg$/, '').replace(/\.jpg$/, '')));
      const dup = photos.filter((s, i) => photos.indexOf(s) !== i);
      check('no photograph appears twice on Home', dup.length === 0, dup.join(', ') || `${photos.length} photographs`);
    }
    await p.close();
  }

  // Manual contrast check (WCAG 2.x relative luminance) for text in the new sections and cards.
  {
    const p = await browser.newPage({viewport: {width: 1440, height: 900}});
    await p.goto(base + '/', {waitUntil: 'load'}); await p.waitForTimeout(1500);
    for (const sel of ['[data-hp-ledger]', '[data-hp-tabs]']) { await p.locator(sel).scrollIntoViewIfNeeded(); }
    const results = await p.evaluate(sels => {
      const parse = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
      const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
      const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
      const bgOf = el => { const layers = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } } let base = [11, 11, 11]; for (const l of layers.reverse()) base = over(l, base); return base; };
      const rows = [];
      for (const sel of sels) for (const el of document.querySelectorAll(sel + ' *')) {
        if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
        if (el.closest('.hp-sr,.arc-sr,[hidden],.arc-more-panel')) continue;
        const fg = parse(getComputedStyle(el).color), bg = bgOf(el), fgc = over(fg, bg);
        const [a, b] = [lum(fgc), lum(bg)].sort((x, y) => y - x);
        rows.push({sel, text: el.textContent.trim().slice(0, 40), ratio: +((a + .05) / (b + .05)).toFixed(2)});
      }
      return rows;
    }, ['[data-hp-flow]', '[data-hp-ledger]', '#home-always-a-person', '#home-working-atlas', '#home-what-works-today', '[data-hp-tabs]', '[data-analyst-role-cards]']);
    const low = results.filter(r => r.ratio < 4.5);
    const min = results.reduce((m, r) => r.ratio < m.ratio ? r : m, {ratio: 99});
    check('text contrast >= 4.5:1 in the new sections (manual computation)', low.length === 0, `${results.length} text elements, minimum ${min.ratio}:1 ("${min.text}")${low.length ? ' LOW: ' + low.map(r => `${r.ratio} "${r.text}"`).join('; ') : ''}`);
    report.contrast = {elements: results.length, minimum: min, low};
    await p.close();
  }

  // Console and page errors on the four routes that reuse older renderers.
  for (const route of ['/', '/atlas', '/products/ai-workforce', '/resources/demonstrations']) {
    const p = await browser.newPage({viewport: {width: 1440, height: 900}});
    const errors = []; p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const res = await p.goto(base + route, {waitUntil: 'load'}); await p.waitForTimeout(2000);
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 900) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(80); }
    check(`${route} renders (HTTP ${res.status()}) without console errors`, res.status() === 200 && errors.length === 0, errors.slice(0, 3).join(' | '));
    await p.close();
  }
} finally {
  await browser.close();
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`${report.checks.length - report.failed}/${report.checks.length} passed; report ${path.join(out, 'report.json')}`);
  process.exitCode = report.failed ? 1 : 0;
}

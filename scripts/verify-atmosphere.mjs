// Browser verification for the homepage Strand atmosphere (continuous motion,
// visibility, unobtrusive pause, reduced motion, navigation and page restore).
// Usage: node scripts/verify-atmosphere.mjs [--base http://127.0.0.1:3000] [--out dir]
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';

const arg = name => {const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined;};
const base = arg('--base') || 'http://127.0.0.1:3000';
const out = arg('--out') || `artifacts/atmosphere-${new Date().toISOString().slice(0, 10)}`;
await mkdir(out, {recursive: true});
const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']});
// Perceptible field coverage: share of viewport pixels the WebGL layer brightens by >= 6
// levels (same moment, layer shown vs hidden). Measured identically on the pre-fix build
// (19 Nov 2026): 0.0022 at 1440px and 0.0001 at 390px, i.e. effectively invisible. The
// brief asks for "slightly more visible", so thresholds require a clear multiple of that.
const MIN_SHARE = {1440: 0.008, 390: 0.0015};
const results = [], errors = [];
const check = (name, ok, detail) => {results.push({name, ok: !!ok, detail}); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);};

const read = page => page.evaluate(() => {
  const r = document.querySelector('#home-atmosphere'); if (!r) return null;
  const d = r.strandAtmosphereDiagnostics || {}, b = r.querySelector('[data-strand-toggle]');
  const box = b && !b.hidden && getComputedStyle(b).display !== 'none' ? b.getBoundingClientRect() : null;
  return {state: r.dataset.strandState, rendered: r.dataset.strandRendered === 'true', frames: d.frames || 0, points: d.pointCount || 0,
    button: b ? {visible: !!box, w: box ? Math.round(box.width) : 0, h: box ? Math.round(box.height) : 0, name: b.getAttribute('aria-label') || b.textContent.trim(), pressed: b.getAttribute('aria-pressed'), visibleText: [...b.childNodes].filter(n => n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'svg' && getComputedStyle(n).clipPath === 'none')).map(n => n.textContent.trim()).join('')} : null};
});
async function fieldShare(page, file) {
  const mount = '#home-atmosphere [data-strand-mount]';
  const on = await page.screenshot({path: file});
  await page.evaluate(m => document.querySelector(m).style.visibility = 'hidden', mount);
  const off = await page.screenshot({path: file.replace('.png', '-nofield.png')});
  await page.evaluate(m => document.querySelector(m).style.visibility = '', mount);
  return page.evaluate(async ([a, b]) => {
    const pixels = async src => {const img = new Image(); img.src = 'data:image/png;base64,' + src; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data;};
    const [p, q] = [await pixels(a), await pixels(b)]; let n = 0;
    for (let i = 0; i < p.length; i += 4) {const l = (d, j) => .2126 * d[j] + .7152 * d[j + 1] + .0722 * d[j + 2]; if (l(p, i) - l(q, i) >= 6) n++;}
    return +(n / (p.length / 4)).toFixed(4);
  }, [on.toString('base64'), off.toString('base64')]);
}

async function context(width, height, reducedMotion = 'no-preference') {
  const ctx = await browser.newContext({viewport: {width, height}, reducedMotion});
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${width}: ${e.message}`));
  page.on('console', m => m.type() === 'error' && errors.push(`${width} console: ${m.text()}`));
  return {ctx, page};
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  const {ctx, page} = await context(width, height);
  await page.goto(base + '/', {waitUntil: 'load'});
  await page.waitForTimeout(1500);
  let s = await read(page);
  check(`${width} autoplays on load`, s?.state === 'moving' && s.rendered, s);
  check(`${width} control is small and icon-only`, s?.button?.visible && s.button.w <= 40 && s.button.h <= 40 && s.button.visibleText === '' && /pause/i.test(s.button.name), s?.button);
  await page.waitForTimeout(13500);
  const f1 = (await read(page)).frames; await page.waitForTimeout(1000); s = await read(page);
  check(`${width} still moving after 15s (continuous)`, s.state === 'moving' && s.frames > f1, {state: s.state, f1, f2: s.frames});
  const share = await fieldShare(page, `${out}/home-${width}-15s.png`);
  check(`${width} particle field is perceptibly visible`, share >= MIN_SHARE[width], {share, min: MIN_SHARE[width]});
  // Pause persists through navigation.
  // Keyboard operation: focus the control and press Space.
  await page.focus('#home-atmosphere [data-strand-toggle]'); await page.keyboard.press('Space');
  const k1 = (await read(page)).frames; await page.waitForTimeout(600); s = await read(page);
  check(`${width} keyboard pause stops motion (constant name, aria-pressed=true)`, s.state === 'paused' && s.frames === k1 && s.button.pressed === 'true' && s.button.name === 'Pause background motion', s);
  await page.goto(base + '/atlas', {waitUntil: 'load'}); await page.goto(base + '/', {waitUntil: 'load'}); await page.waitForTimeout(1200);
  s = await read(page);
  check(`${width} pause remembered after navigation`, s.state === 'paused' && s.button.pressed === 'true', s);
  await page.click('#home-atmosphere [data-strand-toggle]'); await page.waitForTimeout(600);
  s = await read(page);
  check(`${width} resume restarts motion`, s.state === 'moving' && s.button.pressed === 'false', s);
  // Real back navigation.
  await page.goto(base + '/atlas', {waitUntil: 'load'}); await page.goBack({waitUntil: 'load'}); await page.waitForTimeout(1500);
  const b1 = (await read(page)).frames; await page.waitForTimeout(800); s = await read(page);
  check(`${width} moving after back navigation`, s.state === 'moving' && s.frames > b1, s);
  // Back/forward cache restoration (persisted pagehide/pageshow).
  await page.evaluate(() => {dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true})); dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));});
  await page.waitForTimeout(1500);
  const p1 = (await read(page)).frames; await page.waitForTimeout(800); s = await read(page);
  check(`${width} resumes after bfcache restore`, s.state === 'moving' && s.rendered && s.frames > p1, s);
  // Offscreen pause.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(800);
  const o1 = (await read(page)).frames; await page.waitForTimeout(800); s = await read(page);
  check(`${width} no frames drawn while offscreen`, s.frames === o1, {o1, o2: s.frames, state: s.state});
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
  const r1 = (await read(page)).frames; await page.waitForTimeout(800); s = await read(page);
  check(`${width} resumes when scrolled back into view`, s.state === 'moving' && s.frames > r1, s);
  await ctx.close();
}

{
  const {ctx, page} = await context(1440, 900, 'reduce');
  await page.goto(base + '/', {waitUntil: 'load'}); await page.waitForTimeout(1500);
  const a = await read(page); await page.waitForTimeout(1500); const b = await read(page);
  check('reduced motion: still field shown, no continuous frames, no pause control', b.state === 'reduced' && b.frames === a.frames && !b.button.visible, b);
  await page.screenshot({path: `${out}/home-1440-reduced.png`});
  await ctx.close();
}

check('no page or console errors', errors.length === 0, errors);
await browser.close();
const failed = results.filter(r => !r.ok).length;
await writeFile(`${out}/report.json`, JSON.stringify({base, finished: new Date().toISOString(), checks: results.length, failed, results, errors}, null, 1));
console.log(`\n${results.length - failed}/${results.length} pass`);
process.exitCode = failed ? 1 : 0;

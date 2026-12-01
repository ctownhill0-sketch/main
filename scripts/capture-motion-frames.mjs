// Motion frame sequences for the motion lab (19 Nov 2026 visual/motion pass).
// Captures N frames of a viewport region over time, optionally after a scroll or click, from
// live published sources and the local STONEWARD site. Frames are later assembled into GIFs.
// Usage: node scripts/capture-motion-frames.mjs --out artifacts/stoneward-visual-motion-20261119/motion
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const out = arg('--out', 'artifacts/stoneward-visual-motion-20261119/motion');
const local = arg('--base', 'http://127.0.0.1:3000');
const specs = [
  {id: 'stoneward-strand-atmosphere', url: local + '/', wait: 2500, frames: 12, every: 180},
  {id: 'stoneward-relay-reveal', url: local + '/products/relay', scrollTo: '[data-relay-reveal]', scrollStep: 60, frames: 12, every: 150},
  {id: 'stoneward-workflow-stage', url: local + '/', scrollTo: '[data-platform-process]', click: '[data-platform-step="2"]', frames: 10, every: 90, clip: '[data-platform-process]'},
  {id: 'stoneward-atlas-chapters', url: local + '/atlas', scrollTo: '#product-story', scrollStep: 140, frames: 12, every: 180},
  {id: 'source-strand-live', url: 'https://strand.framer.website/', wait: 3000, frames: 12, every: 180},
  {id: 'source-sluice-live', url: 'https://getsluice.framer.website/', wait: 3000, frames: 12, every: 180},
  {id: 'source-axon-live', url: 'https://axon-template.framer.website/', wait: 3000, frames: 12, every: 220},
  {id: 'source-focusbrand-live', url: 'https://focusbrand.framer.website/', wait: 2500, frames: 12, every: 200},
  {id: 'source-lateral-live', url: 'https://lateral.framer.media/', wait: 2500, scrollStep: 120, frames: 12, every: 180},
  {id: 'source-avra-live', url: 'https://avra.framer.website/', wait: 2500, frames: 12, every: 200},
  {id: 'source-crewmate-live', url: 'https://crewmate-ai.framer.website/', wait: 2500, scrollStep: 160, frames: 12, every: 180},
  {id: 'source-ordina-live', url: 'https://ordina.framer.website/', wait: 2500, scrollStep: 140, frames: 12, every: 180},
];
await mkdir(out, {recursive: true});
const browser = await chromium.launch({args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']});
const report = [];
for (const s of specs) {
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}})).newPage();
  const rec = {id: s.id, url: s.url, frames: 0};
  try {
    const resp = await page.goto(s.url, {waitUntil: 'load', timeout: 45000}); rec.status = resp?.status();
    await page.waitForTimeout(s.wait || 1200);
    if (s.scrollTo) {await page.locator(s.scrollTo).first().scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -200)); await page.waitForTimeout(400);}
    if (s.click) {await page.locator(s.click).first().click();}
    for (let f = 0; f < s.frames; f++) {
      if (s.scrollStep) await page.evaluate(d => scrollBy(0, d), s.scrollStep);
      await page.waitForTimeout(s.every);
      const file = `${out}/${s.id}-${String(f).padStart(2, '0')}.png`;
      if (s.clip) await page.locator(s.clip).first().screenshot({path: file}); else await page.screenshot({path: file});
      rec.frames++;
    }
  } catch (e) {rec.error = e.message.slice(0, 160);}
  report.push(rec); console.log(s.id, rec.frames, rec.status ?? '', rec.error ?? '');
  await page.close();
}
await browser.close();
await writeFile(`${out}/report.json`, JSON.stringify({recorded: new Date().toISOString(), viewport: '1440x900', report}, null, 1));

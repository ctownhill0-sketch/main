// Extracts the motion configuration that Framer compiled into each owned template's JS bundles.
// Read-only. Reports, per source: spring and tween transitions (with frequency), appear-effect
// start states, hover variants, scroll-transform usage and text/word reveal mechanisms.
// Usage: node scripts/extract-framer-motion.mjs --out docs/refinement-20261120/FRAMER_MOTION_EXTRACT.json
import {readdir, readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const arg = (n, f) => {const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f;};
const out = arg('--out');
const sources = ['simplification/augment', 'simplification/ballance', 'five-new/lateral', 'ten-new/ordina', 'five-new/axon', 'simplification/avra',
  'ten-new/pixkit', 'four-template/strand', 'four-template/accrue', 'five-new/vectura', 'simplification/crewmate', 'simplification/sluice',
  'four-template/focusbrand', 'four-template/platform', 'four-template/slate', 'simplification/verkas'];
// Framer runtime/library chunks are shared by every site; only site-authored modules are of interest.
const library = /(?:^|\/)(?:framer|motion|react|rolldown-runtime|react-dom|shared-lib|toplevel-deps)[.-]/;

async function files(dir) {
  const result = [];
  for (const entry of await readdir(dir, {withFileTypes: true}).catch(() => [])) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await files(p)); else if (/\.m?js$/.test(entry.name)) result.push(p);
  }
  return result;
}
const tally = (map, key) => map.set(key, (map.get(key) || 0) + 1);
const top = (map, n = 8) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, count]) => ({value, count}));

const report = {recorded: new Date().toISOString(), method: 'Static scan of compiled Framer modules in references/ (site modules only; Framer library chunks excluded). Values are the literal compiled configuration objects.', sources: {}};
for (const source of sources) {
  const dir = path.join('references', source);
  const list = (await files(dir)).filter(f => !library.test(path.basename(f)));
  const springs = new Map(), tweens = new Map(), appear = new Map(), hoverVariants = new Set(), scroll = new Map(), textReveal = [];
  let bytes = 0;
  for (const file of list) {
    const text = await readFile(file, 'utf8'); bytes += text.length;
    for (const m of text.matchAll(/\{(?:[a-zA-Z]+:[^{}:,]+,){0,6}type:[`"']spring[`"'](?:,[a-zA-Z]+:[^{}:,]+){0,6}\}/g)) {
      const o = m[0];
      const pick = k => (o.match(new RegExp(k + ':([-.\\d]+)')) || [])[1];
      tally(springs, JSON.stringify({stiffness: pick('stiffness'), damping: pick('damping'), mass: pick('mass'), bounce: pick('bounce'), duration: pick('duration'), delay: pick('delay')}));
    }
    for (const m of text.matchAll(/\{(?:[a-zA-Z]+:[^{}]+?,)?(?:delay:[-.\d]+,)?duration:([-.\d]+),ease:\[([-.\d,e]+)\](?:,[a-zA-Z]+:[^{}]+?)?\}/g)) {
      const delay = (m[0].match(/delay:([-.\d]+)/) || [])[1] || '0';
      tally(tweens, `duration ${m[1]}s · delay ${delay}s · ease [${m[2]}]`);
    }
    // Appear-effect start states: compiled as {opacity, rotate.., scale, skew.., x, y} literals.
    for (const m of text.matchAll(/\{opacity:([.\d]+),rotate:0,rotateX:0,rotateY:0,scale:([.\d]+),skewX:0,skewY:0,(?:transition:\w+,)?x:(-?[.\d]+),y:(-?[.\d]+)\}/g)) {
      if (m[1] === '1' && m[2] === '1' && m[3] === '0' && m[4] === '0') continue; // the settled end state
      tally(appear, `opacity ${m[1]} · scale ${m[2]} · x ${m[3]} · y ${m[4]}`);
    }
    for (const m of text.matchAll(/`([A-Za-z0-9_]+)-hover`/g)) hoverVariants.add(m[1]);
    for (const k of ['__framer__styleTransformEffectEnabled', '__framer__transformTrigger', '__framer__spring', '__framer__presenceAnimate', '__framer__styleAppearEffectEnabled', '__framer__threshold', 'useScroll', 'useTransform', 'whileHover', 'whileInView'])
      for (const _ of text.matchAll(new RegExp(k.replace(/\$/g, '\\$'), 'g'))) tally(scroll, k);
    // Word-by-word reveals: split text into spans and drive opacity by scroll or index.
    if (/split\(\s*[`"'] [`"']\s*\)/.test(text) && /opacity/.test(text) && /(?:useScroll|scrollYProgress|IntersectionObserver|whileInView)/.test(text))
      textReveal.push({file: path.relative('references', file), sha256: createHash('sha256').update(text).digest('hex'), excerpt: (text.match(/.{0,160}split\(\s*[`"'] [`"']\s*\).{0,320}/s) || [''])[0].replace(/\s+/g, ' ')});
  }
  report.sources[source] = {modulesScanned: list.length, bytes, springs: top(springs), tweens: top(tweens), appearStartStates: top(appear), hoverVariantComponents: hoverVariants.size,
    mechanisms: Object.fromEntries(scroll), textReveal: textReveal.slice(0, 4)};
  const s = report.sources[source];
  console.log(source.padEnd(28), 'modules', String(list.length).padStart(3), '| springs', s.springs.reduce((a, b) => a + b.count, 0), '| tweens', s.tweens.reduce((a, b) => a + b.count, 0), '| appear', s.appearStartStates.reduce((a, b) => a + b.count, 0), '| hover comps', s.hoverVariantComponents, '| text reveal', textReveal.length);
}
if (out) {await mkdir(path.dirname(out), {recursive: true}); await writeFile(out, JSON.stringify(report, null, 1));}

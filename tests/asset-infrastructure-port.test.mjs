import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { adaptAssetInfrastructure } from '../lib/asset-infrastructure-port.mjs';
const source = await readFile(new URL('../site/assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs', import.meta.url), 'utf8');
const start = source.indexOf('m(x.section,{className:`framer-9exbzq`');
const end = source.indexOf('m(x.section,{className:`framer-u1p1r9`', start);
const section = source.slice(start, end);
test('infrastructure transplant preserves actual source card, image and motion implementation while adapting its words', () => {
  const adapted = adaptAssetInfrastructure(section);
  assert.match(adapted, /Connected Intelligence/);
  assert.match(adapted, /Institutional Models/);
  assert.match(adapted, /Evidence & Provenance/);
  assert.match(adapted, /id:`asset-infrastructure`/);
  assert.deepEqual([...adapted.matchAll(/https:\/\/[^`\s,]+/g)].map(m => m[0]), [...section.matchAll(/https:\/\/[^`\s,]+/g)].map(m => m[0]));
  assert.deepEqual([...adapted.matchAll(/__framer__\w+:[^,}]+/g)].map(m => m[0]), [...section.matchAll(/__framer__\w+:[^,}]+/g)].map(m => m[0]));
  assert.equal((adapted.match(/h\(Dr,\{/g) || []).length, 3);
});
test('infrastructure source drift fails closed rather than silently omitting or misapplying a port', () => {
  assert.throws(() => adaptAssetInfrastructure(section.replace('Rr96IsBGP:`Trusted data`', 'Rr96IsBGP:`Changed source`')), /anchor absent or ambiguous/);
  assert.throws(() => adaptAssetInfrastructure(section + 'Rr96IsBGP:`Trusted data`'), /anchor absent or ambiguous/);
  assert.throws(() => adaptAssetInfrastructure('<section>generic substitute</section>'), /original Asset Features/);
});

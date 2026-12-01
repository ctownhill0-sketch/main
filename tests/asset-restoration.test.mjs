import test from 'node:test';
import {renderMethodologyMiniatures} from '../lib/methodology-miniatures.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getJSXCall, replaceJSXCall } from '../lib/compiled-port.mjs';
import { ASSET_RESTORATION_MODULE, ASSET_CONTACT_MODULE, ASSET_PRIVACY_MODULE, ASSET_RESTORATION_SECTIONS, ASSET_RESTORATION_CLOSING, adaptAssetRestorationSection, adaptAssetRestorationModule, assetPrinciples } from '../lib/asset-restoration.mjs';

const relative = `assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/${ASSET_RESTORATION_MODULE}`;
const source = await readFile(new URL('../site/' + relative, import.meta.url), 'utf8');
const entries = [...ASSET_RESTORATION_SECTIONS, { key: 'closing', needle: ASSET_RESTORATION_CLOSING }];
const motion = text => [...text.matchAll(/__framer__\w+:[^,}]+/g)].map(match => match[0]);
const classes = text => [...text.matchAll(/className:`([^`]+)`/g)].map(match => match[1]);
const urls = text => [...text.matchAll(/https:\/\/framerusercontent\.com\/images\/[^`\s,]+/g)].map(match => match[0]);

test('all eight restored sections retain actual original Asset hierarchy, motion and responsive wrappers', () => {
  for (const { key, needle } of entries) {
    const original = getJSXCall(source, needle);
    const out = adaptAssetRestorationSection(original, key);
    const outer=value=>key==='compliance'?value.slice(0,value.indexOf('className:`framer-1kzxval`')):value;
    assert.deepEqual(classes(outer(out)), classes(outer(original)), key + ' source section/heading classes');
    assert.deepEqual(motion(outer(out)), motion(outer(original)), key + ' source section/heading motion');
    assert.equal((outer(out).match(/h\(B,\{/g) || []).length, (outer(original).match(/h\(B,\{/g) || []).length, key + ' preserved responsive wrappers');
    assert.ok(out.includes(`"data-asset-restoration":"${key}"`));
    assert.equal(getJSXCall(out, needle), out, key + ' is one balanced complete call');
    if (key !== 'reviews' && key !== 'compliance') assert.deepEqual(urls(out), urls(original), key + ' unchanged artwork');
  }
});

test('original six review-card constructions become the six stated principles without invented people or testimonials', () => {
  const entry = entries.find(({ key }) => key === 'reviews');
  const out = adaptAssetRestorationSection(getJSXCall(source, entry.needle), 'reviews');
  assert.equal((out.match(/h\(ta,\{/g) || []).length, 6);
  for (const [principle, description] of assetPrinciples) { assert.ok(out.includes(JSON.stringify(principle))); assert.ok(out.includes(JSON.stringify(description))); }
  assert.doesNotMatch(out, /John Williams|Daniel Brooks|Emily Watson|Michael Turner|Sophia Reed|Oliver Bennett|Investwise|Northcap|Brightpath|Smartly|Lumen Capital|Finax/);
  assert.ok(out.includes('Six principles guide'));
  assert.equal((out.match(/\/brand\/principles\//g)||[]).length,6);
  assert.equal((out.match(/className:"sw-principle-card-link"/g)||[]).length,6);
});

test('original methodology heading hosts five native instruments without credential placeholders', () => {
  const entry = entries.find(({ key }) => key === 'compliance');
  const out = adaptAssetRestorationSection(getJSXCall(source, entry.needle), 'compliance');
  assert.equal((out.match(/h\(wi,\{/g) || []).length, 0);
  assert.equal((out.match(/\/brand\/symbol-light\.svg/g) || []).length, 0);
  assert.ok(out.includes(JSON.stringify(renderMethodologyMiniatures())));
  assert.doesNotMatch(out, /SOC2|CCPA|ISO 27001|GDPR|ENCRYPTED/);
  assert.ok(out.includes('Make assumptions, human review and remaining gaps visible.'));
});

test('original pricing grid becomes three usable engagement paths and retains all list icons and responsive source CSS', () => {
  const out = adaptAssetRestorationModule(source, relative);
  const pricing = out.slice(out.indexOf('Vi=/*'), out.indexOf(',Ui=z('));
  const original = source.slice(source.indexOf('Vi=/*'), source.indexOf(',Ui=z('));
  const cssAt = original.indexOf(',Hi=[');
  assert.ok(cssAt > 0);
  assert.equal(pricing.slice(pricing.indexOf(',Hi=[')), original.slice(cssAt));
  for (const className of ['framer-1s3o8x5', 'framer-1issqot', 'framer-1m6f4li']) assert.ok(pricing.includes(`className:\`${className}\``));
  assert.equal((pricing.match(/h\(R,\{/g) || []).length, 15);
  assert.equal((pricing.match(/h\(ke,\{/g) || []).length, 3);
  for (const title of ['Explore Atlas', 'Design dialogue', 'Institutional briefing']) assert.ok(pricing.includes(JSON.stringify(title)));
  assert.doesNotMatch(pricing, /h\(Ei,\{|children:`Monthly`|children:`Yearly`|children:`30% OFF`|prefix:`\$`|children:`Per user\/month`|nm7OctxYa:`Get started now`|https:\/\/framer.link/);
  assert.equal((pricing.match(/GM_bp0dJc:"\/contact"/g) || []).length, 2);
  assert.equal((pricing.match(/GM_bp0dJc:"\/atlas"/g) || []).length, 1);
  assert.ok(source.includes('children:`Monthly`') && source.includes('onTap:D'));
});

test('the actual FAQ retains eight source accordion calls and honest answers without changing its source behavior', () => {
  const out = adaptAssetRestorationModule(source, relative);
  const start = source.indexOf('fi=z('), end = source.indexOf(',fi.displayName=', start);
  const original = source.slice(start, end);
  const adapted = out.slice(out.indexOf('fi=z('), out.indexOf(',fi.displayName='));
  assert.equal((adapted.match(/h\(Wr,\{/g) || []).length, 8);
  assert.deepEqual(classes(adapted), classes(original));
  assert.deepEqual(motion(adapted), motion(original));
  assert.ok(adapted.includes('No verified delivery destination is configured'));
  assert.ok(adapted.includes('without claiming certification'));
  assert.ok(adapted.includes('No. AI Workforce is a future concept.'));
  assert.doesNotMatch(adapted, /ensur[e] strong regulatory compliance|advanced workflows, and infrastructure needs|secure and compliant\?/);
});

test('a complete source module retains source order and fails closed on drift or the wrong section', () => {
  let out = adaptAssetRestorationModule(source, relative);
  for (const { key, needle } of entries) out = replaceJSXCall(out, needle, adaptAssetRestorationSection(getJSXCall(source, needle), key));
  const indices = entries.map(({ needle }) => out.indexOf(needle));
  assert.deepEqual(indices, [...indices].sort((a, b) => a - b));
  assert.equal(adaptAssetRestorationModule(source, 'unrelated.mjs'), source);
  assert.throws(() => adaptAssetRestorationSection('<section>replacement</section>', 'about'), /Expected original Asset/);
  assert.throws(() => adaptAssetRestorationModule(source.replace('children:`Automated workflows`', 'children:`Changed copy`'), relative), /anchor absent or ambiguous/);
  assert.throws(() => adaptAssetRestorationSection(getJSXCall(source, entries[0].needle).replace('children:`Seamless integrations`', 'children:`Changed copy`'), 'integrations'), /anchor absent or ambiguous/);
});

test('Contact preserves its actual source fields, rows, submit component and styling while removing external submission', async () => {
  const original = await readFile(new URL('../site/assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/' + ASSET_CONTACT_MODULE, import.meta.url), 'utf8');
  const out = adaptAssetRestorationModule(original, ASSET_CONTACT_MODULE);
  assert.equal(out.slice(out.indexOf(',jt=[')), original.slice(original.indexOf(',jt=[')));
  for (const className of ['framer-17l6ckg', 'framer-15mojjt', 'framer-13thy2o', 'framer-lqr9vx', 'framer-1b1vkem', 'framer-1vbiej1-container']) assert.ok(out.includes(`className:\`${className}\``));
  assert.equal((out.match(/c\(k,\{/g) || []).length, 5);
  assert.equal((out.match(/c\(se,\{/g) || []).length, 1);
  assert.ok(out.includes('c(K,{height:`100%`,id:`GSGU3hc0J`'));
  for (const name of ['name', 'organization', 'email', 'role', 'topic', 'details']) assert.ok(out.includes(`inputName:"${name}"`));
  assert.ok(out.includes('"data-briefing-form":true'));
  assert.ok(out.includes('"data-copy-request":true'));
  assert.ok(out.includes('"data-download-request":true'));
  assert.ok(out.includes('className:"sw-draft-preview",hidden:true'));
  assert.ok(out.includes('children:"Prepare request"'));
  assert.doesNotMatch(out, /api\.framer\.com\/forms|contact@asset\.com|mailto:|tel: \+1|inputName:`First name`|variant:Dt\(e,/);
  assert.ok(out.includes('Nothing is transmitted or stored by STONEWARD'));
});

test('Privacy preserves all nine source sections and list structure with provisional actual-runtime copy', async () => {
  const original = await readFile(new URL('../site/assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/' + ASSET_PRIVACY_MODULE, import.meta.url), 'utf8');
  const out = adaptAssetRestorationModule(original, ASSET_PRIVACY_MODULE);
  assert.deepEqual(classes(out), classes(original));
  assert.deepEqual(motion(out), motion(original));
  assert.equal(out.slice(out.indexOf(',X=[')), original.slice(original.indexOf(',X=[')));
  assert.equal((out.match(/"data-framer-name":`Section`/g) || []).length, 9);
  assert.equal((out.match(/"data-preset-tag":`p`/g) || []).length, 4);
  assert.ok(out.includes('children:"Provisional notice"'));
  assert.ok(out.includes('A monitored rights channel and verified delivery destination are not configured'));
  assert.ok(out.includes('does not intentionally set application cookies'));
  assert.doesNotMatch(out, /February 17, 2026|contact@asset\.com|mailto:|children:`We use cookies|children:`Welcome to Asset/);
});

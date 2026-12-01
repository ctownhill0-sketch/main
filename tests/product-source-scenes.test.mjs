import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PRODUCT_SOURCE_PROVENANCE,PRODUCT_SOURCE_SCENES,renderProductSourceScene} from '../lib/product-source-scenes.mjs';

test('six public source scenes have distinct purposes and local accessible selectors',()=>{
 assert.deepEqual(Object.keys(PRODUCT_SOURCE_SCENES),['meridian','aegis','strata','signet','relay','nexus']);
 assert.equal(new Set(Object.values(PRODUCT_SOURCE_SCENES).map(scene=>scene.title)).size,6);
 for(const [id,scene] of Object.entries(PRODUCT_SOURCE_SCENES)){
  const html=renderProductSourceScene(id);
  assert.equal((html.match(/role="tab"/g)||[]).length,4);
  assert.equal((html.match(/role="tabpanel"/g)||[]).length,1);
  assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);
  assert.match(html,new RegExp(`id="ps-${id}-panel"`));
  assert.match(html,/data-ps-reset/);assert.match(html,/data-ps-illustration/);
  assert.ok(scene.lenses.every(item=>item.body.length>80&&item.limit.length>35));
 }
 assert.equal(renderProductSourceScene('not-a-product'),'');
 assert.equal(renderProductSourceScene('constructor'),'');
});
test('Verity geometry body is an unchanged direct source port and originals retain hashes',async()=>{
 const runtime=await readFile(new URL('../runtime/product-source-scenes.js',import.meta.url),'utf8');
 for(const item of Object.values(PRODUCT_SOURCE_PROVENANCE)){
  const bytes=await readFile(new URL('../'+item.file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256);
 }
 const item=PRODUCT_SOURCE_PROVENANCE.geometry,source=await readFile(new URL('../'+item.file,import.meta.url),'utf8');
 const body=runtime.split('// BEGIN UNCHANGED VERITY GEOMETRY\n')[1].split('\n// END UNCHANGED VERITY GEOMETRY')[0];
 assert.equal(body,source.slice(...item.range));
 for(const name of ['He','Ue','We','Ge','Ke'])assert.ok(body.includes('function '+name+'('));
 assert.doesNotMatch(runtime,/from["'].*(?:react|framer|motion)/);
});
test('source scenes cannot inject template identity, canonical numbers or operational actions',()=>{
 for(const id of Object.keys(PRODUCT_SOURCE_SCENES)){
  const html=renderProductSourceScene(id);
  assert.doesNotMatch(html,/\$502|\$242|\$260|\$116|21\.62%|973 sources|251 sources|22 sources/);
  assert.doesNotMatch(html,/<form|<iframe|<script|https?:\/\//);
  assert.match(html,/symbolic/);assert.match(html,/local demonstration/);
  assert.match(html,/Future|in development|Planned/);
 }
});
test('new controller retains exact source scheduler/disposal and adds keyboard, reset and reduced motion',async()=>{
 const js=await readFile(new URL('../runtime/product-source-scenes.js',import.meta.url),'utf8');
 assert.match(js,/IntersectionObserver/);assert.match(js,/cancelAnimationFrame/);
 assert.match(js,/destroy:T\.dispose/);assert.match(js,/removeEventListener/);
 assert.match(js,/ArrowRight/);assert.match(js,/ArrowLeft/);assert.match(js,/'Home'/);assert.match(js,/'End'/);
 assert.match(js,/prefers-reduced-motion: reduce/);
 assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|sendBeacon|setInterval\(/);
});
test('ported Saro Journey and Spaces declaration groups are present and Asset scoped',async()=>{
 const css=await readFile(new URL('../runtime/product-source-scenes.css',import.meta.url),'utf8');
 assert.match(css,/\.ps-timeline\{align-content:flex-start;align-items:flex-start;display:flex;flex:none;flex-direction:row;flex-wrap:nowrap;gap:12px/);
 assert.match(css,/\.ps-spaces\{display:grid;flex:none;gap:16px;grid-auto-rows:minmax\(0,1fr\)/);
 assert.match(css,/--ps-ground:#0b0b0b/);assert.match(css,/Host Grotesk/);
 assert.match(css,/@media\(max-width:479px\)/);assert.match(css,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(css,/:root|@import|url\(https?:/);
});

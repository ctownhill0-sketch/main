import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {strandVertexShader,strandFragmentShader} from '../runtime/strand-atmosphere.js';
import {strandAtmosphereAssets,renderStrandAtmosphere} from '../lib/strand-atmosphere.mjs';
import {renderStrandRiskStory} from '../lib/strand-marketing.mjs';
import {aegisAlerts} from '../content/product-samples.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex');

test('Strand atmosphere preserves actual supplied GLSL and geometry rather than a replacement effect',async()=>{
 const source=await readFile(new URL('../references/four-template/strand/assets/44591d2f.js',import.meta.url),'utf8');
 const fragment=source.slice(source.indexOf('function ParticleGridThreeJSV2('),source.indexOf('var init_ParticleGridThreeJSV2='));
 const originalVertex=fragment.match(/vertexShader:`([\s\S]*?)`/)[1],originalFragment=fragment.match(/fragmentShader:`([\s\S]*?)`/)[1];
 assert.equal(strandVertexShader,originalVertex.replace('${R}','2'));
 assert.equal(strandFragmentShader,originalFragment);
 const controller=await readFile(new URL('../runtime/strand-atmosphere.js',import.meta.url),'utf8');
 const geometry=fragment.slice(fragment.indexOf('function f('),fragment.indexOf('let m={gridSize:'));
 assert.ok(controller.includes(geometry));
 assert.equal(hash(originalVertex),'7a169e29b136027393debfdc5006d450e02f71d13895919c016accc588156ff2');
 assert.equal(hash(originalFragment),'37abc5d8f0543a23f04013742c3882abcc16d9727724418bf1f632d7243e2306');
});

test('Strand assets are the exact supplied poster and dispersion map with safe renderer defaults',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../docs/four-template/archive-strand.json',import.meta.url),'utf8'));
 for(const [url,path]of Object.entries(strandAtmosphereAssets)){
  assert.match(url,/^\/__four-asset\/strand\/[a-f0-9]{8}\.png$/);
  const bytes=await readFile(new URL('../'+path,import.meta.url));
  const record=manifest.files.find(item=>item.path===path.replace('references/four-template/strand/',''));
  assert.equal(hash(bytes),record.sha256);assert.equal(bytes.subarray(1,4).toString(),'PNG');
 }
 const html=renderStrandAtmosphere({id:'unsafe"<',duration:900});
 assert.match(html,/data-strand-duration="20"/);assert.ok(!html.includes('id="unsafe"<'));
 assert.ok(!html.includes('<canvas'));/* 1 Dec 2026: no pause control (owner request). */assert.doesNotMatch(html,/data-strand-toggle|<button\b/);
});

test('Pulse partial source port uses the existing separate Aegis sample and keeps its boundary visible',()=>{
 const html=renderStrandRiskStory(),sample=aegisAlerts.find(item=>item.id==='collateral');
 for(const text of [sample.name,sample.indicator,sample.detected,sample.uncertain,sample.steps])assert.ok(html.includes(text));
 assert.ok(html.includes('No live monitoring or automated review is running.'));
 assert.equal((html.match(/data-strand-risk-select=/g)||[]).length,3);
 assert.equal((html.match(/data-strand-risk-panel=/g)||[]).length,3);
 assert.ok(!/Bramvox|Splendrel|Critical|Conversion rate|82|Salesforce|Threadbase/.test(html));
});

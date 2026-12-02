import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PRINCIPLE_ICON_ASSETS,principleIconURL} from '../lib/principle-icons.mjs';
const icons=PRINCIPLE_ICON_ASSETS.map(icon=>({...icon,svg:readFileSync('.'+icon.src,'utf8')}));
const paths=svg=>[...svg.matchAll(/<path\s+d="([^"]+)"/g)].map(match=>match[1]);

test('all six principles have distinct self-contained vectors in the original48px frame',()=>{
 assert.deepEqual(icons.map(x=>x.title),['Structure','Evidence','Reconciliation','Human Judgment','Boundaries','Endurance']);
 assert.equal(new Set(icons.map(x=>createHash('sha256').update(x.svg).digest('hex'))).size,6);
 for(const icon of icons){
  assert.ok(icon.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"'));
  assert.ok(icon.svg.includes('<title>'+icon.title));
  assert.ok(!/<image\b|<script\b|<foreignObject\b|\bhref=|\bon[a-z]+\s*=/i.test(icon.svg),icon.id+' has no bitmap, script, foreign content or dependency');
  assert.ok(Buffer.byteLength(icon.svg)<2500,icon.id+' stays lightweight');
 }
});

test('source layer and reviewer paths are real unchanged Asset and Verity geometry',()=>{
 const asset=JSON.parse(readFileSync('components/asset-icons.json','utf8')).find(icon=>icon.id==='2039305298');
 assert.deepEqual(paths(icons.find(icon=>icon.id==='endurance').svg),paths(asset.body));
 const source=readFileSync('references/verity/assets/framerusercontent.com/sites/7lub3nG3yElnEd1hN8WT7n/-9N_4_F-puUpwdEKjiFSEw22CYB2svt1phzdQKwgL0s.01Ao-_bw.mjs','utf8');
 const person='<circle cx="10" cy="7" r="3"/><path d="M4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/>';
 assert.ok(source.includes(person),'source person path remains present');
 assert.ok(icons.find(icon=>icon.id==='human-judgment').svg.includes(person),'public reviewer contour is direct source reuse');
});

test('principle asset lookup accepts only the canonical index or name',()=>{
 for(const [index,icon]of icons.entries()){assert.equal(principleIconURL(index),icon.src);assert.equal(principleIconURL(icon.id),icon.src);assert.equal(principleIconURL(icon.title),icon.src)}
 for(const bad of[-1,6,1.5,NaN,'../../private','unknown'])assert.throws(()=>principleIconURL(bad),RangeError);
});

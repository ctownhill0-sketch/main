import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {methodologyConcepts,methodologyMiniatureSources,renderMethodologyGraphic,renderMethodologyMiniatures} from '../lib/methodology-miniatures.mjs';
test('methodology source references resolve to the actual unchanged supplied modules',()=>{
 for(const s of methodologyMiniatureSources)assert.equal(createHash('sha256').update(readFileSync(s.file)).digest('hex'),s.sha256,s.source);
});
test('five named methodology concepts have distinct meaningful visual and comparison states',()=>{
 assert.deepEqual(methodologyConcepts.map(c=>c.name),['Scope','Evidence','Assumptions','Review','Limitations']);
 assert.equal(new Set(methodologyConcepts.map(c=>renderMethodologyGraphic(c.id))).size,5);
 for(const c of methodologyConcepts){assert.notEqual(renderMethodologyGraphic(c.id,0),renderMethodologyGraphic(c.id,1));assert.ok(c.body.length>70);assert.equal(c.views.length,2)}
 assert.throws(()=>renderMethodologyGraphic('unknown'),RangeError);assert.throws(()=>renderMethodologyGraphic('scope',3),RangeError);
});
test('methodology carries complete server-rendered accessible targets and truthful sample boundaries',()=>{
 const html=renderMethodologyMiniatures();
 assert.equal((html.match(/role="tab"/g)||[]).length,5);assert.equal((html.match(/role="tabpanel"/g)||[]).length,5);
 for(const c of methodologyConcepts){assert.ok(html.includes(`id="mm-tab-${c.id}"`));assert.ok(html.includes(`id="mm-panel-${c.id}"`));assert.ok(html.includes(c.title))}
 assert.ok(html.includes('EX-01 · Sample'));assert.ok(html.includes('Not verified'));
 assert.ok(!/Bramvox|Splendrel|\$502|SOC2|ISO 27001|\/brand\/symbol|<iframe|<script/.test(html));
});

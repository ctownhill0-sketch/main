import test from 'node:test';
import assert from 'node:assert/strict';
import { createVecturaReview, transitionVecturaReview, articleMatchesCategory } from '../runtime/lateral-vectura.js';
import { renderLateralExposureStory, renderVecturaReview, lateralVecturaAssets, lateralExposureStages } from '../lib/lateral-vectura.mjs';
import { cases } from '../content/atlas-cases.mjs';
import { stat } from 'node:fs/promises';

test('Vectura local review cannot record or escalate unread and unacknowledged context',()=>{
 const initial=createVecturaReview();
 for(const action of ['record','escalate','acknowledge'])assert.deepEqual(transitionVecturaReview(initial,action),initial);
 const inspected=transitionVecturaReview(initial,'inspect');
 for(const action of ['record','escalate'])assert.deepEqual(transitionVecturaReview(inspected,action),inspected);
 assert.equal(initial.inspected,false);
});
test('Vectura review preserves a reversible local question rather than approving an institution',()=>{
 const acknowledged=transitionVecturaReview(transitionVecturaReview(createVecturaReview(),'inspect'),'acknowledge');
 const recorded=transitionVecturaReview(acknowledged,'record');assert.equal(recorded.outcome,'record');
 const open=transitionVecturaReview(recorded,'escalate');assert.equal(open.outcome,'escalate');
 const unacknowledged=transitionVecturaReview(open,'unacknowledge');assert.equal(unacknowledged.outcome,null);assert.equal(unacknowledged.acknowledged,false);
 assert.deepEqual(transitionVecturaReview(unacknowledged,'reset'),createVecturaReview());
 assert.deepEqual(transitionVecturaReview(open,'approve-payment'),open);
});
test('Lateral aggregate story preserves the separate owner-supplied reconciliation and absent-record boundary',()=>{
 assert.equal(cases.bramvox.everyPath-cases.bramvox.duplicates,cases.bramvox.countedOnce);
 const html=renderLateralExposureStory();
 for(const value of ['$502.0m','$242.0m','$260.0m'])assert.ok(html.includes(value));
 assert.ok(html.includes('Underlying facilities, document passages and verification states were not supplied.'));
 assert.ok(html.includes('separate Splendrel illustration is not combined'));
 assert.equal(lateralExposureStages.length,3);
 assert.ok(!html.includes('$116.0m')); // No blending the separate scenario into this story.
});
test('Source review variants do not claim an operational approval or permission service',()=>{
 for(const variant of ['relay','signet','security']){
  const html=renderVecturaReview({variant});assert.ok(html.includes('no live approval or permission service'));assert.ok(html.includes('Nothing is approved or transmitted.'));
 }
 assert.throws(()=>renderVecturaReview({variant:'payment'}),TypeError);
});
test('Selected source media is a narrow existing-file map, with no archive or engine delivery',async()=>{
 assert.equal(Object.keys(lateralVecturaAssets).length,5);
 for(const [url,file]of Object.entries(lateralVecturaAssets)){assert.match(url,/^\/template-assets\/five-new\/(lateral|vectura)\/\w+\.jpg$/);assert.ok((await stat(file)).isFile());}
});
test('Insight categories filter actual multi-category content without inventing empty records',()=>{
 assert.equal(articleMatchesCategory('private-credit financial-intelligence','all'),true);
 assert.equal(articleMatchesCategory('private-credit financial-intelligence','private-credit'),true);
 assert.equal(articleMatchesCategory('private-credit financial-intelligence','institutional-data'),false);
 assert.equal(articleMatchesCategory('institutional-data','financial-intelligence'),false);
 assert.equal(articleMatchesCategory('institutional-data','institutional-data'),true);
});

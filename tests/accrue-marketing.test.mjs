import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderAccrueProcess,renderAccrueAskAtlas,renderAccrueDocumentStory,renderAccrueIndustryStory,accrueQuestionFixtures,accrueMarketingAssets,accrueIndustryIds} from '../lib/accrue-marketing.mjs';

test('prepared Accrue Ask stays within five exact separate supplied summaries',()=>{
 assert.equal(accrueQuestionFixtures.length,5);
 assert.deepEqual(accrueQuestionFixtures.map(q=>q.answer),['$260.0m','$242.0m','$502.0m − $242.0m = $260.0m','$116.0m','21.62%']);
 assert.match(accrueQuestionFixtures[4].limitation,/No fund denominator/);
 for(const q of accrueQuestionFixtures){assert.ok(q.basis&&q.limitation);assert.doesNotMatch(q.explanation,/Q3_report|accounts\.xlsx|Page 14|Row 212|12\.4%/)}
 const html=renderAccrueAskAtlas();
 assert.equal((html.match(/data-accrue-question="/g)||[]).length,5);
 assert.match(html,/No AI model or external data service runs/);
 assert.doesNotMatch(html,/<form|contenteditable|<input|__engineering/);
});

test('Accrue capability anchors, local assets and industry public contracts remain bounded',()=>{
 const html=renderAccrueProcess({context:'atlas<bad>'});
 assert.equal((html.match(/data-accrue-stage=/g)||[]).length,4);
 assert.match(html,/Exposure &amp; reconciliation/);
 assert.doesNotMatch(html,/atlas<bad>|role="tab"|canvas|svg[^>]*data-node/);
 assert.equal(accrueIndustryIds.length,8);
 for(const id of accrueIndustryIds){const body=renderAccrueIndustryStory(id);assert.match(body,/data-accrue-industry=/);assert.match(body,/Illustrative context/);assert.match(body,/Atlas is in development/);assert.doesNotMatch(body,/read live|claim checked|automatically routed|customer success/)}
 assert.throws(()=>renderAccrueIndustryStory('unverified-market'),/Unknown Accrue/);
 assert.doesNotMatch(renderAccrueDocumentStory({context:'signet'}),/\b412\b|\b308\b|\b266\b|\b154\b/);
});

test('Accrue ports only request exact existing source assets and keep data/network actions out of native controller',async()=>{
 for(const[url,path]of Object.entries(accrueMarketingAssets)){assert.ok(url.startsWith('/__four-asset/accrue/'));assert.ok((await readFile(new URL('../'+path,import.meta.url))).length>0)}
 const js=await readFile(new URL('../runtime/accrue-marketing.js',import.meta.url),'utf8');
 assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|WebSocket|requestAnimationFrame/);
 assert.match(js,/clearTimeout/);assert.match(js,/pagehide/);assert.match(js,/prefers-reduced-motion/);
});

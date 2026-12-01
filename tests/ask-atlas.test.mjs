import test from 'node:test';
import assert from 'node:assert/strict';
import{readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{ASK_ATLAS_QUESTIONS,askAtlasQuestion}from'../content/ask-atlas.mjs';
import{ASK_ATLAS_SOURCE,renderAskAtlas,renderAskAtlasAnswer}from'../lib/ask-atlas.mjs';
import{askAtlasRevealStyle}from'../runtime/ask-atlas.js';

test('Ask Atlas retains actual Corelith source bytes and the exact reveal helper',async()=>{
 const bytes=await readFile(ASK_ATLAS_SOURCE.sourceFile),source=bytes.toString();
 assert.equal(createHash('sha256').update(bytes).digest('hex'),ASK_ATLAS_SOURCE.sha256);
 assert.deepEqual(await readFile('docs/six-template/CORELITH_ASK_DEMO_ORIGINAL.mjs'),bytes);
 const helper=source.match(/T=\(e,t=0\)=>\((\{opacity:[\s\S]*?)\);return/)[1];
 assert.ok(askAtlasRevealStyle.toString().includes(helper));
 assert.equal(askAtlasRevealStyle(true).opacity,1);assert.equal(askAtlasRevealStyle(false).transform,'translateY(10px)');
});
test('prepared analytical records preserve canonical cases without inventing a denominator or guarantee',()=>{
 assert.equal(ASK_ATLAS_QUESTIONS.length,5);
 for(const id of['duplicates','counted-once']){const q=askAtlasQuestion(id);assert.equal(q.case,'Bramvox');assert.match(q.calculation,/\$502\.0m − \$242\.0m = \$260\.0m/);assert.doesNotMatch(JSON.stringify(q),/116\.0|21\.62/)}
 const q=askAtlasQuestion('concentration');assert.match(q.answer,/\$116\.0m/);assert.match(q.answer,/21\.62%/);assert.match(q.calculation,/Fund denominator: not supplied/);assert.doesNotMatch(q.calculation,/502|242|260/);
 assert.match(askAtlasQuestion('guarantee').calculation,/No guarantee calculation is performed/);assert.throws(()=>askAtlasQuestion('not-a-record'),RangeError);
});
test('native Ask Atlas markup links controls, includes all prepared states and keeps compact IDs distinct',()=>{
 const full=renderAskAtlas(),compact=renderAskAtlas({compact:true});
 assert.equal((full.match(/data-aa-question=/g)||[]).length,5);assert.equal((compact.match(/data-aa-question=/g)||[]).length,3);
 assert.equal((full.match(/data-aa-prepared=/g)||[]).length,5);assert.match(full,/aria-controls="ask-atlas-answer"/);assert.match(compact,/aria-controls="ask-atlas-preview-answer"/);
 assert.match(full,/data-aa-note/);assert.doesNotMatch(compact,/data-aa-note/);assert.match(full,/Prepared answers, not a live AI service/);assert.match(compact,/href="\/atlas#ask-atlas"/);
 assert.doesNotMatch(full,/<iframe|src="https?:|SELECT plan|Stripe|subscriptions|SOC 2|SQL/);
 for(const record of ASK_ATLAS_QUESTIONS){const html=renderAskAtlasAnswer(record);assert.match(html,/figure/);assert.doesNotMatch(html,/src="https?:/)}
});

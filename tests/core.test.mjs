import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {replaceJSXCall,adaptCompiledSource} from '../lib/compiled-port.mjs';
import {cases,steps} from '../content/atlas-cases.mjs';
import {renderAtlasView} from '../runtime/atlas-view.mjs';

test('canonical aggregate examples remain immutable, separate and arithmetically consistent',()=>{
 assert.equal(cases.bramvox.everyPath,502);assert.equal(cases.bramvox.duplicates,242);assert.equal(cases.bramvox.countedOnce,260);
 assert.equal(cases.bramvox.everyPath-cases.bramvox.duplicates,cases.bramvox.countedOnce);
 assert.equal(cases.splendrel.connectedExposure,116);assert.equal(cases.splendrel.illustrativeFundShare,21.62);
 assert.ok(Object.isFrozen(cases)&&Object.isFrozen(cases.bramvox)&&Object.isFrozen(cases.splendrel));
 for(let i=0;i<steps.length;i++){
  assert.doesNotMatch(renderAtlasView('bramvox',i),/116\.0|21\.62/);
  assert.doesNotMatch(renderAtlasView('splendrel',i),/502\.0|242\.0|260\.0/);
 }
 assert.match(renderAtlasView('bramvox',4),/unavailable|not independently verified/);
 assert.match(renderAtlasView('splendrel',3),/No fund denominator/);
});
const lexicalFixtures=[
 'before+h(X,{child:h(Y,{x:[1,2,3]})})+after',
 'before+h(X,{s:"escaped \\\" )",q:\'don\\\'t )\'})+after',
 'before+h(X,{s:`outer ${`inner ${fn({x:1})}`} )`})+after',
 'before+h(X,{/* ) ] } */ x:1,// )\n y:2})+after',
 'before+h(X,{r:/[(){}\\/]/g,x:1})+after',
 'before+h(X,{n:(12 / 3),fn:()=>{if(true) /[)]/.test("x");return 1}})+after',
 'before+h(X,{n:function(){return 4} / 2})+after',
 'before+h(X,{fn:()=>{function run(){} /[)]/.test("x")}})+after',
];
lexicalFixtures.forEach((source,i)=>test(`compiled JSX transplant respects lexical boundaries ${i+1}`,()=>{
 assert.equal(replaceJSXCall(source,'h(X,{','REPLACED'),'before+REPLACED+after');
}));
test('compiled source adaptation fails closed for absent, duplicate or malformed anchors',()=>{
 assert.throws(()=>replaceJSXCall('nothing','h(X,{','x'),/not found/);
 assert.throws(()=>replaceJSXCall('h(X,{})+h(X,{})','h(X,{','x'),/Ambiguous/);
 assert.throws(()=>replaceJSXCall('h(X,{x:[1,2})','h(X,{','x'),/Unbalanced/);
 assert.equal(adaptCompiledSource('unrelated module','other.mjs',{sections:{overview:'safe'}}),'unrelated module');
});
test('all supplied Asset files retain their recorded original bytes',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../docs/ASSET_SOURCE_MANIFEST.json',import.meta.url),'utf8'));
 assert.equal(manifest.files.length,146);
 for(const item of manifest.files){const bytes=await readFile(new URL('../site/'+item.file,import.meta.url));assert.equal(bytes.length,item.bytes,item.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,item.file)}
});
test('authored compiled HTML retains quote escapes and Digital Asset labels',async()=>{
 const {createAssetSite}=await import('../server.mjs');const site=await createAssetSite();
 const file=site.report.modules.find(name=>name.includes('toplevel-deps.'));
 const served=site.moduleText(await readFile(new URL('../site/'+file,import.meta.url),'utf8'),file);
 for(const name of['header','footer']){
  const marker=`className:"sw-compiled-${name}",dangerouslySetInnerHTML:{__html:`;
  const start=served.indexOf(marker);assert.ok(start>=0);
  const literal=served.slice(start+marker.length).match(/^"(?:\\.|[^"\\])*"/)[0];
  const html=JSON.parse(literal);assert.ok(html.includes('src="/brand/symbol-light.svg"'));assert.ok(!html.includes('\\"'));
  if(name==='header')assert.ok(html.includes('Digital Asset Intelligence'));
 }
});

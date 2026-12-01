import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {adaptAssetIntelligenceModule,adaptAssetIntelligenceSection,assetIntelligencePanels}from'../lib/asset-intelligence-port.mjs';
const relative='assets/framerusercontent.com/sites/ld0qiE41ZhPTzR6ZYBJsQ/wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs';
const source=await readFile(new URL('../site/'+relative,import.meta.url),'utf8');
const start=source.indexOf('m(x.section,{className:`framer-1qvm92m`');
const end=source.indexOf('m(x.section,{className:`framer-9exbzq`',start);
const section=source.slice(start,end);
test('the Asset Showcase port retains original responsive variants, source images and motion callbacks',()=>{
 const out=adaptAssetIntelligenceModule(source,relative);
 for(const callback of ['S(`lFM1FmVJN`)','S(`YRNCa9Kip`)','S(`qmZvvS6qC`)','S(`VfCs_uYUy`)','S(`gg1No4ReI`)','S(`IXkggha3r`)','S(`cunO9PtgJ`)','S(`hj23uBn1v`)','S(`LsoNDAkya`)','S(`gsqGEn9Rs`)'])assert.equal(out.split(callback).length,source.split(callback).length);
 const images=['qPVP81K0e3qMeAitZENlogZUs','n2xJW9lnHFw26Cc8MUkdpbDb948','oPhC01aYCmXkEe03z4IgUGbHXNY','kBHFlqra3gnj3omNXrtMMe3gK8','PjqyNkmFDNFIqLL2g8YFjBXIevQ'];
 for(const image of images)assert.equal(out.split(image).length,source.split(image).length);
 assert.ok(out.includes('ar={bounce:.2,delay:0,duration:.4,type:`spring`}'));
 assert.equal(out.slice(0,out.indexOf('var tr,nr,rr')),source.slice(0,source.indexOf('var tr,nr,rr')));
 assert.equal(out.slice(out.indexOf('var pr,mr,hr;')),source.slice(source.indexOf('var pr,mr,hr;')));
 const sourceCSS=source.slice(source.indexOf('dr=z(')).match(/\[(`@supports[\s\S]+?)\],`framer-GgX6T`/)[1];
 assert.ok(out.includes(sourceCSS));
});
test('five real source options are adapted without fabricated financial records or operational claims',()=>{
 const out=adaptAssetIntelligenceModule(source,relative);
 for(const title of ['Explore financial relationships','Reconcile exposure','Investigate with Atlas','Explore AI Analysts','Connect institutional information'])assert.ok(out.includes(title));
 assert.equal(assetIntelligencePanels.length,5);
 assert.match(assetIntelligencePanels[1],/\$502\.0m/);assert.match(assetIntelligencePanels[1],/\$242\.0m/);assert.match(assetIntelligencePanels[1],/\$260\.0m/);
 assert.ok(assetIntelligencePanels.every(p=>!p.includes('21.62%')&&!p.includes('$116.0m')));
 assert.match(assetIntelligencePanels[3],/Future concept/);assert.match(assetIntelligencePanels[3],/No AI response is generated/);
 assert.match(assetIntelligencePanels[4],/No live sources or systems connected/);
});
test('the original section geometry is retained while its section identifier and factual copy change',()=>{
 const out=adaptAssetIntelligenceSection(section);
 assert.ok(out.includes('className:`framer-1qvm92m`'));assert.ok(out.includes('id:`asset-intelligence`'));assert.ok(out.includes('"data-asset-intelligence":true'));
 assert.ok(out.includes('h(dr,{height:`100%`,id:`hO5jyIcbp`'));
 assert.ok(out.includes('Interactive financial intelligence'));
 assert.equal(adaptAssetIntelligenceModule(source,'unrelated.mjs'),source);
 assert.throws(()=>adaptAssetIntelligenceModule(source.replace('KRougN7Yy:`Access prompt library`','KRougN7Yy:`Changed source`'),relative),/anchor absent or ambiguous/);
});

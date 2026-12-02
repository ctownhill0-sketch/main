import test from './helpers/test-with-references.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {renderCinematicHeroMedia,renderCinematicHomeStory,cinematicHomeSource,cinematicHomeAssets} from '../lib/cinematic-home.mjs';

test('Home transfers are tied to actual immutable Augment/Ballance published source',async()=>{
 for(const s of Object.values(cinematicHomeSource)){
  assert.equal(createHash('sha256').update(await readFile(s.file)).digest('hex'),s.sha256);
  assert.equal(createHash('sha256').update(await readFile(s.module)).digest('hex'),s.moduleSha256);
 }
 for(const a of cinematicHomeAssets)assert((await readFile(`references/simplification/${a.slug}/assets/${a.file}`)).length>0);
 const css=await readFile('runtime/cinematic-home.css','utf8');assert.match(css,/aspect-ratio:7136\/3840/);assert.match(css,/aspect-ratio:1\.36842/);assert.match(css,/cubic-bezier\(1,0,0,1\)/);assert.doesNotMatch(css,/grayscale|feTurbulence|infinite/);
});
test('Home marketing scenes retain truthful development statuses and exclude the disliked financial applications',()=>{
 const hero=renderCinematicHeroMedia();assert.match(hero,/data-cinematic-hero/);assert.match(hero,/In development/);assert.doesNotMatch(hero,/>Institution<|>Collateral<|Loan record|data-ax-|data-sw-atlas/);
 for(const key of ['overview','ecosystem','trust','closing']){
  const html=renderCinematicHomeStory(key);assert.match(html,/<h[23]/);assert.match(html,/<img/);assert.doesNotMatch(html,/data-ax-|data-atlas-workshop|data-sw-atlas|data-product-experience|<table|<canvas|<iframe|<h1/);
 }
 const products=renderCinematicHomeStory('ecosystem');assert.match(products,/Future platform · In development/);assert.match(products,/Future concept/);assert.match(products,/Planned infrastructure/);assert.equal((products.match(/role="tabpanel"/g)||[]).length,3);
 assert.match(renderCinematicHomeStory('closing'),/Built to endure\./);assert.throws(()=>renderCinematicHomeStory('invalid'));
});

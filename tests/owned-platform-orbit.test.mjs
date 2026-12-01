import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {products} from '../content/public-content.mjs';
import {ownedPlatformOrbitSource,ownedPlatformOrbitRecords,ownedOrbitPosition,renderOwnedPlatformOrbit} from '../lib/owned-platform-orbit.mjs';

test('Payflux orbit provenance resolves to exact supplied source geometry and original excerpt',()=>{
 const source=readFileSync(ownedPlatformOrbitSource.file);
 assert.equal(createHash('sha256').update(source).digest('hex'),ownedPlatformOrbitSource.sha256);
 assert.ok(source.toString().includes(readFileSync(ownedPlatformOrbitSource.sourceSnippet,'utf8')));
 for(const actual of ['C=1300,w=1002','innerRadius:c=324,outerRadius:m=426','y,-113,U,G','v,-90,W,K','Math.cos(r)*h,y:Math.sin(r)*h'])assert.ok(source.toString().includes(actual));
 const p=ownedOrbitPosition(0,8,426,-113);assert.equal(p.x,650+Math.cos(-113*Math.PI/180)*426);assert.equal(p.y,501+Math.sin(-113*Math.PI/180)*426);
 const q=ownedOrbitPosition(0,3,324,-90,57);assert.ok(Math.abs(q.x-650)<1e-10);assert.equal(q.y,177);assert.equal(q.lineY,205.5);
 assert.throws(()=>ownedOrbitPosition(3,3,324,-90),RangeError);
});
test('orbit preserves all product statuses and separate shared principles without claiming integrations',()=>{
 assert.equal(ownedPlatformOrbitRecords.length,11);
 for(const p of products){const actual=ownedPlatformOrbitRecords.find(r=>r.id===p.id);assert.equal(actual.status,p.status);assert.equal(actual.summary,p.summary);assert.equal(actual.detail,p.detail)}
 assert.equal(ownedPlatformOrbitRecords.find(r=>r.id==='ai-workforce').status,'Future concept');
 assert.deepEqual(ownedPlatformOrbitRecords.filter(r=>r.ring==='inner').map(r=>r.name),['Relationships','Evidence','Judgment']);
});
test('orbit renders semantic complete local controls, source two rings and truthful initial inspector',()=>{
 const html=renderOwnedPlatformOrbit();
 assert.equal((html.match(/data-opo-id=/g)||[]).length,11);assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
 assert.ok(html.includes('viewBox="0 0 1300 1002"'));assert.ok(html.includes('r="426"'));assert.ok(html.includes('r="324"'));assert.ok(html.includes('stroke-dasharray="4 6"'));
 assert.ok(html.includes('data-opo-name>Atlas</h3>'));assert.ok(html.includes('Flagship · In development'));assert.ok(html.includes('not live integrations or operational services'));
 assert.ok(!/Mastercard|Stripe|Visa|PayPal|Klarna|Google Pay|iframe|<script|canvas|framerusercontent|localStorage|requestAnimationFrame/.test(html));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderOwnedGovernance,ownedGovernanceProvenance as provenance} from '../lib/owned-governance.mjs';

test('Lumora governance port preserves actual source identity and icon geometry',()=>{
 const original=readFileSync(provenance.sourceFile,'utf8');
 assert.equal(createHash('sha256').update(original).digest('hex'),provenance.sourceSha256);
 assert.equal(createHash('sha256').update(readFileSync(provenance.compiledModule)).digest('hex'),provenance.compiledModuleSha256);
 const markup=renderOwnedGovernance();
 assert.ok(original.includes('class="framer-v4907q"'));
 assert.equal((markup.match(/<svg\b/g)||[]).length,4);
 const paths=[...markup.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(paths.length,14);
 for(const path of paths)assert.ok(original.includes('d="'+path+'"'),'actual source SVG path remains unchanged');
});

test('governance copy explains local boundaries without inheriting source security claims',()=>{
 const markup=renderOwnedGovernance();
 assert.deepEqual([...markup.matchAll(/data-governance-pillar="([^"]+)"/g)].map(x=>x[1]),['scope','evidence','review','concepts']);
 assert.equal((markup.match(/<h3\b/g)||[]).length,4);
 for(const phrase of['separate teaching samples','not a verified institutional record','local analytical workflow','Atlas is in development'])assert.ok(markup.includes(phrase));
 assert.ok(!/SOC.?2|AES.?256|TLS.?1.3|SSO|tamper.proof|contractually|Lumora Agents|one.click export/i.test(markup));
 assert.ok(!/<script\b|<iframe\b|<form\b|<input\b|<button\b|\son[a-z]+\s*=|https?:\/\//i.test(markup),'static port has no foreign runtime, transmission or decorative controls');
 assert.ok(!/\$\d|21\.62%/.test(markup),'no extra canonical financial values introduced');
});

test('bounded governance skin keeps source grid geometry in monochrome',()=>{
 const css=readFileSync('runtime/owned-governance.css','utf8');
 assert.ok(css.includes('repeat(2,minmax(260px,1fr))'));
 assert.ok(css.includes('repeat(1,minmax(0,1fr))'));
 assert.ok(css.includes('"Host Grotesk"'));
 assert.ok(!/@import|url\(|animation:|backdrop-filter|linear-gradient/.test(css));
 for(const match of css.matchAll(/#([\da-f]{3}|[\da-f]{6})(?![\da-f])/gi)){
  const hex=match[1].length===3?match[1].split('').map(c=>c+c).join(''):match[1];
  assert.equal(hex.slice(0,2),hex.slice(2,4));assert.equal(hex.slice(2,4),hex.slice(4,6));
 }
});

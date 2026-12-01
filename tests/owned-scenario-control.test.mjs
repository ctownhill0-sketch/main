import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ownedScenarioControlSource,renderOwnedScenarioControl} from '../lib/owned-scenario-control.mjs';
import {normalizeScenarioDecline} from '../runtime/owned-scenario-control.js';

test('Plainrate controls provenance matches the actual original source and verbatim excerpt',()=>{
  const original=readFileSync(ownedScenarioControlSource.file);
  assert.equal(createHash('sha256').update(original).digest('hex'),ownedScenarioControlSource.sha256);
  const excerpt=readFileSync(ownedScenarioControlSource.originalSnippet,'utf8');
  assert.ok(original.toString().includes(excerpt));
  for(const symbol of ['function ce(','function E(','function le('])assert.ok(excerpt.includes(symbol));
});
test('exact-value companion preserves bounded Atlas 5-point assumptions and rejects invalid input',()=>{
  for(const [raw,value]of [['0',0],['100%',100],['25',25],['12',10],['12.6',15],['-40',0],['124',100]]){
    const actual=normalizeScenarioDecline(raw,30);assert.equal(actual.accepted,true);assert.equal(actual.value,value);
  }
  for(const raw of ['', 'abc', '25oops', '1e3', 'Infinity','NaN','0x10','1,000']){
    const actual=normalizeScenarioDecline(raw,30);assert.equal(actual.accepted,false);assert.equal(actual.value,30);assert.match(actual.message,/scenario has not changed/);
  }
  assert.match(normalizeScenarioDecline('12').message,/5-point/);
});
test('scenario control keeps source controller contract, accessible labels and no new financial records',()=>{
  const html=renderOwnedScenarioControl();
  assert.ok(html.includes('data-ax-decline min="0" max="100" step="5" value="0"'));
  assert.ok(html.includes('data-ax-decline-label'));
  assert.ok(html.includes('for="ax-collateral-decline"'));
  assert.ok(html.includes('id="ax-collateral-decline-note"'));
  assert.ok(html.includes('data-owned-decline-status role="status"'));
  assert.ok(html.includes('80 units'));
  assert.ok(!/Bramvox|Splendrel|mortgage|\$|<script|<iframe|live data|bank-grade/.test(html));
  assert.throws(()=>renderOwnedScenarioControl({idPrefix:'bad" onclick="x'}),RangeError);
});

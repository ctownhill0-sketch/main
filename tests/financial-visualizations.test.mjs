import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{cases}from'../content/atlas-cases.mjs';
import{meridianNetworks,aegisAlerts,capitalWaterfall}from'../content/product-samples.mjs';
import{ovaluxFinancialSource,renderFinancialWorkbench,renderFinancialProductLens,financialCases,financialProductGroups,formatFinancialValue}from'../lib/financial-visualizations.mjs';
test('Ovalux chart/notification provenance is exact supplied source, with transferred rules and path geometry',()=>{
 const source=readFileSync(ovaluxFinancialSource.file,'utf8');assert.equal(createHash('sha256').update(source).digest('hex'),ovaluxFinancialSource.sha256);
 const snippets=JSON.parse(readFileSync(ovaluxFinancialSource.snippets,'utf8'));for(const entry of snippets.selected)for(const rule of entry.sourceRules)assert.ok(source.includes(rule),entry.component);
 const css=readFileSync('runtime/financial-visualizations.css','utf8');for(const value of ['gap: 16px; height: 332px;','gap: 4px; height: 100%;','padding: 16px; position: absolute;'])assert.ok(css.includes(value));
 assert.ok(renderFinancialWorkbench().includes('M 0 2 C 0 0.895 0.895 0 2 0'));
});
test('canonical chart records remain separate and exact without inventing a fund denominator or canonical entities',()=>{
 const b=financialCases[0],s=financialCases[1];assert.deepEqual(b.records.map(r=>r.value),[cases.bramvox.everyPath,cases.bramvox.duplicates,cases.bramvox.countedOnce]);assert.equal(b.records[0].value-b.records[1].value,b.records[2].value);
 assert.deepEqual(s.records.map(r=>r.value),[cases.splendrel.illustrativeFundShare,cases.splendrel.connectedExposure]);assert.ok(s.limitation.includes('No monetary fund denominator'));assert.equal(formatFinancialValue(502,'USD million'),'$502.0m');assert.equal(formatFinancialValue(21.62,'percent'),'21.62%');assert.throws(()=>formatFinancialValue(NaN));
 assert.ok(!JSON.stringify(s).includes('536.'));assert.equal(financialCases.filter(x=>x.id==='bramvox').length,1);
});
test('product financial lenses reuse existing sample units, alert text and the authoritative waterfall',()=>{
 const meridian=financialProductGroups('meridian');assert.equal(meridian.length,meridianNetworks.length);for(let i=0;i<meridian.length;i++)assert.deepEqual(meridian[i].records.map(r=>r.value),meridianNetworks[i].assets.map(a=>a.units));
 const alert=financialProductGroups('aegis')[0];assert.equal(alert.records.length,aegisAlerts.length);for(let i=0;i<alert.records.length;i++){assert.equal(alert.records[i].limitation,aegisAlerts[i].uncertain);assert.equal(alert.records[i].review,aegisAlerts[i].steps)}
 const strata=financialProductGroups('strata');assert.deepEqual(strata[1].records.map(r=>r.value),capitalWaterfall(25).allocations.map(a=>a.recovery));assert.throws(()=>financialProductGroups('unknown'));
});
test('native financial scenes supply accessible data views and memory-only controls without remote transport',()=>{
 const html=renderFinancialWorkbench();assert.ok(html.includes('data-fv-case="bramvox"'));assert.ok(html.includes('data-fv-case="splendrel"'));assert.equal((html.match(/<table>/g)||[]).length,2);assert.ok(html.includes('data-fv-reset'));assert.ok(html.includes('aria-live="polite"'));assert.ok(html.includes('Refresh or reset clears this note'));assert.ok(html.includes('No additional holdings'));
 for(const id of ['meridian','aegis','strata']){const scene=renderFinancialProductLens(id);assert.ok(scene.includes('data-financial-workbench="financial-'+id+'"'));assert.doesNotMatch(scene,/<iframe|<script|src="https?:|href="https?:|localStorage|live monitoring available/)}
});

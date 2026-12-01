import test from 'node:test';
import assert from 'node:assert/strict';
import {meridianNetworks,selectMeridian,tokenBreakdown,aegisAlerts,createAegisState,updateAegis,aegisAllowedActions,strataLayers,capitalWaterfall,nexusLayers,nexusProducts,nexusSelection} from '../content/product-samples.mjs';
import {renderMeridianExperience,renderAegisExperience,renderStrataExperience,renderNexusExperience} from '../lib/product-experiences.mjs';

test('Meridian network changes reset its role; view controls select the relevant record without inventing addresses',()=>{
 let state=selectMeridian({network:'harbor',node:'reserve',view:'relationships'},{type:'view',id:'provenance'});
 assert.equal(state.node,'settlement');
 state=selectMeridian(state,{type:'network',id:'estuary'});
 assert.equal(state.node,'reserve');assert.equal(state.network,'estuary');
 assert.equal(selectMeridian(state,{type:'node',id:'unknown'}),state);
 assert.equal(selectMeridian(state,{type:'network',id:'unknown'}),state);
 for(const network of meridianNetworks){
  assert.equal(new Set(network.nodes.map(n=>n.id)).size,network.nodes.length);
  for(const edge of network.edges)for(const id of edge)assert(network.nodes.some(n=>n.id===id));
  for(const node of network.nodes){assert.match(node.role,/^ROLE-/);assert(node.source.includes('invented'));assert(node.gap.length>20);}
 }
 assert.deepEqual(selectMeridian(state,{type:'reset'}),{network:'harbor',node:'reserve',view:'relationships'});
});
test('Meridian composition is reproducible and changes between the two fictional networks',()=>{
 for(const network of meridianNetworks){const b=tokenBreakdown(network.id);assert.equal(b.total,100);assert.equal(b.assets.reduce((sum,a)=>sum+a.percent,0),100);}
 assert.notDeepEqual(tokenBreakdown('harbor').assets,tokenBreakdown('estuary').assets);
});
test('Aegis allows review transitions only in sequence and retains evidence limitations and per-alert history',()=>{
 const initial=createAegisState();
 assert.equal(updateAegis(initial,{type:'record'}),initial);
 let state=updateAegis(initial,{type:'begin'});
 assert.equal(state.reviews.concentration,'In review');assert.equal(initial.reviews.concentration,'Open');
 state=updateAegis(state,{type:'request'});assert.equal(state.reviews.concentration,'Evidence requested');
 assert.deepEqual(aegisAllowedActions('Evidence requested'),['begin']);
 state=updateAegis(state,{type:'begin'});state=updateAegis(state,{type:'record'});
 assert.equal(state.reviews.concentration,'Review recorded');assert.match(state.history.at(-1).label,/limitations retained/);
 assert.equal(updateAegis(state,{type:'record'}),state);
 state=updateAegis(state,{type:'select',id:'collateral'});assert.equal(state.reviews.collateral,'Open');assert.equal(state.reviews.concentration,'Review recorded');
 state=updateAegis(state,{type:'begin'});assert.equal(state.history.at(-1).alert,'collateral');
 assert.deepEqual(state.history.map(h=>h.sequence),[1,2,3,4,5]);
 assert(aegisAlerts.every(a=>a.uncertain.length>30&&a.sources.length>0&&a.steps.length>30));
 assert.deepEqual(updateAegis(state,{type:'reset'}),createAegisState());
});
test('Aegis category filtering always retains a visible selected alert',()=>{
 const state=updateAegis(createAegisState(),{type:'filter',id:'Documentation'});
 assert.equal(state.selected,'collateral');assert.equal(state.filter,'Documentation');
 assert.equal(updateAegis(state,{type:'filter',id:'missing'}),state);
});
test('Strata toy waterfall conserves the available pool, respects priority and bounds invalid inputs',()=>{
 assert.equal(strataLayers.reduce((sum,l)=>sum+l.units,0),100);
 const base=capitalWaterfall(0);assert.deepEqual(base.allocations.map(l=>l.recovery),[55,25,20]);
 const loss=capitalWaterfall(30);assert.deepEqual(loss.allocations.map(l=>l.recovery),[55,15,0]);assert.deepEqual(loss.allocations.map(l=>l.shortfall),[0,10,20]);
 assert.deepEqual(capitalWaterfall(60).allocations.map(l=>l.recovery),[40,0,0]);
 for(let decline=0;decline<=100;decline+=5){const result=capitalWaterfall(decline);assert.equal(result.totalRecovered,result.available);assert.equal(result.allocations.reduce((sum,l)=>sum+l.shortfall,0),decline);}
 assert.equal(capitalWaterfall(-20).available,100);assert.equal(capitalWaterfall(150).available,0);assert.equal(capitalWaterfall(NaN).available,100);
});
test('Nexus selections refer only to declared conceptual layers and keep future APIs planned',()=>{
 assert.equal(nexusProducts.length,6);assert.equal(new Set(nexusLayers.map(l=>l.id)).size,nexusLayers.length);
 for(const product of nexusProducts){const selected=nexusSelection(product.id,'api');assert(selected.connected);assert.equal(selected.activeLayers.length,product.layers.length);assert.match(selected.layer.description,/No public API/);for(const id of product.layers)assert(nexusLayers.some(l=>l.id===id));}
 assert.equal(nexusSelection('aegis','identity').connected,false);
 assert.equal(nexusSelection('unknown','unknown').product.id,'atlas');
});
test('Dedicated workspaces provide native controls, status, disclosure, a graph alternative, and no canonical financial samples',()=>{
 for(const [id,render] of [['meridian',renderMeridianExperience],['aegis',renderAegisExperience],['strata',renderStrataExperience],['nexus',renderNexusExperience]]){
  const html=render();assert.match(html,new RegExp(`data-product-experience="${id}"`));assert.match(html,/type="button"/);assert.match(html,/aria-live="polite"/);assert.match(html,/Reset demonstration/);assert.match(html,/(Fictional|fictional|Planned infrastructure)/);
  assert.doesNotMatch(html,/502\.0|242\.0|260\.0|116\.0|21\.62|0x[0-9a-f]{40}/i);
 }
 assert.match(renderMeridianExperience(),/Read the relationships as a list/);
 assert.match(renderNexusExperience(),/Read the selected architecture as a list/);
 assert.match(renderNexusExperience({compact:true}),/ep-nexus-compact/);
});

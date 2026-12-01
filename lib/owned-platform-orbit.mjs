import {products} from '../content/public-content.mjs';
import {escape as e} from './html.mjs';

/** Bounded source-geometry port of Payflux OrbitIntegrations, not an integration. */
export const ownedPlatformOrbitSource = Object.freeze({
  template:'Payflux',file:'references/owned-templates/payflux/assets/aae89ae1.js',
  sha256:'2c02ad86dac128431801a84922b91216cc1e56ce29ed0c6a96d05ba715d427a2',
  symbol:'S / OrbitIntegrations',designWidth:1300,designHeight:1002,
  innerRadius:324,outerRadius:426,innerStart:-90,outerStart:-113,
  sourceSnippet:'docs/owned-templates/source-snippets/payflux-orbit.txt',
  reuse:'Actual two-ring DOM/SVG hierarchy, 1300×1002 stage, source radii/start angles and exact cosine/sine node/relationship-line geometry; native state controller and narrow layout are authored adaptations.'
});

export const ownedPlatformOrbitRecords = Object.freeze([
  ...products.map(product=>Object.freeze({...product,ring:'outer',href:product.id==='atlas'?'/atlas':'/products/'+product.id})),
  Object.freeze({id:'ai-workforce',name:'AI Workforce',ring:'outer',status:'Future concept',summary:'Permission-scoped institutional analyst roles with source review and human decisions.',detail:'The public analyst workspace uses prewritten tasks and local state. No model call, autonomous investigation or operational AI service runs here.',href:'/products/ai-workforce'}),
  Object.freeze({id:'relationships',name:'Relationships',ring:'inner',status:'Shared analytical principle',summary:'Understand the structure before interpreting an aggregate.',detail:'A connection supplies context for an investigation. It does not establish economic exposure, ownership or authority without an appropriate basis.',href:'/atlas'}),
  Object.freeze({id:'evidence',name:'Evidence',ring:'inner',status:'Shared analytical principle',summary:'Keep source material, calculation and interpretation distinct.',detail:'Available evidence and remaining gaps belong beside a conclusion. The public workshop provides authored teaching notes, not authentic institutional source documents.',href:'/methodology'}),
  Object.freeze({id:'judgment',name:'Judgment',ring:'inner',status:'Shared analytical principle',summary:'Keep responsibility with the human reviewer.',detail:'An analyst needs to inspect assumptions and unresolved questions. A future assistant or workflow does not replace accountable institutional judgment.',href:'/methodology'})
]);

/** The original S/$ node placement: (start + index * 360/count) * PI/180. */
export function ownedOrbitPosition(index,count,radius,startAngle,nodeSize=94) {
  if(!Number.isInteger(index)||!Number.isInteger(count)||index<0||count<1||index>=count||![radius,startAngle,nodeSize].every(Number.isFinite)||radius<0||nodeSize<0)throw new RangeError('Invalid orbit geometry');
  const angle=(startAngle+index*360/Math.max(count,1))*Math.PI/180;
  return {x:650+Math.cos(angle)*radius,y:501+Math.sin(angle)*radius,lineX:650+Math.cos(angle)*(radius-nodeSize/2),lineY:501+Math.sin(angle)*(radius-nodeSize/2)};
}

const fixed=value=>Number(value.toFixed(4));
function recordButton(record,index,count) {
  // The original inner ring has eight source slots. Keep three of those actual
  // positions (0/3/5), rather than redistributing the labels into near-radial
  // collisions with the outer ring when replacing its provider artwork.
  const inner=record.ring==='inner',slot=inner?[0,3,5][index]:index,p=ownedOrbitPosition(slot,inner?8:count,inner?324:426,inner?-90:-113,inner?57:94),selected=record.id==='atlas';
  return `<button type="button" class="opo-node opo-node-${record.ring}" data-opo-id="${e(record.id)}" data-opo-record="${e(JSON.stringify(record))}" data-opo-line-x="${fixed(p.lineX)}" data-opo-line-y="${fixed(p.lineY)}" aria-pressed="${selected}" aria-controls="owned-orbit-inspector" style="--opo-x:${fixed(p.x/1300*100)}%;--opo-y:${fixed(p.y/1002*100)}%"><span>${e(record.name)}</span><svg class="opo-selected-mark" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
}

export function renderOwnedPlatformOrbit() {
  const outer=ownedPlatformOrbitRecords.filter(record=>record.ring==='outer'),inner=ownedPlatformOrbitRecords.filter(record=>record.ring==='inner'),atlas=outer[0],p=ownedOrbitPosition(0,outer.length,426,-113);
  return `<section class="sw-page-feature sw-owned-platform-orbit" data-owned-platform-orbit aria-labelledby="owned-orbit-title">
    <div class="opo-heading"><h2 id="owned-orbit-title">A shared foundation.<br>Distinct product directions.</h2><p>Select a product or analytical principle to explore its intended role. Atlas is the flagship and primary engineering focus.</p></div>
    <div class="opo-workspace"><div class="opo-stage" role="group" aria-label="STONEWARD product directions and shared analytical principles">
      <svg class="opo-rings" viewBox="0 0 1300 1002" aria-hidden="true"><circle cx="650" cy="501" r="426" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="650" cy="501" r="324" fill="none" stroke="currentColor" stroke-width="1.5"/><line data-opo-line x1="650" y1="501" x2="${fixed(p.lineX)}" y2="${fixed(p.lineY)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 6"/></svg>
      <div class="opo-center" aria-hidden="true"><img src="/brand/symbol-light.svg" width="38" height="38" alt=""></div>
      <div class="opo-outer-records">${outer.map((record,index)=>recordButton(record,index,outer.length)).join('')}</div>
      <div class="opo-inner-records">${inner.map((record,index)=>recordButton(record,index,inner.length)).join('')}</div>
    </div><aside class="opo-inspector" id="owned-orbit-inspector" aria-labelledby="owned-orbit-name"><h3 id="owned-orbit-name" data-opo-name>${e(atlas.name)}</h3><p class="opo-status" data-opo-status>${e(atlas.status)}</p><p class="opo-summary" data-opo-summary>${e(atlas.summary)}</p><p data-opo-detail>${e(atlas.detail)}</p><a data-opo-link href="${e(atlas.href)}">Explore Atlas <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a></aside></div>
    <p class="opo-boundary">An illustrative map of the platform vision. These lines describe conceptual relationships, not live integrations or operational services.</p><p class="opo-announcement" data-opo-announcement role="status" aria-live="polite"></p>
  </section>`;
}

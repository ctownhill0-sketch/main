import {meridianNetworks,getMeridianNetwork,tokenBreakdown,selectMeridian,sourceMotion,aegisAlerts,createAegisState,updateAegis,aegisAllowedActions,strataLayers,capitalWaterfall,nexusSelection} from '/content/product-samples.mjs';

const esc=(value='')=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(root,selector,value)=>{const node=root.querySelector(selector);if(node)node.textContent=value;};
const html=(root,selector,value)=>{const node=root.querySelector(selector);if(node)node.innerHTML=value;};
const facts=(items)=>`<dl class="ep-facts">${items.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const motionQuery=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const panelAnimations=new WeakMap();
const activeAnimations=new Set();
motionQuery?.addEventListener('change',event=>{if(event.matches)for(const animation of activeAnimations)animation.cancel();});
function enter(panel) {
  if(!panel)return;
  panelAnimations.get(panel)?.cancel();
  if(motionQuery?.matches||typeof panel.animate!=='function')return;
  // zo from the actual Verity Choices component is adapted to a native visible entry.
  const tween=sourceMotion.verity;
  const animation=panel.animate([{opacity:.86,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:tween.duration*1000,delay:tween.delay*1000,easing:`cubic-bezier(${tween.ease.join(',')})`,iterations:1});
  panelAnimations.set(panel,animation);
  activeAnimations.add(animation);
  animation.addEventListener('finish',()=>activeAnimations.delete(animation),{once:true});
  animation.addEventListener('cancel',()=>activeAnimations.delete(animation),{once:true});
}
function announce(root,value){text(root,'[data-ep-live]',value);}
function setSourceTiming(root){
  for(const [name,tween] of Object.entries(sourceMotion)){
    root.style.setProperty(`--ep-${name==='verity'?'ver':'saro'}-duration`,`${tween.duration*1000}ms`);
    root.style.setProperty(`--ep-${name==='verity'?'ver':'saro'}-ease`,`cubic-bezier(${tween.ease.join(',')})`);
  }
}
function meridian(root){
 let state={network:'harbor',node:'reserve',view:'relationships'};
 function render(){
  const network=getMeridianNetwork(state.network),node=network.nodes.find(n=>n.id===state.node)||network.nodes[0];
  root.querySelectorAll('[data-meridian-network]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.meridianNetwork===network.id));
  root.querySelectorAll('[data-meridian-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.meridianView===state.view));
  text(root,'[data-meridian-model]',network.model);
  root.querySelectorAll('[data-meridian-node]').forEach(b=>{
    const data=network.nodes.find(n=>n.id===b.dataset.meridianNode);
    b.setAttribute('aria-pressed',data.id===node.id);b.style.setProperty('--node-x',`${data.x}%`);b.style.setProperty('--node-y',`${data.y}%`);
    b.querySelector('[data-node-label]').textContent=data.label;
  });
  html(root,'[data-meridian-edges]',network.edges.map(([from,to])=>{
    const a=network.nodes.find(n=>n.id===from),b=network.nodes.find(n=>n.id===to);
    const connected=state.view==='provenance'?[['reserve','custody'],['custody','settlement']].some(e=>e[0]===from&&e[1]===to):from===node.id||to===node.id;
    return `<path data-edge="${from}-${to}" class="${connected?'ep-edge-active':''}" d="M${a.x*10} ${a.y*3.6} L${b.x*10} ${b.y*3.6}"/>`;
  }).join(''));
  html(root,'[data-meridian-relationships]',network.edges.map(([a,b])=>`<li>${esc(network.nodes.find(n=>n.id===a).label)} → ${esc(network.nodes.find(n=>n.id===b).label)}</li>`).join(''));
  text(root,'[data-meridian-type]',node.type);text(root,'[data-meridian-title]',node.label);text(root,'[data-meridian-role]',node.role);text(root,'[data-meridian-description]',node.description);text(root,'[data-meridian-source]',node.source);text(root,'[data-meridian-gap]',node.gap);html(root,'[data-meridian-facts]',facts(node.facts));
  const breakdown=tokenBreakdown(network.id);
  html(root,'[data-meridian-breakdown]',breakdown.assets.map((a,i)=>`<div><span>${esc(a.name)}</span><div class="ep-token-track"><span style="width:${a.percent}%;--bar-tone:${i}"></span></div><strong>${a.units} units</strong></div>`).join(''));
  text(root,'[data-meridian-total]',`${breakdown.total} total sample units. Cash-token units are a stablecoin-style concept, without a peg or reserve assertion.`);
  enter(root.querySelector('[data-meridian-inspector]'));
  announce(root,`${network.name} selected. ${node.label} in view. ${node.gap}`);
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!root.contains(button))return;
  const action=button.dataset.epAction==='reset'?{type:'reset'}:button.dataset.meridianNetwork?{type:'network',id:button.dataset.meridianNetwork}:button.dataset.meridianNode?{type:'node',id:button.dataset.meridianNode}:button.dataset.meridianView?{type:'view',id:button.dataset.meridianView}:null;
  if(action){state=selectMeridian(state,action);render();}
 });
}
function aegis(root){
 let state=createAegisState();
 function render(){
  const alert=aegisAlerts.find(a=>a.id===state.selected),status=state.reviews[alert.id];
  root.querySelectorAll('[data-aegis-alert]').forEach(button=>{
   const record=aegisAlerts.find(a=>a.id===button.dataset.aegisAlert);
   button.hidden=state.filter!=='All'&&record.category!==state.filter;
   button.setAttribute('aria-pressed',record.id===state.selected);
   button.querySelector('[data-aegis-row-state]').textContent=state.reviews[record.id];
  });
  root.querySelector('[data-aegis-filter]').value=state.filter;
  for(const [key,value] of Object.entries({category:alert.category,title:alert.name,entity:alert.entity,indicator:alert.indicator,detected:alert.detected,why:alert.why,uncertain:alert.uncertain,steps:alert.steps,state:status}))text(root,`[data-aegis-${key}]`,value);
  html(root,'[data-aegis-facts]',facts(alert.facts));
  html(root,'[data-aegis-sources]',alert.sources.map(source=>`<li>${esc(source)}</li>`).join(''));
  const allowed=aegisAllowedActions(status);
  root.querySelectorAll('[data-aegis-action]').forEach(button=>{
   button.disabled=!allowed.includes(button.dataset.aegisAction);
   button.hidden=button.dataset.aegisAction==='reopen'&&!allowed.includes('reopen');
  });
  html(root,'[data-aegis-history]',state.history.length?state.history.slice().reverse().map(item=>`<li><span>${item.sequence.toString().padStart(2,'0')}</span><strong>${esc(aegisAlerts.find(a=>a.id===item.alert).name)}</strong> · ${esc(item.label)}</li>`).join(''):'<li>No review actions recorded. Select an alert, then begin a review.</li>');
  announce(root,`${alert.name} selected. Review state: ${status}. Evidence limitations remain visible.`);
 }
 root.addEventListener('change',event=>{if(event.target.matches('[data-aegis-filter]')){state=updateAegis(state,{type:'filter',id:event.target.value});render();enter(root.querySelector('[data-aegis-detail]'));}});
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!root.contains(button))return;
  const action=button.dataset.epAction==='reset'?{type:'reset'}:button.dataset.aegisAlert?{type:'select',id:button.dataset.aegisAlert}:button.dataset.aegisAction?{type:button.dataset.aegisAction}:null;
  if(!action)return;state=updateAegis(state,action);render();
  if(action.type==='select'||action.type==='reset')enter(root.querySelector('[data-aegis-detail]'));
  if(button.disabled||button.hidden){const next=aegisAllowedActions(state.reviews[state.selected])[0];root.querySelector(`[data-aegis-action="${next}"]`)?.focus();}
 });
}
function strata(root){
 let layerId='senior',decline=0;
 function renderLayer(){
  const layer=strataLayers.find(l=>l.id===layerId)||strataLayers[0];
  root.querySelectorAll('[data-strata-layer]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.strataLayer===layer.id));
  text(root,'[data-strata-rank]',layer.rank);text(root,'[data-strata-title]',layer.name);text(root,'[data-strata-source]',layer.source);text(root,'[data-strata-limitation]',layer.limitation);
  html(root,'[data-strata-facts]',facts([['Instrument',layer.instrument],['Associated entity',layer.entity],['Illustrative obligation',layer.obligation],['Collateral relationship',layer.collateral],['Facility terms',layer.terms],['Guarantee',layer.guarantee],['Covenant structure',layer.covenant],['Refinancing dependency',layer.refinance]]));
  enter(root.querySelector('[data-strata-inspector]'));
 }
 function renderWaterfall(){
  const result=capitalWaterfall(decline);
  text(root,'[data-strata-decline-output]',`${result.decline}%`);text(root,'[data-strata-available]',`${result.available} units`);
  root.querySelector('[data-strata-decline]').value=result.decline;
  for(const layer of result.allocations){text(root,`[data-strata-recovery="${layer.id}"]`,`${layer.recovery} units`);text(root,`[data-strata-shortfall="${layer.id}"]`,`${layer.shortfall} units`);}
  announce(root,`${strataLayers.find(l=>l.id===layerId).name} selected. ${result.decline}% asset-pool decline. ${result.available} abstract units available. Senior allocation ${result.allocations[0].recovery}; subordinated allocation ${result.allocations[1].recovery}; equity allocation ${result.allocations[2].recovery}.`);
 }
 root.addEventListener('input',event=>{if(event.target.matches('[data-strata-decline]')){decline=Number(event.target.value);renderWaterfall();}});
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!root.contains(button))return;
  if(button.dataset.epAction==='reset'){layerId='senior';decline=0;renderLayer();renderWaterfall();}
  else if(button.dataset.strataLayer){layerId=button.dataset.strataLayer;renderLayer();renderWaterfall();}
 });
}
function nexus(root){
 let productId='atlas',layerId='evidence';
 function render(){
  const {product,layer,connected,activeLayers}=nexusSelection(productId,layerId);
  root.querySelectorAll('[data-nexus-product]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.nexusProduct===product.id));
  root.querySelectorAll('[data-nexus-layer]').forEach(button=>{
   const included=product.layers.includes(button.dataset.nexusLayer);
   button.classList.toggle('ep-connected',included);button.setAttribute('aria-pressed',button.dataset.nexusLayer===layer.id);
   button.querySelector('[data-nexus-layer-connection]').textContent=included?'In selected concept':'Outside selected concept';
  });
  text(root,'[data-nexus-product-name]',product.name);text(root,'[data-nexus-product-status]',product.status);text(root,'[data-nexus-product-description]',product.description);text(root,'[data-nexus-layer-name]',layer.name);text(root,'[data-nexus-layer-description]',layer.description);text(root,'[data-nexus-connection]',`${product.name} · ${connected?'proposed connection':'outside this selected concept'}`);
  text(root,'[data-nexus-boundary]',layer.id==='api'?'Future API architecture is planned. There is no API endpoint, deployed integration, developer credential or delivery commitment.':connected?'Highlighted links are conceptual relationships. They do not establish a shared operational data model, a deployed product or an available integration.':'This layer is not highlighted for the selected product in this diagram. The drawing is an explanatory selection, not an exhaustive technical specification.');
  html(root,'[data-nexus-alternative]',activeLayers.map(l=>`<li>${esc(product.name)} → ${esc(l.name)}</li>`).join(''));
  enter(root.querySelector('.ep-nexus-inspector'));
  announce(root,`${product.name} architecture selected. ${activeLayers.length} proposed layers highlighted. Inspecting ${layer.name}; ${connected?'proposed connection':'outside this selected concept'}.`);
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!root.contains(button))return;
  if(button.dataset.epAction==='reset'){productId='atlas';layerId='evidence';render();}
  else if(button.dataset.nexusProduct){productId=button.dataset.nexusProduct;render();}
  else if(button.dataset.nexusLayer){layerId=button.dataset.nexusLayer;render();}
 });
}
export function initializeProductExperiences(scope=document){
 const initializers={meridian,aegis,strata,nexus};
 for(const root of scope.querySelectorAll('[data-product-experience]')){
  if(root.dataset.epInitialized==='true')continue;
  const initialize=initializers[root.dataset.productExperience];if(!initialize)continue;
  root.dataset.epInitialized='true';setSourceTiming(root);initialize(root);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initializeProductExperiences(),{once:true});else initializeProductExperiences();

/** Native event adapter for public source transplants. Source geometry and copy
 * are server-rendered. No network, storage, timers, generated output or tasks. */
const mounted=new WeakSet();
function announce(root,text){const live=root.querySelector('[data-fs-announcement]');if(live)live.textContent=text}
function markChanged(element){if(!element||matchMedia('(prefers-reduced-motion: reduce)').matches)return;element.classList.remove('is-changing');void element.offsetWidth;element.classList.add('is-changing')}
// Directly translated Verity op ie/z math, measured in CSS pixels so the
// original54px nodes and cubic endpoints remain attached at each viewport.
function layoutWorkflow(panel){
 const map=panel.querySelector('.fs-workflow-map');if(!map||panel.hidden||matchMedia('(max-width:540px)').matches)return;
 const width=map.clientWidth,height=map.clientHeight;if(!width||!height)return;
 const columns=[width*.27,width*.5,width*.73],rowHeight=Math.max(68,(height-54-16)/5),cardWidth=Math.min(240,width*.39),points=[];
 map.querySelectorAll('[data-fs-node]').forEach(button=>{const column=Number(button.dataset.fsColumn),row=Number(button.dataset.fsRow),x=columns[column],y=8+row*rowHeight+27;points[Number(button.dataset.fsNode)]={x,y};button.style.setProperty('--fs-node-left',`${x-cardWidth/2}px`);button.style.setProperty('--fs-node-top',`${y-27}px`);button.style.setProperty('--fs-node-width',`${cardWidth}px`)});
 const svg=map.querySelector('svg.fs-workflow-lines');svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
 svg.querySelectorAll('[data-fs-edge-from]').forEach(edge=>{const from=points[Number(edge.dataset.fsEdgeFrom)],to=points[Number(edge.dataset.fsEdgeTo)],start=from.y+27,end=to.y-27,middle=(start+end)/2;edge.setAttribute('d',`M${from.x},${start} C${from.x},${middle} ${to.x},${middle} ${to.x},${end}`)});
}
function chooseMode(root,id){
 const tab=root.querySelector(`[data-fs-mode="${id}"]`);if(!tab)return;
 root.querySelectorAll('[data-fs-mode]').forEach(button=>{const selected=button===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});
 root.querySelectorAll('[data-fs-mode-panel]').forEach(panel=>panel.hidden=panel.dataset.fsModePanel!==id);
 root.querySelectorAll('[data-fs-mode-panel]').forEach(layoutWorkflow);
 announce(root,tab.textContent+' concept selected.');
}
function chooseNode(root,panel,index){
 const button=panel.querySelector(`[data-fs-node="${index}"]`);if(!button)return;
 panel.querySelectorAll('[data-fs-node]').forEach(node=>{const selected=node===button;node.classList.toggle('is-selected',selected);node.setAttribute('aria-pressed',String(selected))});
 panel.querySelectorAll('[data-fs-node-detail]').forEach(detail=>{const selected=detail.dataset.fsNodeDetail===index;detail.hidden=!selected;if(selected)markChanged(detail)});
 panel.querySelectorAll('[data-fs-edge-from]').forEach(edge=>edge.classList.toggle('is-related',edge.dataset.fsEdgeFrom===index||edge.dataset.fsEdgeTo===index));
 announce(root,button.querySelector('strong').textContent+' context selected.');
}
function chooseRole(root,id){
 const tab=root.querySelector(`[data-fs-role="${id}"]`);if(!tab)return;
 root.querySelectorAll('[data-fs-role]').forEach(button=>{const selected=button===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});
 root.querySelectorAll('[data-fs-role-panel]').forEach(panel=>{panel.hidden=panel.dataset.fsRolePanel!==id;if(!panel.hidden)markChanged(panel)});
 announce(root,tab.textContent+' responsibility preview selected.');
}
function chooseSource(root,panel,index){
 const button=panel.querySelector(`[data-fs-source="${index}"]`);if(!button)return;
 panel.querySelectorAll('[data-fs-source]').forEach(source=>source.setAttribute('aria-pressed',String(source===button)));
 panel.querySelectorAll('[data-fs-source-detail]').forEach(detail=>detail.hidden=detail.dataset.fsSourceDetail!==index);
 announce(root,button.querySelector('span').childNodes[0].textContent+' requirement selected. No source is connected.');
}
export function initializeFlagshipSourceScenes(scope=document){
 scope.querySelectorAll('[data-flagship-scene]').forEach(root=>{
  if(mounted.has(root))return;mounted.add(root);
  root.querySelectorAll('[data-fs-mode-panel]').forEach(panel=>{layoutWorkflow(panel);const map=panel.querySelector('.fs-workflow-map');if(map&&typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!root.isConnected){observer.disconnect();return}layoutWorkflow(panel)});observer.observe(map)}});
  root.addEventListener('click',event=>{
   const button=event.target.closest('button');if(!button||!root.contains(button))return;
   if(button.hasAttribute('data-fs-mode'))chooseMode(root,button.dataset.fsMode);
   if(button.hasAttribute('data-fs-node'))chooseNode(root,button.closest('[data-fs-mode-panel]'),button.dataset.fsNode);
   if(button.hasAttribute('data-fs-role'))chooseRole(root,button.dataset.fsRole);
   if(button.hasAttribute('data-fs-source'))chooseSource(root,button.closest('[data-fs-role-panel]'),button.dataset.fsSource);
   if(button.hasAttribute('data-fs-reset')){root.querySelectorAll('[data-fs-mode-panel]').forEach(panel=>chooseNode(root,panel,'0'));chooseMode(root,'evidence');announce(root,'Evidence chain and its initial question restored.')}
  });
  root.addEventListener('keydown',event=>{
   const tab=event.target.closest('[role="tab"]');if(!tab||!root.contains(tab))return;
   const list=tab.closest('[role="tablist"]'),tabs=[...list.querySelectorAll('[role="tab"]')],current=tabs.indexOf(tab);let next;
   if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(current+1)%tabs.length;
   if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(current-1+tabs.length)%tabs.length;
   if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;
   if(next===undefined)return;event.preventDefault();tabs[next].focus();tabs[next].click();
  });
 });
}
initializeFlagshipSourceScenes();

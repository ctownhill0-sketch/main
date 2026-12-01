/** Native controllers for source-derived financial scenes. No network or storage. */
const mounted=new WeakSet();
export function bindFinancialWorkbench(root){
 if(mounted.has(root))return;mounted.add(root);
 const all=selector=>[...root.querySelectorAll(selector)],q=selector=>root.querySelector(selector);
 let selected=root.dataset.fvInitial,view='visual';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();const stop=()=>{for(const a of active)a.cancel();active.clear()};
 const enter=(panel)=>{stop();if(reduced.matches||document.hidden)return;const r=panel.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const nodes=[...panel.querySelectorAll('.fv-bar')];for(const[n,i]of(nodes.length?nodes:[panel.querySelector('.fv-inspector')]).entries()){const a=i.animate([{opacity:.6,transform:nodes.length?'scaleY(.84)':'translateY(5px)'},{opacity:1,transform:nodes.length?'scaleY(1)':'translateY(0)'}],{duration:320,delay:n*35,easing:'cubic-bezier(.16,1,.3,1)'});active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a))}};reduced.addEventListener('change',()=>{if(reduced.matches)stop()});addEventListener('pagehide',stop,{once:true});
 const announce=text=>{q('[data-fv-announcement]').textContent=text};
 function setView(next){view=next;all('[data-fv-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fvView===view)));all('[data-fv-visual]').forEach(el=>el.hidden=view!=='visual');all('[data-fv-table]').forEach(el=>el.hidden=view!=='table')}
 function selectRecord(button,commit=true){
  let item;try{item=JSON.parse(button.dataset.fvItem)}catch{return}
  const panel=button.closest('[data-fv-panel]');if(!panel||!item)return;
  if(commit){panel.dataset.fvSelected=item.id;panel.querySelectorAll('[data-fv-record]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.fvRecord===item.id)))}
  const put=(selector,text)=>{panel.querySelector(selector).textContent=text};
  put('[data-fv-inspector-title]',item.label);put('[data-fv-inspector-value]',item.display);put('[data-fv-inspector-basis]',item.basis);put('[data-fv-inspector-gap]',item.limitation);put('[data-fv-review-text]',item.review||'');panel.querySelector('[data-fv-review]').hidden=!item.review;
  if(commit)announce(item.label+'. '+item.display+'. '+item.basis);
 }
 function choose(id){const panel=q(`[data-fv-panel="${id}"]`);if(!panel)return;selected=id;all('[data-fv-panel]').forEach(n=>n.hidden=n!==panel);all('[data-fv-case]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fvCase===id)));const first=panel.querySelector('[data-fv-record]');if(first)selectRecord(first);root.dataset.fvCurrent=id;if(root.dataset.fvReady==='true')enter(panel)}
 root.addEventListener('click',event=>{const target=event.target.closest('[data-fv-case],[data-fv-view],[data-fv-record],[data-fv-reset]');if(!target||!root.contains(target))return;if(target.hasAttribute('data-fv-case'))choose(target.dataset.fvCase);else if(target.hasAttribute('data-fv-view')){setView(target.dataset.fvView);announce(view==='table'?'Known values shown in a data table.':'Visual presentation restored.')}else if(target.hasAttribute('data-fv-record'))selectRecord(target);else{setView('visual');choose(root.dataset.fvInitial);all('[data-fv-note]').forEach(n=>n.value='');all('.fv-basis').forEach(n=>n.open=false);announce('View, selection and local note reset. Illustrative data is unchanged.')}});
 root.addEventListener('pointerover',event=>{const record=event.target.closest('[data-fv-record]');if(record&&root.contains(record))selectRecord(record,false)});
 root.addEventListener('focusin',event=>{const record=event.target.closest('[data-fv-record]');if(record&&root.contains(record))selectRecord(record,false)});
 root.addEventListener('pointerleave',()=>{const panel=q(`[data-fv-panel="${selected}"]`),button=panel?.querySelector(`[data-fv-record="${panel.dataset.fvSelected}"]`);if(button)selectRecord(button,false)});
 setView(view);choose(selected);root.dataset.fvReady='true';
}
if(typeof document!=='undefined'){document.querySelectorAll('[data-financial-workbench]').forEach(bindFinancialWorkbench);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-financial-workbench]').forEach(bindFinancialWorkbench),{once:true})}

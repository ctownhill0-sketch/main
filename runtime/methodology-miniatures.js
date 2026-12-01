/** Native, local selection for Asset's five methodology concepts.
 * Illustrations and both views are rendered by the server; no data is fetched. */
const mounted=new WeakSet();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function changeMotion(element){if(reduced.matches)return;element.classList.remove('is-changing');void element.offsetWidth;element.classList.add('is-changing')}
function announce(root,text){const node=root.querySelector('[data-mm-announcement]');if(node)node.textContent=text}
function select(root,id,{scroll=false}={}){
 const selected=root.querySelector(`[data-mm-tab="${id}"]`);if(!selected)return;
 const changed=root.dataset.mmCurrent!==id;
 root.dataset.mmCurrent=id;
 root.querySelectorAll('[data-mm-tab]').forEach(tab=>{const active=tab===selected;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1});
 root.querySelectorAll('[data-mm-panel]').forEach(panel=>{const active=panel.dataset.mmPanel===id;panel.hidden=!active;if(active&&changed)changeMotion(panel)});
 if(scroll){
  const strip=selected.closest('.mm-tabs');
  if(strip&&strip.scrollWidth>strip.clientWidth){
   const card=selected.getBoundingClientRect(),frame=strip.getBoundingClientRect();
   // Move only the card strip. scrollIntoView also animates the document and
   // can leave the selected card clipped when a later vertical action cancels it.
   strip.scrollTo({left:strip.scrollLeft+card.left-frame.left-(strip.clientWidth-card.width)/2,behavior:'instant'});
  }
 }
 if(changed)announce(root,selected.querySelector('.mm-card-label>span').textContent+' methodology selected.');
}
function compare(root,button){
 const panel=button.closest('[data-mm-panel]'),next=panel.dataset.mmVariant==='0'?'1':'0';
 panel.dataset.mmVariant=next;button.setAttribute('aria-pressed',String(next==='1'));
 panel.querySelectorAll('[data-mm-view]').forEach(view=>{const active=view.dataset.mmView===next;view.hidden=!active;if(active)changeMotion(view)});
 const title=panel.querySelector(`[data-mm-view="${next}"] .mm-view-caption>strong`);announce(root,title.textContent+'. Illustrative view changed.');
}
export function initializeMethodologyMiniatures(root){
 if(mounted.has(root))return;mounted.add(root);
 root.addEventListener('focusin',event=>{const tab=event.target.closest('[data-mm-tab]');if(tab)select(root,tab.dataset.mmTab,{scroll:true})});
 root.addEventListener('click',event=>{const tab=event.target.closest('[data-mm-tab]');if(tab)select(root,tab.dataset.mmTab,{scroll:true});const button=event.target.closest('[data-mm-compare]');if(button)compare(root,button)});
 root.addEventListener('keydown',event=>{const tab=event.target.closest('[data-mm-tab]');if(!tab)return;const tabs=[...root.querySelectorAll('[data-mm-tab]')],index=tabs.indexOf(tab);let next;
  if(['ArrowRight','ArrowDown'].includes(event.key))next=(index+1)%tabs.length;else if(['ArrowLeft','ArrowUp'].includes(event.key))next=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
  event.preventDefault();tabs[next].focus({preventScroll:true});select(root,tabs[next].dataset.mmTab,{scroll:true});
 });
 root.dataset.mmReady='true';
}
const scan=()=>document.querySelectorAll('[data-methodology-miniatures]').forEach(initializeMethodologyMiniatures);
scan();const observer=new MutationObserver(scan);observer.observe(document.documentElement,{childList:true,subtree:true});
addEventListener('pagehide',()=>observer.disconnect(),{once:true});

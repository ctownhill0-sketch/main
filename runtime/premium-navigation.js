/** Native accessible disclosure extension of the scoped source shell.
 * No foreign Framer engine, storage, portal or idle animation loop. */
function bindPremiumNavigation(root){
 if(root.dataset.pnReady)return;root.dataset.pnReady='true';
 const groups=[...root.querySelectorAll('[data-pn-group]')],buttons=groups.map(g=>g.querySelector('[data-pn-trigger]'));
 const mobile=root.querySelector('[data-pn-mobile-toggle]'),nav=root.querySelector('#pn-primary');
 const desktop=matchMedia('(min-width:980px)'),hover=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=null,openedByHover=false,closeTimer,previousOverflow='',previousRootOverflow='',mobileOpen=false;const animations=new Set();
 const clearClose=()=>{clearTimeout(closeTimer);closeTimer=undefined};
 const cancelAnimations=()=>{for(const a of animations)a.cancel();animations.clear()};
 const panelFor=id=>root.querySelector(`[data-pn-panel="${id}"]`);
 function animate(panel){if(reduced.matches||document.hidden)return;const a=panel.animate([{opacity:.6,transform:desktop.matches?'translateY(-8px)':'translateY(-4px)',clipPath:'inset(0 0 12% 0 round 12px)'},{opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0 0 round 12px)'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a))}
 function closePanel(returnFocus=false){clearClose();cancelAnimations();const old=current;current=null;openedByHover=false;root.removeAttribute('data-pn-open');buttons.forEach(b=>b.setAttribute('aria-expanded','false'));groups.forEach(g=>g.querySelector('[data-pn-panel]').hidden=true);if(returnFocus&&old)buttons.find(b=>b.dataset.pnTrigger===old)?.focus()}
 function openPanel(id,focusEdge,fromHover=false){clearClose();const same=current===id;if(!same){closePanel();current=id;root.dataset.pnOpen=id;const button=buttons.find(b=>b.dataset.pnTrigger===id),panel=panelFor(id);button.setAttribute('aria-expanded','true');panel.hidden=false;animate(panel)}openedByHover=fromHover;if(focusEdge){const links=[...panelFor(id).querySelectorAll('a[href]')];(focusEdge==='last'?links.at(-1):links[0])?.focus()}}
 function setMobile(open,returnFocus=false){closePanel();mobileOpen=open;root.dataset.pnMobileOpen=String(open);mobile.setAttribute('aria-expanded',String(open));mobile.setAttribute('aria-label',open?'Close menu':'Open menu');if(open){previousOverflow=document.body.style.overflow;previousRootOverflow=document.documentElement.style.overflow;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden'}else{document.body.style.overflow=previousOverflow;document.documentElement.style.overflow=previousRootOverflow;if(returnFocus)mobile.focus()}}
 const listeners=[];function on(target,type,fn,options){target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options))}
 buttons.forEach((button,index)=>{
  const id=button.dataset.pnTrigger,group=groups[index];
  on(button,'click',()=>{current===id&&!openedByHover?closePanel():openPanel(id)});
  on(button,'keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();openPanel(id,event.key==='ArrowDown'?'first':'last')}else if(desktop.matches&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;closePanel();buttons[next].focus()}});
  on(group,'pointerenter',event=>{if(desktop.matches&&hover.matches&&event.pointerType!=='touch')openPanel(id,undefined,true)});
  on(group,'pointerleave',event=>{if(!desktop.matches||!hover.matches||event.pointerType==='touch')return;clearClose();closeTimer=setTimeout(()=>{if(openedByHover||!group.contains(document.activeElement))closePanel()},180)});
  const panel=group.querySelector('[data-pn-panel]');
  on(panel,'pointerenter',clearClose);
  on(panel,'keydown',event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;const links=[...panel.querySelectorAll('a[href]')],at=links.indexOf(document.activeElement);if(at<0)return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?links.length-1:(at+(event.key==='ArrowDown'?1:-1)+links.length)%links.length;links[next].focus()});
 });
 on(mobile,'click',()=>setMobile(!mobileOpen));
 on(root,'keydown',event=>{if(event.key==='Escape'){if(current){event.preventDefault();closePanel(true)}else if(mobileOpen){event.preventDefault();setMobile(false,true)}}if(event.key==='Tab'&&mobileOpen&&!desktop.matches){const visible=[mobile,...nav.querySelectorAll('button,a[href]')].filter(n=>n.getClientRects().length&&!n.closest('[hidden]'));const first=visible[0],last=visible.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
 on(root,'focusout',()=>requestAnimationFrame(()=>{if(!root.contains(document.activeElement)){closePanel();if(mobileOpen)setMobile(false)}}));
 on(root,'click',event=>{if(event.target.closest('a[href]')){closePanel();if(mobileOpen)setMobile(false)}});
 on(document,'pointerdown',event=>{if(!root.contains(event.target)){closePanel();if(mobileOpen)setMobile(false)}});
 on(desktop,'change',()=>{if(mobileOpen)setMobile(false);else closePanel()});
 on(reduced,'change',event=>{if(event.matches)cancelAnimations()});
 on(document,'visibilitychange',()=>{if(document.hidden)cancelAnimations()});
 let ticking=false;const updateScroll=()=>{root.dataset.pnScrolled=String(scrollY>12);ticking=false};
 on(window,'scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
 on(window,'pagehide',()=>{clearClose();cancelAnimations();if(mobileOpen)setMobile(false);listeners.forEach(remove=>remove())},{once:true});
}
function initPremiumNavigation(){document.querySelectorAll('[data-premium-nav]').forEach(bindPremiumNavigation)}
initPremiumNavigation();const mountingObserver=new MutationObserver(initPremiumNavigation);mountingObserver.observe(document.body,{childList:true,subtree:true});addEventListener('pagehide',()=>mountingObserver.disconnect(),{once:true});

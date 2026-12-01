/** Native adapters around the documented Lateral anchor rail and Vectura
 * split-photo/filter structures. No donor site runtime, AI or network request. */
export function createVecturaReview(){return{inspected:false,acknowledged:false,outcome:null}}
export function transitionVecturaReview(state,action){
 if(action==='reset')return createVecturaReview();
 if(action==='inspect')return{...state,inspected:true};
 if(action==='acknowledge')return state.inspected?{...state,acknowledged:true,outcome:null}:state;
 if(action==='unacknowledge')return{...state,acknowledged:false,outcome:null};
 if(['record','escalate'].includes(action))return state.inspected&&state.acknowledged?{...state,outcome:action}:state;
 return state;
}
export function articleMatchesCategory(categories,selected){return selected==='all'||categories.split(/\s+/).includes(selected)}
if(typeof document!=='undefined'){
 const disposers=new Map();let seen=new WeakSet();
 function animate(el){if(matchMedia('(prefers-reduced-motion: reduce)').matches||typeof el.animate!=='function')return;el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.15,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'cubic-bezier(.12,.23,.17,.99)'})}
 function initStory(root){const links=[...root.querySelectorAll('[data-lv-story-link]')],panels=[...root.querySelectorAll('[data-lv-stage]')],compact=root.dataset.lvMode==='compact';let observer;
  const select=(key,animateChange=false)=>{if(!panels.some(p=>p.dataset.lvStage===key))return;links.forEach(a=>a.dataset.lvStoryLink===key?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));if(compact)panels.forEach(p=>{p.hidden=p.dataset.lvStage!==key;if(!p.hidden&&animateChange)animate(p)});root.dataset.lvActive=key};
  function click(event){const a=event.target.closest('[data-lv-story-link]');if(!a)return;select(a.dataset.lvStoryLink,true);if(compact)event.preventDefault()}
  function key(event){const a=event.target.closest('[data-lv-story-link]');if(!a||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();let i=links.indexOf(a),next=event.key==='Home'?0:event.key==='End'?links.length-1:(i+(event.key==='ArrowDown'?1:-1)+links.length)%links.length;links[next].focus();links[next].click()}
  root.addEventListener('click',click);root.addEventListener('keydown',key);select('relationships');root.dataset.lvReady='true';
  if(!compact){observer=new IntersectionObserver(entries=>{const visible=entries.filter(x=>x.isIntersecting).sort((a,b)=>Math.abs(a.boundingClientRect.top-160)-Math.abs(b.boundingClientRect.top-160));if(visible[0])select(visible[0].target.dataset.lvStage)},{rootMargin:'-112px 0px -45% 0px',threshold:0});panels.forEach(p=>observer.observe(p))}
  return()=>{observer?.disconnect();root.removeEventListener('click',click);root.removeEventListener('keydown',key);panels.forEach(p=>p.getAnimations().forEach(a=>a.cancel()))};
 }
 function initReview(root){let state=createVecturaReview();const basis=root.querySelector('[data-vectura-basis]'),ack=root.querySelector('[data-vectura-ack]'),status=root.querySelector('[data-vectura-status]'),outcome=root.querySelector('[data-vectura-outcome]'),actions=[...root.querySelectorAll('[data-vectura-action]')];
  basis.open=false;
  const render=()=>{root.dataset.vecturaOutcome=state.outcome||'pending';ack.disabled=!state.inspected;ack.checked=state.acknowledged;actions.forEach(b=>{b.disabled=b.dataset.vecturaAction!=='reset'&&!(state.inspected&&state.acknowledged)});status.textContent=state.outcome==='record'?'Review recorded locally':state.outcome==='escalate'?'Question kept open':state.inspected?'Context inspected':'Awaiting inspection';outcome.textContent=state.outcome==='record'?'Your local review is recorded for this page only. Missing evidence remains unresolved.':state.outcome==='escalate'?'The question remains open. No approval, notification or external escalation was sent.':'Nothing is approved or transmitted.'};
  const toggle=()=>{if(basis.open){state=transitionVecturaReview(state,'inspect');render()}},change=()=>{state=transitionVecturaReview(state,ack.checked?'acknowledge':'unacknowledge');render()},click=event=>{const b=event.target.closest('[data-vectura-action]');if(!b)return;state=transitionVecturaReview(state,b.dataset.vecturaAction);if(b.dataset.vecturaAction==='reset')basis.open=false;render()};basis.addEventListener('toggle',toggle);ack.addEventListener('change',change);root.addEventListener('click',click);render();root.dataset.vecturaReady='true';return()=>{basis.removeEventListener('toggle',toggle);ack.removeEventListener('change',change);root.removeEventListener('click',click)};
 }
 function initFilters(root){const scope=root.closest('main')||document,articles=[...scope.querySelectorAll('[data-vectura-article-category]')],buttons=[...root.querySelectorAll('[data-vectura-filter]')],status=root.querySelector('[data-vectura-filter-status]');
  function select(key){if(!buttons.some(b=>b.dataset.vecturaFilter===key))return;let count=0;for(const article of articles){article.hidden=!articleMatchesCategory(article.dataset.vecturaArticleCategory,key);if(!article.hidden)count++}buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vecturaFilter===key)));status.textContent=count+' educational article'+(count===1?'':'s')+'.';root.dataset.vecturaCategory=key}
  const click=event=>{const b=event.target.closest('[data-vectura-filter]');if(b)select(b.dataset.vecturaFilter)};root.addEventListener('click',click);select('all');root.dataset.vecturaReady='true';return()=>{root.removeEventListener('click',click);articles.forEach(a=>a.hidden=false)};
 }
 function scan(){for(const [selector,init]of[['[data-lv-exposure]',initStory],['[data-vectura-review]',initReview],['[data-vectura-filters]',initFilters]])document.querySelectorAll(selector).forEach(root=>{if(seen.has(root))return;seen.add(root);disposers.set(root,init(root))});for(const [root,dispose]of disposers)if(!root.isConnected){dispose();disposers.delete(root)}}
 const observer=new MutationObserver(scan);scan();observer.observe(document.documentElement,{childList:true,subtree:true});addEventListener('pagehide',()=>{observer.disconnect();for(const dispose of disposers.values())dispose();disposers.clear()});addEventListener('pageshow',event=>{if(!event.persisted)return;seen=new WeakSet();scan();observer.observe(document.documentElement,{childList:true,subtree:true})});
}

// 19 Nov 2026: Atlas basis export. Blob download (as Contact does); revealed only once bound.
(()=>{const bind=()=>{for(const btn of document.querySelectorAll('[data-basis-export]')){if(btn.dataset.basisBound)continue;btn.dataset.basisBound='true';btn.hidden=false;btn.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([decodeURIComponent(btn.dataset.basisCsv)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=btn.dataset.basisExport;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});}};if(typeof document!=='undefined'){bind();new MutationObserver(bind).observe(document.documentElement,{childList:true,subtree:true});addEventListener('pageshow',bind);}})();

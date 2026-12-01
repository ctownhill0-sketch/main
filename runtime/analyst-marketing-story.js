/** The source badge spring becomes a native, finite preview reveal.
 * No requests, timers, storage or analyst execution occur in this component. */
const mountedStories=new Map();
export function bindAnalystMarketingStory(root){
 if(mountedStories.has(root))return mountedStories.get(root);
 const tabs=()=>[...root.querySelectorAll('[data-ams-role]')],panels=()=>[...root.querySelectorAll('[data-ams-panel]')];
 if(!tabs().length||!panels().length)return()=>{};
 root.dataset.amsReady='true';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let animations=[];
 const cancel=()=>{animations.forEach(a=>a.cancel());animations=[]};
 function choose(id,focus=false){const next=tabs().find(t=>t.dataset.amsRole===id);if(!next)return;const changed=root.dataset.amsCurrent!==id;cancel();root.dataset.amsCurrent=id;tabs().forEach(t=>{const active=t===next;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1});panels().forEach(p=>{p.hidden=p.dataset.amsPanel!==id});if(focus)next.focus({preventScroll:true});const rail=root.querySelector('.ams-badges');if(rail&&rail.scrollWidth>rail.clientWidth){const edge=next.getBoundingClientRect(),bounds=rail.getBoundingClientRect();let left=rail.scrollLeft;if(edge.left<bounds.left+4)left-=bounds.left-edge.left+4;else if(edge.right>bounds.right-4)left+=edge.right-bounds.right+4;if(left!==rail.scrollLeft)rail.scrollTo({left,behavior:reduced.matches?'instant':'smooth'})}if(changed&&!reduced.matches&&!document.hidden){const panel=panels().find(p=>!p.hidden);animations=[...panel.children].map((n,i)=>n.animate([{opacity:.55,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,delay:i*55,easing:'cubic-bezier(.2,.8,.2,1)'}))}}
 function click(event){const tab=event.target.closest('[data-ams-role]');if(tab&&root.contains(tab))choose(tab.dataset.amsRole)}
 function key(event){const tab=event.target.closest('[data-ams-role]');if(!tab)return;const all=tabs(),at=all.indexOf(tab);if(at<0)return;let i=at;if(['ArrowRight','ArrowDown'].includes(event.key))i=(at+1)%all.length;else if(['ArrowLeft','ArrowUp'].includes(event.key))i=(at-1+all.length)%all.length;else if(event.key==='Home')i=0;else if(event.key==='End')i=all.length-1;else return;event.preventDefault();choose(all[i].dataset.amsRole,true)}
 const visibility=()=>{if(document.hidden)cancel()};const preference=()=>cancel();root.addEventListener('click',click);root.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',preference);
 const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)cancel()});observer.observe(root);
 const cleanup=()=>{cancel();observer.disconnect();root.removeEventListener('click',click);root.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',preference);delete root.dataset.amsReady;mountedStories.delete(root)};mountedStories.set(root,cleanup);return cleanup;
}
if(typeof document!=='undefined'){
 const selector='[data-analyst-marketing-story]';
 const mount=scope=>{if(scope.matches?.(selector))bindAnalystMarketingStory(scope);for(const root of scope.querySelectorAll?.(selector)||[])bindAnalystMarketingStory(root);const parent=scope.closest?.(selector);if(parent&&parent!==scope)bindAnalystMarketingStory(parent)};
 mount(document);
 const mounts=new MutationObserver(records=>{let removed=false;for(const record of records){for(const node of record.addedNodes)if(node.nodeType===1)mount(node);if([...record.removedNodes].some(n=>n.nodeType===1))removed=true}if(removed)for(const[root,cleanup]of mountedStories)if(!root.isConnected)cleanup()});mounts.observe(document.body,{childList:true,subtree:true});
 addEventListener('pagehide',()=>{mounts.disconnect();for(const cleanup of mountedStories.values())cleanup();mountedStories.clear()},{once:true});
}

// 19 Nov 2026 analyst workspace (lib/analyst-workspace.mjs). Local, deterministic state only:
// task switching, a hold/keep-open review choice and an on-the-record log of the visitor's own
// actions with real local time. Nothing is sent; no model runs. Idempotent and restorable.
(()=>{if(typeof document==='undefined')return;
 const time=()=>new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
 function bind(ws){if(ws.dataset.wsBound)return;ws.dataset.wsBound='true';
  const tasks=[...ws.querySelectorAll('[data-ws-task]')],panels=[...ws.querySelectorAll('[data-ws-panel]')],status=ws.querySelector('[data-ws-status]'),body=ws.querySelector('[data-ws-log] tbody');
  let current=0;const label=()=>tasks[current]?.textContent.trim()||'';
  const log=(action,waiting)=>{body.querySelector('.aw-empty')?.remove();const tr=document.createElement('tr');for(const v of [time(),action,label(),waiting]){const td=document.createElement('td');td.textContent=v;tr.append(td)}body.prepend(tr)};
  const show=i=>{current=i;tasks.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));panels.forEach((p,k)=>p.hidden=k!==i)};
  ws.addEventListener('click',ev=>{const t=ev.target.closest('[data-ws-task]');if(t&&ws.contains(t)){const i=Number(t.dataset.wsTask);if(i!==current){show(i);log('Opened task','—')}return}
   const a=ev.target.closest('[data-ws-action]');if(!a||!ws.contains(a))return;
   if(a.dataset.wsAction==='hold'){status.textContent='Held for human review on this page. Nothing was sent.';ws.dataset.wsState='held';log('Held for human review','A person')}
   else if(a.dataset.wsAction==='open'){status.textContent='Question kept open on this page. Nothing was sent.';ws.dataset.wsState='open';log('Kept question open','A person')}
   else{show(0);status.textContent='Nothing has been held or recorded.';delete ws.dataset.wsState;body.innerHTML='<tr class="aw-empty"><td colspan="4">No actions recorded yet.</td></tr>'}});
 }
 const scan=()=>document.querySelectorAll('[data-analyst-workspace]').forEach(bind);
 scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});addEventListener('pageshow',scan);
})();

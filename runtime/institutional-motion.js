/** Finite hierarchy reveals for native public pages. Asset's original Hero is untouched. */
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();
const groups=[...document.querySelectorAll('.sw-page-intro,.sw-ecosystem-hero,.sw-wf-hero')];
const enter=root=>{if(root.dataset.institutionalMotionSeen)return;root.dataset.institutionalMotionSeen='true';if(reduced.matches||document.hidden)return;for(const[node,index]of [...root.querySelectorAll('h1,p')].slice(0,3).map((n,i)=>[n,i])){const a=node.animate([{opacity:.65,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,delay:index*65,easing:'cubic-bezier(.16,1,.3,1)'});active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a))}};
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){enter(e.target);observer.unobserve(e.target)}},{threshold:.12});groups.forEach(g=>observer.observe(g));
const cancel=()=>{for(const a of active)a.cancel();active.clear()};const change=()=>{if(reduced.matches)cancel()};reduced.addEventListener('change',change);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});addEventListener('pagehide',()=>{cancel();observer.disconnect();reduced.removeEventListener('change',change)},{once:true});

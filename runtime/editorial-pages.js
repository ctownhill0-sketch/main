/** Bounded photographic reveal; the actual Augment source tween is retained.
 * Native image-mask/zoom extension replaces a foreign Framer engine. */
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();
function stop(){for(const a of active)a.cancel();active.clear()}
const seen=new WeakSet();
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting||seen.has(entry.target))continue;seen.add(entry.target);observer.unobserve(entry.target);if(reduce.matches||document.hidden)continue;const image=entry.target.querySelector('img');if(!image)continue;const a=image.animate([{transform:'translateY(20px) scale(1.06)',clipPath:'inset(0 0 8% 0)'},{transform:'translateY(0) scale(1)',clipPath:'inset(0 0 0 0)'}],{duration:1000,easing:'cubic-bezier(.12,.23,.17,.99)',fill:'none'});active.add(a);a.finished.catch(()=>{}).finally(()=>active.delete(a))}},{threshold:.12});
document.querySelectorAll('[data-editorial-image]').forEach(image=>observer.observe(image));
for(const group of document.querySelectorAll('[data-editorial-principles]'))group.addEventListener('toggle',event=>{if(!event.target.open)return;for(const other of group.querySelectorAll('details'))if(other!==event.target)other.open=false},true);
const change=()=>{if(reduce.matches)stop()};reduce.addEventListener('change',change);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});addEventListener('pagehide',()=>{stop();observer.disconnect();reduce.removeEventListener('change',change)},{once:true});

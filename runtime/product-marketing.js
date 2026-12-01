/** Progressive disclosure preserves the existing applications and deep links. */
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),animations=new Set();
function cancel(){for(const a of animations)a.cancel();animations.clear()}
function reveal(node){if(reduced.matches||document.hidden||!node?.isConnected)return;const a=node.animate([{opacity:.68,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a))}
for(const root of document.querySelectorAll('[data-marketing-story]')){
 const data=root.querySelector('[data-marketing-data]');if(!data)continue;const items=JSON.parse(data.textContent);
 const buttons=[...root.querySelectorAll('[data-marketing-select]')];
 const select=button=>{const index=Number(button.dataset.marketingSelect),item=items[index];if(!item)return;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));root.querySelector('[data-marketing-title]').textContent=item.title;root.querySelector('[data-marketing-copy]').textContent=item.body;root.dataset.marketingCurrent=String(index);reveal(root.querySelector('.mp-layer-explanation')||root.querySelector('[data-marketing-copy]').parentElement)};
 root.addEventListener('click',ev=>{const b=ev.target.closest('button[data-marketing-select]');if(b&&root.contains(b))select(b)});
 root.addEventListener('keydown',ev=>{const i=buttons.indexOf(ev.target);if(i<0||!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(ev.key))return;ev.preventDefault();const next=ev.key==='Home'?0:ev.key==='End'?buttons.length-1:(i+(['ArrowRight','ArrowDown'].includes(ev.key)?1:-1)+buttons.length)%buttons.length;buttons[next].focus();select(buttons[next])});
 root.dataset.marketingReady='true';root.dataset.marketingCurrent='0';
}
function openTarget(hash,scroll=false){if(!hash||hash==='#')return;let target;try{target=document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return}if(!target)return;let changed=false;for(let n=target;n;n=n.parentElement)if(n.matches?.('details[data-product-deep]')&&!n.open){n.open=true;changed=true}if(changed){requestAnimationFrame(()=>{dispatchEvent(new Event('resize'));if(scroll)target.scrollIntoView({block:'start',behavior:'instant'})})}}
document.addEventListener('click',ev=>{const a=ev.target.closest('a[href]');if(!a)return;const u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&u.hash)openTarget(u.hash,true)});
const hashChange=()=>openTarget(location.hash,true);addEventListener('hashchange',hashChange);openTarget(location.hash,true);
for(const details of document.querySelectorAll('[data-product-deep]'))details.addEventListener('toggle',()=>{details.dataset.deepState=details.open?'open':'closed';if(details.open)requestAnimationFrame(()=>dispatchEvent(new Event('resize')))});
const change=()=>{if(reduced.matches)cancel()};reduced.addEventListener('change',change);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});addEventListener('pagehide',()=>{cancel();removeEventListener('hashchange',hashChange);reduced.removeEventListener('change',change)},{once:true});

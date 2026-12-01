/** Finite source-derived photographic reveal and one-at-a-time feature selection. */
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();
// Blink's composited clip-path lookup can trap after a photographic reveal. Keep only
// this controller's clip animations on the normal paint path; retain every keyframe,
// timing and scale, then restore the author's hint after the last clip settles.
// Evidence and bounded browser tests: docs/ATLAS_MOBILE_CRASH_INVESTIGATION.md.
const clips=new WeakMap();
const play=(node,frames,options={})=>{
 if(!node||reduced.matches||document.hidden)return;
 const hasClip=frames.some(frame=>'clipPath'in frame||'clip-path'in frame);
 let clip;
 if(hasClip){
  clip=clips.get(node);
  if(!clip){clip={previous:node.style.willChange,count:0};clips.set(node,clip);node.style.willChange='contents'}
  clip.count++;
 }
 const restore=()=>{if(clip&&--clip.count===0){if(node.style.willChange==='contents')node.style.willChange=clip.previous;clips.delete(node)}};
 let a;
 try{a=node.animate(frames,{duration:800,easing:'cubic-bezier(.22,1,.36,1)',...options})}catch(error){restore();throw error}
 active.add(a);
 const settle=()=>{active.delete(a);restore()};a.finished.then(settle,settle);
 return a;
};
const cancel=()=>{for(const a of active)a.cancel();active.clear()};
for(const root of document.querySelectorAll('[data-product-story]')){
 const choices=JSON.parse(root.querySelector('[data-pj-data]').textContent),buttons=[...root.querySelectorAll('[data-pj-select]')];let generation=0;
 function choose(button){const i=Number(button.dataset.pjSelect),item=choices[i];if(!item)return;const token=++generation;cancel();buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));root.dataset.pjCurrent=String(i);root.querySelector('[data-pj-title]').textContent=item[1];root.querySelector('[data-pj-copy]').textContent=item[2];const image=root.querySelector('[data-pj-image]');const preload=new Image();preload.onload=()=>{if(token!==generation||!root.isConnected)return;/* 20 Nov 2026: keep srcset in step with src (item[4] is the server-provided srcset). */if(item[4])image.srcset=item[4];else image.removeAttribute('srcset');image.src=item[3];play(image,[{clipPath:'inset(0 0 12% 0)',transform:'scale(1.045)'},{clipPath:'inset(0 0 0 0)',transform:'scale(1)'}],{duration:700})};preload.src=item[3];play(root.querySelector('.pj-feature-explanation'),[{opacity:.6,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350})}
 root.addEventListener('click',ev=>{const b=ev.target.closest('[data-pj-select]');if(b&&root.contains(b))choose(b)});
 root.addEventListener('keydown',ev=>{const i=buttons.indexOf(ev.target);if(i<0||!['ArrowRight','ArrowLeft','Home','End'].includes(ev.key))return;ev.preventDefault();const next=ev.key==='Home'?0:ev.key==='End'?buttons.length-1:(i+(ev.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].focus();choose(buttons[next])});root.dataset.pjReady='true';
}
const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const img=entry.target.querySelector('img');play(img,[{transform:'scale(1.09)',clipPath:'inset(0 0 8% 0)'},{transform:'scale(1.025)',clipPath:'inset(0 0 0 0)'}],{duration:1000});entry.target.dataset.pjRevealed='true';revealObserver.unobserve(entry.target)}},{threshold:.15});document.querySelectorAll('[data-pj-reveal]').forEach(n=>revealObserver.observe(n));
const change=()=>{if(reduced.matches)cancel()};reduced.addEventListener('change',change);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});addEventListener('pagehide',()=>{cancel();revealObserver.disconnect();reduced.removeEventListener('change',change)},{once:true});

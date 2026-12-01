/** Native, late-mount-safe controller for the transferred Strand Pulse options. */
const bindings=new Map();
function bind(root){
 const buttons=[...root.querySelectorAll('[data-strand-risk-select]')],panels=[...root.querySelectorAll('[data-strand-risk-panel]')],detail=root.querySelector('[data-strand-risk-detail]');
 if(buttons.length!==3||panels.length!==3||!detail)return null;
 const media=matchMedia('(prefers-reduced-motion: reduce)'),layout=matchMedia('(max-width:809px)'),animations=new Set(),stage=root.querySelector('.strand-risk__stage'),composition=root.querySelector('.strand-risk__composition');
 function positionStage(index){if(!stage||!composition)return;if(layout.matches)buttons[index].closest('.strand-risk__option').append(stage);else composition.prepend(stage);}
 const rearrange=()=>{cancel();positionStage(Number(root.dataset.strandRiskCurrent)||0);};
 const cancel=()=>{for(const animation of animations)animation.cancel();animations.clear();};
 function select(index){
  if(!Number.isInteger(index)||!buttons[index])return;cancel();
  const previous=detail.getBoundingClientRect().height;
  buttons.forEach((button,i)=>{button.setAttribute('aria-expanded',String(i===index));button.querySelector('.strand-risk__summary').hidden=i!==index;});
  panels.forEach((panel,i)=>panel.hidden=i!==index);root.dataset.strandRiskCurrent=String(index);positionStage(index);
  if(!media.matches){const next=detail.getBoundingClientRect().height;for(const [element,frames] of [[detail,[{height:previous+'px'},{height:next+'px'}]],[panels[index],[{opacity:.4},{opacity:1}]]]){const animation=element.animate(frames,{duration:200,easing:'cubic-bezier(.12,.23,.5,1)'});animations.add(animation);animation.finished.then(()=>animations.delete(animation)).catch(()=>{});}}
 }
 const click=event=>{const button=event.target.closest('[data-strand-risk-select]');if(button&&root.contains(button))select(Number(button.dataset.strandRiskSelect));};
 const key=event=>{const button=event.target.closest('[data-strand-risk-select]');if(!button)return;const index=buttons.indexOf(button),next=event.key==='ArrowDown'?(index+1)%3:event.key==='ArrowUp'?(index+2)%3:event.key==='Home'?0:event.key==='End'?2:null;if(next!==null){event.preventDefault();buttons[next].focus();select(next);}};
 root.addEventListener('click',click);root.addEventListener('keydown',key);media.addEventListener('change',cancel);layout.addEventListener('change',rearrange);positionStage(Number(root.dataset.strandRiskCurrent)||0);root.dataset.strandRiskReady='true';
 return()=>{cancel();root.removeEventListener('click',click);root.removeEventListener('keydown',key);media.removeEventListener('change',cancel);layout.removeEventListener('change',rearrange);delete root.dataset.strandRiskReady;};
}
function mount(){for(const [root,cleanup]of bindings)if(!root.isConnected){cleanup();bindings.delete(root);}for(const root of document.querySelectorAll('[data-strand-risk]'))if(!bindings.has(root)){const cleanup=bind(root);if(cleanup)bindings.set(root,cleanup);}}
if(typeof document!=='undefined'){const observer=new MutationObserver(mount);observer.observe(document.documentElement,{childList:true,subtree:true});mount();window.addEventListener('pagehide',()=>{observer.disconnect();for(const cleanup of bindings.values())cleanup();bindings.clear();},{once:true});}

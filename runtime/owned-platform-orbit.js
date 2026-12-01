/** Native controller for the Payflux source orbit geometry, with no idle loop. */
const bound = new WeakSet();
export function bindOwnedPlatformOrbit(root) {
  if(bound.has(root))return;
  const buttons=[...root.querySelectorAll('[data-opo-id]')],line=root.querySelector('[data-opo-line]');
  const q=selector=>root.querySelector(selector);
  if(!buttons.length||!line)return;
  bound.add(root);
  let selected=buttons.find(button=>button.getAttribute('aria-pressed')==='true')||buttons[0];
  let lineAnimation=null;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change',()=>{lineAnimation?.cancel();lineAnimation=null});
  function highlight(button,animate=true) {
    lineAnimation?.cancel();
    line.setAttribute('x2',button.dataset.opoLineX);
    line.setAttribute('y2',button.dataset.opoLineY);
    root.dataset.opoHighlighted=button.dataset.opoId;
    if(animate&&!reduced.matches&&!document.hidden)lineAnimation=line.animate([{opacity:.45,strokeDashoffset:10},{opacity:1,strokeDashoffset:0}],{duration:180,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  function select(button) {
    let record;
    try{record=JSON.parse(button.dataset.opoRecord)}catch{return}
    if(!record||typeof record.name!=='string'||!/^\/(?:atlas|methodology|products\/[a-z-]+)$/.test(record.href))return;
    selected=button;
    for(const candidate of buttons)candidate.setAttribute('aria-pressed',String(candidate===button));
    q('[data-opo-name]').textContent=record.name;
    q('[data-opo-status]').textContent=record.status;
    q('[data-opo-summary]').textContent=record.summary;
    q('[data-opo-detail]').textContent=record.detail;
    const link=q('[data-opo-link]');
    link.href=record.href;
    link.firstChild.textContent=(record.ring==='inner'?'Explore the principle':'Explore '+record.name)+' ';
    q('[data-opo-announcement]').textContent=record.name+'. '+record.status+'. '+record.summary;
    root.dataset.opoSelected=record.id;
    highlight(button);
  }
  for(const button of buttons){
    button.addEventListener('click',()=>select(button));
    // Original source x/S highlight on hover or focus is retained. Selection
    // and the inspector stay committed until an actual activation occurs.
    button.addEventListener('pointerenter',()=>highlight(button));
    button.addEventListener('pointerleave',()=>highlight(selected));
    button.addEventListener('focus',()=>highlight(button));
    button.addEventListener('blur',()=>highlight(selected));
  }
  root.dataset.opoSelected=selected.dataset.opoId;
  highlight(selected,false);
  root.dataset.opoReady='true';
}
if(typeof document!=='undefined'){
  const bindAll=()=>document.querySelectorAll('[data-owned-platform-orbit]').forEach(bindOwnedPlatformOrbit);
  bindAll();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindAll,{once:true});
}

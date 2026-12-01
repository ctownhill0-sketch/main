// Measures empty vertical space between consecutive homepage blocks: the distance from the last
// painted content (text, image, control) of one top-level section to the first of the next.
// Usage: node scripts/measure-section-gaps.mjs [--base URL] [--route /] [--width 1440]
import {chromium} from 'playwright';
const arg=(n,f)=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:f};
const base=arg('--base','http://127.0.0.1:3000'),route=arg('--route','/'),width=+arg('--width',1440);
const b=await chromium.launch();const p=await b.newPage({viewport:{width,height:900}});
await p.goto(base+route,{waitUntil:'load'});await p.waitForTimeout(800);
let h=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=600){await p.evaluate(v=>scrollTo(0,v),y);await p.waitForTimeout(80)}
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);
const rows=await p.evaluate(()=>{
 const painted=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&+s.opacity>0.05};
 const leaf='h1,h2,h3,p,img,canvas,button,a,li,figure img,dt,dd,span';
 const blocks=[...document.querySelectorAll('#main section, main section, footer')].filter(s=>!s.parentElement.closest('section')&&painted(s));
 return blocks.map(s=>{const items=[...s.querySelectorAll(leaf)].filter(painted).map(n=>n.getBoundingClientRect());if(!items.length)return null;
  const top=Math.min(...items.map(r=>r.top))+scrollY,bottom=Math.max(...items.map(r=>r.bottom))+scrollY;
  return {label:(s.querySelector('h1,h2')?.textContent||s.className||s.tagName).trim().replace(/\s+/g,' ').slice(0,46),top:Math.round(top),bottom:Math.round(bottom)}}).filter(Boolean).sort((a,b)=>a.top-b.top);
});
let prev=null;for(const r of rows){console.log(String(r.top).padStart(6),String(r.bottom).padStart(6),prev?('gap '+(r.top-prev.bottom)).padStart(9):''.padStart(9),r.label);prev=r}
await b.close();

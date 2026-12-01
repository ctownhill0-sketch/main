// Header stacking check (19 Nov 2026): page content must never paint above the fixed header.
// Usage: node scripts/verify-header-stacking.mjs [/route,/route] (BASE env for origin). Exits 1 on any overlap.
// Scan pages: at each scroll step, sample points inside the header band and report non-header topmost elements.
import {chromium} from 'playwright';
const base=process.env.BASE||'http://127.0.0.1:3000';const routes=(process.argv[2]||'/,/atlas,/products,/products/nexus,/products/relay,/products/ai-workforce,/company,/contact,/insights,/solutions').split(',');const b=await chromium.launch();let total=0;
for(const w of [1440,390]){const h=w<600?844:900;const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();
for(const r of routes){await p.goto(base+r);await p.waitForTimeout(400);const H=await p.evaluate(()=>document.documentElement.scrollHeight);const hits=new Map();
 for(let y=0;y<H;y+=200){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120);
  const res=await p.evaluate(()=>{const hd=document.querySelector('header.sw-header');if(!hd)return [];const box=hd.getBoundingClientRect();if(box.bottom<10)return [];const out=[];
   for(const x of [0.05,0.2,0.35,0.5,0.65,0.8,0.95]){const el=document.elementFromPoint(innerWidth*x,Math.max(2,box.top+box.height/2));if(el&&!hd.contains(el)&&!el.closest('[data-pn-menu],.pn-panel')){let s=el;const path=[];while(s&&path.length<4){path.push(s.tagName.toLowerCase()+(s.className&&typeof s.className==='string'?'.'+s.className.split(' ')[0]:''));s=s.parentElement;}out.push(path.join(' < '));}}return out;});
  for(const k of res)hits.set(k,(hits.get(k)||0)+1);}
 total+=hits.size;console.log(w,r,hits.size?JSON.stringify([...hits].slice(0,8)):'clean');}}
await b.close();console.log('offending element kinds',total);process.exitCode=total?1:0;

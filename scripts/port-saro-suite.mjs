/** Transfer the actual Saro Suite DOM, source CSS and SVG symbols. No runtime iframe. */
import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const inventory=JSON.parse(await readFile('docs/asset-integrity/SOURCE_BLOCK_INVENTORY.json','utf8'));
const source=inventory.blocks.find(b=>b.id==='saro-home-suite');
const original=await readFile(source.sourceFile);
const hash=value=>createHash('sha256').update(value).digest('hex');
if(hash(original)!==source.sourceSha256)throw Error('Supplied Saro source changed');
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:3000/__design-source/saro-home-suite/');
await page.locator('body[data-block-mounted="true"]').waitFor();
const locator=page.locator(source.selector);await locator.scrollIntoViewIfNeeded();
for(let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=400){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(120)}
await page.waitForTimeout(1000);
const port=await locator.evaluate(el=>{
 const scope='.sw-public-suite',clone=el.cloneNode(true);
 const uniqueClasses=new Set([el,...el.querySelectorAll('*')].flatMap(n=>[...n.classList]).filter(c=>c!=='framer-text'&&!c.startsWith('framer-styles-preset-')));
 const presetClasses=new Set([...el.querySelectorAll('[data-styles-preset]')].flatMap(n=>[...n.classList].filter(c=>c.startsWith('framer-styles-preset-'))));
 const included=new Set([...uniqueClasses,...presetClasses]);
 function rules(list){return [...list].flatMap(rule=>{
  if(rule.selectorText){const selected=rule.selectorText.split(',').filter(selector=>[...included].some(c=>selector.includes('.'+c))).filter(selector=>!selector.includes(':root')&&!selector.includes('body'));return selected.length?[`${selected.map(s=>scope+' '+s.trim()).join(',')}{${rule.style.cssText}}`]:[]}
  if(rule.cssRules&&rule.conditionText){const children=rules(rule.cssRules);return children.length?[`@media ${rule.conditionText}{${children.join('\n')}}`]:[]}
  return [];
 })}
 const css=[...document.styleSheets].filter(sheet=>!sheet.href?.includes('/runtime/')).flatMap(sheet=>{try{return rules(sheet.cssRules)}catch{return []}}).join('\n');
 const tokenNames=[...new Set((css+clone.outerHTML).match(/--token-[a-z0-9-]+/g)||[])];
 const tokens=tokenNames.flatMap(name=>{const value=getComputedStyle(el).getPropertyValue(name).trim();return value?[[name,value]]:[]});
 const symbols=[...new Set([...el.querySelectorAll('use')].map(n=>n.getAttribute('href')).filter(Boolean))].map(href=>document.getElementById(href.slice(1))?.outerHTML).filter(Boolean).join('');
 const parentClasses=el.parentElement.className;
 clone.querySelector('[data-framer-name="Tag"]')?.remove();
 const title=clone.querySelector('h2');title.textContent='Atlas first. A wider institutional vision.';title.id='suite-title';
 const intro=clone.querySelector('[data-framer-name="Header Row"] [data-framer-name="Text"] p');
 if(!intro)throw Error('Original Suite introduction missing');
 intro.textContent='A focused beginning in financial intelligence. A long-term direction spanning relationships, evidence and institutional workflows.';
 const mapping={
  'Payments':'Atlas','Accept 128 payment methods and settle the same day.':'Financial relationships, exposure and evidence. In development.',
  'Annual plan':'Investigation scope','$4,200.00':'Illustrative only','Pay with wallet':'Inspect relationships','Pay with card':'Review the basis',
  'All major cards':'Entity context','Mobile wallets':'Obligations','Wire transfer':'Source material','Instant pay':'Counting rules','Tap to pay':'Evidence','ACH Debit':'Assumptions','SEPA Debit':'Review','QR pay':'Provenance',
  'Cards':'Meridian','Virtual and metal cards with limits built in.':'Future digital-asset intelligence. In development.',
  'saro':'STONEWARD','•••• 4410':'PROVENANCE','•••• 2290':'RELATIONSHIPS','•••• 8812':'CONTEXT','Monthly limit':'Product status','$4,960 of $8,000':'In development',
  'Accounts':'Aegis','Local details in 40 currencies.':'Risk questions with visible source and review boundaries.',
  'USD':'Scope','EUR':'Review','GBP':'Basis','$1.24M':'Defined','€382K':'Human','£96.8K':'Visible',
  'Payouts':'Relay','Pay anyone in 190 countries in seconds.':'A future direction for permissioned financial workflows.',
  'You send exactly':'Current state','10,000.00':'Open','Recipient gets':'Next step','9,184.20':'Review','Tap the currency to switch':'Future concept · No execution',
  'Treasury':'Strata','Earn up to 4.2% on idle cash.':'A future view of capital, collateral and obligations.','$4.81M':'Capital','4.2%':'Concept',
  'Saro AI':'AI Workforce','Ask your money anything and get answers with sources.':'Future specialized analysts, permissioned and reviewable.',
  'Which vendors grew fastest this quarter?':'What supports this conclusion?','Three vendors grew more than 50%.':'Keep evidence and interpretation separate.','+142%':'Source','+88%':'Scope','+61%':'Review'
 };
 const walker=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode,key=n.nodeValue.trim();if(Object.hasOwn(mapping,key))n.nodeValue=n.nodeValue.replace(key,mapping[key])}
 const links=[...clone.querySelectorAll('a')],destinations=['/atlas','/products/meridian','/products/aegis','/products/relay','/products/strata','/products/ai-workforce'];
 if(links.length!==6)throw Error('Expected actual six-card Suite');
 links.forEach((link,index)=>{link.setAttribute('href',destinations[index]);link.setAttribute('data-suite-card',String(index));link.removeAttribute('target');link.removeAttribute('rel');const visual=link.querySelector('[data-framer-name="Stage"]');if(visual){visual.setAttribute('aria-hidden','true');visual.setAttribute('inert','')}});
 for(const node of [clone,...clone.querySelectorAll('*')]){
  for(const attr of [...node.attributes])if(/^on/i.test(attr.name))node.removeAttribute(attr.name);
  if(node.closest('[data-framer-name="Stage"]'))node.removeAttribute('tabindex');
  // Source Framer owns these transient entrance values; copied DOM is readable
  // by default. New bounded viewport/hover motion is explicitly authored.
  if(node.style){node.style.removeProperty('will-change');if(node.style.opacity)node.style.opacity='1';if(node.style.filter?.includes('blur'))node.style.removeProperty('filter')}
 }
 const forbidden=clone.textContent.match(/128|190|4\.2%|4,200|4,960|8,000|10,000|9,184|142%|Saro|saro|live ledger|payment methods/);
 if(forbidden)throw Error('Unadapted source claim: '+forbidden[0]);
 let html=`<div class="${parentClasses}">${clone.outerHTML}</div><svg class="sw-suite-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${symbols}</defs></svg>`;
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);for(const id of ids){html=html.replaceAll(`id="${id}"`,`id="suite-${id}"`).replaceAll(`href="#${id}"`,`href="#suite-${id}"`).replaceAll(`url(#${id})`,`url(#suite-${id})`)}
 return {html,css,tokens,sourceClasses:uniqueClasses.size,ruleCount:css.split('\n').length,symbols:[...new Set([...el.querySelectorAll('use')].map(n=>n.getAttribute('href')))].length};
});
await browser.close();await mkdir('docs/complete-site',{recursive:true});
await writeFile('components/saro-suite.html',port.html+'\n');
await writeFile('runtime/saro-suite-source.css',`/* Actual Saro Suite declarations, scoped during source transfer. */\n.sw-public-suite{${port.tokens.map(([key,value])=>key+':'+value).join(';')}}\n${port.css}\n`);
await writeFile('docs/complete-site/SARO_SUITE_SOURCE.json',JSON.stringify({generatedAt:new Date().toISOString(),id:source.id,sourceFile:source.sourceFile,sourceSha256:source.sourceSha256,sourceRange:source.sourceRange,sourceSelector:source.selector,method:'Actual isolated source DOM, selected original CSS rules and actual SVG symbols; all source product claims replaced. No Framer/React runtime on public pages.',sourceClasses:port.sourceClasses,ruleCount:port.ruleCount,symbols:port.symbols,htmlSha256:hash(port.html+'\n'),publicDestinations:['/','/products'],motion:'Native bounded card movement/reveal; source DOM/CSS retain intrinsic responsive geometry. Not claimed a copy of Framer event runtime.'},null,2)+'\n');
console.log(JSON.stringify({sourceClasses:port.sourceClasses,rules:port.ruleCount,symbols:port.symbols,htmlBytes:port.html.length}));

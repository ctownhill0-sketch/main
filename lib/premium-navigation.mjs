/** Actual Slate header, Product Menu and Dropdown Menu Item source hierarchy.
 * Existing Flowpath class aliases and the native pn disclosure contract stay intact.
 * Five STONEWARD groups/content and accessibility are deliberate adaptations.
 * Exact original fragments and boundaries: docs/four-template/SLATE_SOURCE.md. */
import {escape as e,arrow} from './html.mjs';

export const premiumNavigationGroups=Object.freeze([
 {id:'platform',label:'Platform',title:'A stronger foundation.',body:'The shared ideas behind institutional financial intelligence.',overview:['Explore the platform','/platform'],links:[
  ['Platform overview','/platform','The long-term technology direction.'],
  ['Intelligence infrastructure','/platform/intelligence-infrastructure','A foundation for connected information.'],
  ['Data & integrations','/integrations','Information sources and development priorities.'],
  ['Security','/security','Safeguards, boundaries and institutional considerations.'],
  ['Methodology','/methodology','Evidence, reconciliation and human judgment.'],
 ]},
 {id:'products',label:'Products',title:'Atlas',body:'The flagship. Financial intelligence with relationships, exposure and evidence in view.',overview:['Explore Atlas','/atlas'],featured:true,links:[
  ['Meridian','/products/meridian','Digital Asset Intelligence · In development'],
  ['Aegis','/products/aegis','Risk intelligence · In development'],
  ['Strata','/products/strata','Capital intelligence · Future concept'],
  ['Signet','/products/signet','Institutional identity · Future concept'],
  ['Relay','/products/relay','Financial operations · Future concept'],
  ['Nexus','/products/nexus','Shared infrastructure · Planned'],
  ['AI Workforce','/products/ai-workforce','Institutional analysts · Future capability'],
  ['All product directions','/products','Atlas first. A wider institutional vision.'],
 ]},
 {id:'solutions',label:'Solutions',title:'Built around institutional questions.',body:'Explore the context that shapes the work, beginning with private credit.',overview:['All institutional solutions','/solutions'],links:[
  ['Private Credit','/solutions/private-credit','The primary market informing Atlas.'],
  ['Asset Management','/solutions/asset-management','See the context behind an investment.'],
  ['Private Equity','/solutions/private-equity','Understand businesses and capital structures.'],
  ['Investment Banking','/solutions/investment-banking','Follow the relationships around a transaction.'],
  ['Corporate Finance','/solutions/corporate-finance','Bring the capital structure into focus.'],
  ['Institutional Digital Assets','/solutions/digital-assets','Connect digital instruments with financial context.'],
  ['Sports Finance','/solutions/sports-finance','Explore the institutions behind the industry.'],
  ['Insurance','/solutions/insurance','Consider long-term obligations and connected exposure.'],
 ]},
 {id:'resources',label:'Resources',title:'Ideas behind stronger intelligence.',body:'Perspectives, product stories and the foundations behind the work.',overview:['Explore resources','/resources'],links:[
  ['Insights & articles','/insights','Read the thinking behind the product.'],
  ['Product demonstrations','/resources/demonstrations','Clear illustrations of the product direction.'],
  ['Documentation','/documentation','A guide to the current public experience.'],
  ['Methodology','/methodology','How scope and evidence shape a conclusion.'],
 ]},
 {id:'company',label:'Company',title:'Built to endure.',body:'Developing the intelligence and operating infrastructure for global finance.',overview:['About STONEWARD','/company'],links:[
  ['About','/company','A focused beginning with Atlas.'],
  ['Principles','/company/principles','The ideas that hold the work together.'],
  ['Our vision','/company/vision','A long-term institutional ambition.'],
  ['Design partnerships','/company/design-partnerships','A conversation about institutional needs.'],
  ['Contact','/contact','Start with a concrete question.'],
  ['Request a briefing','/contact?topic=Institutional%20briefing','Prepare an institutional discussion.'],
 ]},
]);
export const premiumNavigationLinks=Object.freeze([...new Set(premiumNavigationGroups.flatMap(g=>[g.overview[1],...g.links.map(l=>l[1])]))]);
const chevron='<svg class="pn-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
const current=(path,href)=>path===href.split('?')[0]?' aria-current="page"':'';
function link([title,href,description],path){return `<a class="pn-link framer-ZjpDV framer-1iokfsu" href="${e(href)}"${current(path,href)}><span class="pn-link-content framer-11jschj"><span class="pn-link-title framer-7aps0r"><span class="framer-82y56q">${e(title)}</span>${arrow}</span><span class="pn-link-description framer-104noao">${e(description)}</span></span></a>`}
function panel(g,path){
 const split=Math.ceil(g.links.length/2);
 return `<section class="pn-panel pn-panel-${g.id} framer-ulWwX framer-4jw3tu" id="pn-panel-${g.id}" data-pn-panel="${g.id}" data-pn-source="slate-product-menu" aria-labelledby="pn-trigger-${g.id}"${g.id==='products'?' data-sw-products-menu':''} hidden><div class="pn-panel-layout framer-6qp91a"><div class="pn-feature framer-13hldfs${g.featured?' pn-feature-atlas':''}">${g.featured?'<img class="pn-feature-photo" src="/__story-asset/augment/70b82966.jpg" width="2560" height="1920" alt="" loading="lazy" decoding="async">':''}<h2>${e(g.title)}</h2><p>${e(g.body)}</p>${g.featured?'<span class="pn-feature-status">Atlas · In development</span>':''}<a class="pn-overview" href="${e(g.overview[1])}"${current(path,g.overview[1])}>${e(g.overview[0])}${arrow}</a></div><div class="pn-divider framer-17petno" aria-hidden="true"><div class="framer-hbpmqz"></div></div><div class="pn-link-grid framer-1n33l95"><div class="pn-link-column framer-wj7zay">${g.id==='products'?'<h3 class="pn-category-title">In development</h3>'+g.links.slice(0,2).map(l=>link(l,path)).join(''):g.links.slice(0,split).map(l=>link(l,path)).join('')}</div><div class="pn-link-column framer-1sl95ar">${g.id==='products'?'<h3 class="pn-category-title">Future platform concepts</h3>'+g.links.slice(2).map(l=>link(l,path)).join(''):g.links.slice(split).map(l=>link(l,path)).join('')}</div></div></div><div class="pn-panel-footer framer-a0ftpc"><div class="pn-panel-footer-content framer-fw2fmy"><p class="pn-panel-footer-copy framer-1j2zqff">${g.featured?'Atlas first. Built to endure.':'A stronger foundation for institutional finance.'}</p><a class="pn-overview framer-srb711" href="/contact"${current(path,'/contact')}>Request a briefing${arrow}</a></div></div></section>`;
}
export function renderPremiumNavigation(path='/'){
 return `<a class="sw-skip" href="#sw-main">Skip to content</a><header class="sw-header pn-header framer-iiqAk framer-1g5il1w" data-sw-nav data-sw-bound="true" data-premium-nav data-pn-source="slate-header" data-pn-mobile-open="false"><div class="framer-nN2Qb framer-d4m2b5 framer-fqblf3 pn-shell"><div class="framer-1c3m84m pn-backplane" aria-hidden="true"></div><div class="framer-19i3jpx framer-3vqdrq pn-inner"><div class="framer-q8y6m2 framer-ztwxmo pn-logo"><a class="pn-brand" href="/" aria-label="STONEWARD home"><img src="/brand/symbol-light.svg" alt="" width="26" height="26"><img src="/brand/wordmark-light.svg" alt="STONEWARD" width="144" height="20"></a></div><nav class="framer-1wk6sx framer-zfr357 pn-groups" id="pn-primary" data-sw-mobile-menu aria-label="Primary navigation">${premiumNavigationGroups.map(g=>`<div class="pn-group" data-pn-group="${g.id}"><button class="pn-trigger framer-DNZZ6 framer-n40t3" type="button" id="pn-trigger-${g.id}" data-pn-trigger="${g.id}"${g.id==='products'?' data-sw-products-toggle':''} aria-expanded="false" aria-controls="pn-panel-${g.id}"${path.startsWith('/'+g.id)||(g.id==='products'&&path==='/atlas')?' data-current-group="true"':''}><span class="pn-trigger-content framer-1qzk4k"><span class="framer-1k9zbps">${e(g.label)}</span>${chevron}</span></button>${panel(g,path)}</div>`).join('')}<a class="pn-mobile-briefing" href="/contact">Request a briefing${arrow}</a></nav><div class="pn-actions framer-wktym5"><a class="pn-briefing" href="/contact">Request a briefing${arrow}</a><button class="pn-mobile-toggle" type="button" data-pn-mobile-toggle data-sw-mobile-toggle aria-controls="pn-primary" aria-expanded="false" aria-label="Open menu"><span></span><span></span></button></div></div></div></header><noscript><nav class="pn-no-script" aria-label="Site navigation">${premiumNavigationGroups.map(g=>`<a href="${e(g.overview[1])}">${e(g.label)}</a>`).join('')}<a href="/contact">Request a briefing</a></nav></noscript>`;
}

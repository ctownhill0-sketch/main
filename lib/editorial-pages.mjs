import{signatureImg}from'./refinement-media.mjs';
import{responsiveAttrs}from'./marketing-assets.mjs';
import{renderLabrinaQualification,renderAlphaVision}from'./alphaos-labrina.mjs';
import {renderAccrueIndustryStory} from './accrue-marketing.mjs';
import {renderPlatformProductShowcase} from './platform-marketing.mjs';
/** Actual Augment About and Ballance Company structural/declaration transfers,
 * with native STONEWARD editorial content. No foreign engine or source claims. */
import{editorialPages,companyEditorial,platformEditorial,methodologyEditorial}from'../content/editorial-pages.mjs';
import{industries}from'../content/industry-solutions.mjs';
import{escape as e,action,arrow}from'./html.mjs';
export const editorialRoutes=Object.freeze(Object.keys(editorialPages));
export const editorialExistingRoutes=Object.freeze(['/platform','/company','/methodology']);
export const editorialAssets=Object.freeze(['5bea76ed.jpg','1f3a9eb4.jpg','2a146982.jpg','a75979b0.jpg','36ed3f58.jpg','ae347d84.jpg','70b82966.jpg'].map(file=>({slug:'augment',file,path:'references/simplification/augment/assets/'+file,url:'/__story-asset/augment/'+file})));
const originals={'/platform':platformEditorial,'/company':companyEditorial,'/methodology':methodologyEditorial};
export const editorialPageMeta=path=>editorialPages[path]||originals[path]||null;
const sourceDimensions=file=>['5bea76ed.jpg','1f3a9eb4.jpg','2a146982.jpg'].includes(file)?[2048,1152]:file==='a75979b0.jpg'?[2560,1440]:[2560,1920];
// 'sig:<use>' renders a product-signature photograph (lib/refinement-media.mjs) with its own alt text and srcset.
const photo=(file,alt,{hero=false}={})=>{if(String(file).startsWith('sig:'))return `<figure class="ed-photo" data-editorial-image>${signatureImg(String(file).slice(4),{eager:hero,sizes:'(max-width: 900px) 100vw, 640px'})}</figure>`;const[width,height]=sourceDimensions(file);return `<figure class="ed-photo" data-editorial-image><img src="/__story-asset/augment/${e(file)}"${responsiveAttrs('/__story-asset/augment/'+file)} width="${width}" height="${height}" alt="${e(alt)}"${hero?' fetchpriority="high"':' loading="lazy"'} decoding="async"></figure>`};
function links(items){return `<nav class="ed-related" aria-label="Explore related STONEWARD pages">${items.map(([label,href])=>`<a href="${e(href)}">${e(label)}${arrow}</a>`).join('')}</nav>`}
function principles(items){return `<div class="ed-principles" data-editorial-principles>${items.map(([title,body],i)=>`<details name="editorial-principle"${i===0?' open':''}><summary>${e(title)}<span aria-hidden="true">${arrow}</span></summary><p>${e(body)}</p></details>`).join('')}</div>`}
function close(page){return `<section class="ed-close"><h2>A clearer view starts with a question.</h2><p>Discuss the institutional context shaping the work.</p>${action(page.cta||'Request a briefing',page.contact||'/contact')}</section>`}
function render(page,key='page'){
 const centered=page.layout==='center';
 const header=centered?`<header class="framer-qva7e0"><div class="framer-ivhrbm"><div class="framer-1o1k042"><div class="framer-1rgfied"><h1>${e(page.title)}</h1></div><div class="framer-1l8rr66"><p>${e(page.lead)}</p></div><span class="ed-status">${e(page.status)}</span></div><section class="framer-lijsjf" aria-label="Architectural illustration">${photo(page.image,page.alt,{hero:true})}</section></div></header>`:`<header class="framer-2qsrrs"><div class="framer-1i2mz7f"><div class="framer-tz0wqz"><div class="framer-pxv57d"><h1>${e(page.title)}</h1><p>${e(page.lead)}</p></div><span class="ed-status">${e(page.status)}</span>${action(page.cta||'Request a briefing',page.contact||'/contact')}</div>${photo(page.image,page.alt,{hero:true})}</div></header>`;
 const body=`<section class="ed-statement"><h2>${e(page.statement)}</h2>${centered?`<p>STONEWARD is developing institutional financial intelligence with Atlas as its flagship.</p>`:''}</section>${page.principles?`<section class="ed-principle-layout">${photo(page.image==='2a146982.jpg'?'ae347d84.jpg':'2a146982.jpg','Architectural detail illustrating structure and perspective')}${principles(page.principles)}</section>`:''}<div class="ed-chapters">${page.chapters.map(([title,body])=>`<section><h2>${e(title)}</h2><p>${e(body)}</p></section>`).join('')}</div>${links(page.links||[])}${close(page)}`;
 return `<article class="ed-page ed-page--${e(page.layout)} framer-xmr1E framer-ntaOs" data-editorial-page="${e(key)}">${header}${body}</article>`;
}
export function renderEditorialPage(path){const meta=editorialPageMeta(path);if(!meta)throw Error('Unknown editorial page: '+path);const page=heroOverrides[path]?{...meta,image:heroOverrides[path]}:meta;let html=render(page,path);if(path==='/company/design-partnerships')html=html.replace('<div class="ed-chapters">',renderLabrinaQualification()+'<div class="ed-chapters">');if(path==='/company')html=html.replace(/<section class="ed-statement">[\s\S]*?<\/section>/,renderAlphaVision());return html}
export const renderCompanyEditorial=()=>render(companyEditorial,'company');
export const renderPlatformEditorial=()=>render(platformEditorial,'platform').replace('<section class="ed-statement">',renderPlatformProductShowcase()+'<section class="ed-statement">');
export const renderMethodologyEditorial=()=>render(methodologyEditorial,'methodology');

// 22 Nov 2026: Private Credit keeps its established photograph; the other sectors no longer share four.
const industryPhotos={'private-credit':'70b82966.jpg','investment-banking':'sig:industry-investment-banking','asset-management':'sig:industry-asset-management','digital-assets':'sig:industry-digital-assets','sports-finance':'sig:industry-sports-finance','corporate-finance':'sig:industry-corporate-finance'};
const heroOverrides={'/solutions/private-equity':'sig:industry-private-equity'};
/** Existing institutional content is retained; its old technical canvas is not mounted. */
export function renderIndustryEditorial(id){
 const route='/solutions/'+id;if(editorialPages[route])return renderEditorialPage(route).replace(/<section class="ed-statement">[\s\S]*?<\/section>/,renderAccrueIndustryStory(id));
 const industry=industries.find(x=>x.id===id);if(!industry)throw Error('Unknown industry: '+id);
 const page={title:industry.title,description:industry.lead,lead:industry.lead,layout:['asset-management','sports-finance'].includes(id)?'center':'split',image:industryPhotos[id],alt:'Architecture illustrating institutional structure and perspective',status:id==='private-credit'?'Priority market informing Atlas development':'Intended institutional application · Atlas in development',statement:industry.sections[0].title,chapters:industry.sections.map(s=>[s.title,s.paragraphs[0]]),links:industry.products.map(name=>['Explore '+name,name==='Atlas'?'/atlas':'/products/'+name.toLowerCase()]),cta:'Discuss an institutional question'};
 // The opening statement already carries the first section heading.
 page.chapters[0][0]=industry.lenses[0].name;
 return render(page,id).replace(/<section class="ed-statement">[\s\S]*?<\/section>/,renderAccrueIndustryStory(id));
}

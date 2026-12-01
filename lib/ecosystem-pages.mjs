import{productNarratives}from'../content/ecosystem-content.mjs';
import{escape as e,action,status}from'./html.mjs';
import{renderAtlasExperience,renderAtlasHero}from'./atlas-experience.mjs';
import{renderAIWorkforce,renderRelayExperience,renderSignetExperience,renderWorkflowHero}from'./workflow-experiences.mjs';
import{renderMeridianExperience,renderAegisExperience,renderStrataExperience,renderNexusExperience}from'./product-experiences.mjs';
export{renderAtlasHero};
export function renderProductHero(id){
 if(['ai-workforce','relay','signet'].includes(id))return `<div class="sw-product-hero-${e(id)}">${renderWorkflowHero(id==='ai-workforce'?'ai':id)}</div>`;
 const x=productNarratives[id];return `<div class="sw-ecosystem-hero sw-hero-${e(id)}"><h1>${e(x.title)}</h1><p>${e(x.lead)}</p>${status(x.status)}</div>`;
}
export function renderExperience(id){return ({atlas:renderAtlasExperience,meridian:renderMeridianExperience,aegis:renderAegisExperience,strata:renderStrataExperience,signet:renderSignetExperience,relay:renderRelayExperience,nexus:renderNexusExperience,'ai-workforce':renderAIWorkforce}[id])()}
export function renderCapabilities(id){return `<div class="sw-capability-strips">${(productNarratives[id].capabilities||[]).map(([title,body])=>`<article><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}</div>`}
export function renderPlatformArchitecture(){return renderNexusExperience({compact:true})}
export function renderProductConnections(){return `<section class="sw-industry-conversion"><h2>One financial intelligence foundation.</h2><p>Explore how the product directions could connect, with Atlas as the flagship and primary engineering focus.</p><div>${action('Explore the platform','/platform')}${action('Institutional solutions','/solutions',true)}</div></section>`}

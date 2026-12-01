/** Native route-scoped ports; raw source directories and ZIPs are never public assets. */
import{alphaosLabrinaAssets}from'./alphaos-labrina.mjs';
import{lateralVecturaAssets}from'./lateral-vectura.mjs';
import{axonIntelligenceAssets}from'./axon-intelligence.mjs';
export const fiveNewAssets=Object.freeze({...alphaosLabrinaAssets,...lateralVecturaAssets,...axonIntelligenceAssets});
export function fiveNewPageAssets(path){
 const names=[];if(['/integrations','/company','/company/design-partnerships','/contact'].includes(path))names.push('alphaos-labrina');if(['/','/atlas','/products/relay','/products/signet','/security','/insights'].includes(path))names.push('lateral-vectura');if(['/products/ai-workforce','/products/ai-analysts'].includes(path))names.push('axon-intelligence');if(path==='/products/relay')names.push('relay-exception');/* 19 Nov 2026 ten-source Relay story */
 return{styles:names.map(n=>`<link rel="stylesheet" href="/runtime/${n}.css">`).join(''),scripts:names.filter(n=>n!=='alphaos-labrina').map(n=>`<script type="module" src="/runtime/${n}.js"></script>`).join('')};
}

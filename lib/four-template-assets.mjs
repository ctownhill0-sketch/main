/** Only selected existing source media is delivered publicly. */
import{platformMarketingAssets}from'./platform-marketing.mjs';
import{accrueMarketingAssets}from'./accrue-marketing.mjs';
import{strandAtmosphereAssets}from'./strand-atmosphere.mjs';
export const fourTemplateAssets=Object.freeze({...platformMarketingAssets,...accrueMarketingAssets,...strandAtmosphereAssets});
// 20 Nov 2026: Meridian no longer mounts a Strand field and Nexus no longer renders the Platform
// study, so those bundles are not loaded there; the four product signatures load their own module.
export function fourTemplatePageAssets(path){
 const names=path==='/'?['platform-marketing','strand-atmosphere']:path==='/atlas'?['accrue-marketing','source-springs','atlas-investigation']:path==='/products/meridian'?['source-springs','product-signatures']:path==='/products/aegis'?['strand-marketing','source-springs','product-signatures']:['/products/nexus','/products/strata'].includes(path)?['source-springs','product-signatures']:path==='/products/signet'?['accrue-marketing','source-springs','product-signatures']:['/products/ai-workforce','/products/ai-analysts'].includes(path)?['accrue-marketing']:['/platform','/products','/products/relay'].includes(path)?['platform-marketing']:/^\/solutions\/[a-z-]+$/.test(path)?['accrue-marketing']:path==='/insights'?['focusbrand-editorial']:[];
 return{styles:names.map(n=>`<link rel="stylesheet" href="/runtime/${n}.css">`).join(''),scripts:names.filter(n=>!['focusbrand-editorial','source-springs'].includes(n)).map(n=>`<script type="module" src="/runtime/${n}.js"></script>`).join('')};
}

import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const source=await readFile('site/index.html','utf8');
const footers=[...source.matchAll(/<footer\b[\s\S]*?<\/footer>/g)].map(m=>m[0]);
if(footers.length!==3)throw Error('Expected actual Asset desktop/mobile/tablet footer captures');
const links={Overview:['Platform','/platform'],Features:['Atlas','/atlas'],Integrations:['Solutions','/solutions'],Benefits:['Company','/company'],Reviews:['Insights','/insights'],Pricing:['Products','/products'],Compliance:['Methodology','/methodology'],FAQ:['FAQ','/#faq'],Contact:['Contact','/contact'],'Privacy Policy':['Privacy','/privacy-policy'],'404 Error':['Terms','/terms'],'Use Template':['AI Workforce','/products/ai-workforce'],'Twitter (X)':['Meridian','/products/meridian'],Instagram:['Aegis','/products/aegis'],LinkedIn:['Nexus','/products/nexus']};
const variants=[];
for(let footer of footers){
 const name=footer.match(/data-framer-name="([^"]+)"/)?.[1];
 footer=footer.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(whole,attrs,inside)=>{
  if(/data-framer-name="Logo"/.test(attrs))return `<a ${attrs.replace(/href="[^"]*"/,'href="/"')} aria-label="STONEWARD home"><img src="/brand/symbol-light.svg" width="22" height="22" alt=""><img src="/brand/wordmark-light.svg" width="144" height="20" alt="STONEWARD"></a>`;
  const label=inside.replace(/<[^>]+>/g,'').trim();const mapped=links[label];if(!mapped)throw Error('Unmapped original footer link: '+label);
  return `<a ${attrs.replace(/href="[^"]*"/,`href="${mapped[1]}"`).replace(/target="_blank"/,'')}>${inside.replace(label,mapped[0])}</a>`;
 });
 footer=footer.replaceAll('An intelligent workflow platform that actively supports and enhances your existing financial processes.','The intelligence and operating infrastructure for global finance. Atlas is in development.').replaceAll('©2026 Asset - All rights reserved.','©2026 STONEWARD · Built to endure.').replaceAll('>Socials<','>Product vision<');
 variants.push(`<div data-asset-footer-variant="${name.toLowerCase()}">${footer}</div>`);
}
const html=`<!-- Generated from the actual captured Asset footer; run npm run source:footer to regenerate. -->\n<div data-source-fragment="asset-footer">${variants.join('')}</div>\n`;
await writeFile('components/asset-footer.html',html);
await writeFile('docs/asset-integrity/FOOTER_SOURCE.json',JSON.stringify({source:'site/index.html',sourceSha256:createHash('sha256').update(source).digest('hex'),variants:['desktop','mobile','tablet'],method:'Direct captured HTML with original classes/styles/structure; local brand/link/copy substitutions only.',sourceFooterHashes:footers.map(x=>createHash('sha256').update(x).digest('hex')),generatedSha256:createHash('sha256').update(html).digest('hex')},null,2)+'\n');
console.log('Generated three actual source footer variants with local STONEWARD links.');

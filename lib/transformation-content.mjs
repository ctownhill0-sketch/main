import{responsiveAttrs}from'./marketing-assets.mjs';
import{signatureImg}from'./refinement-media.mjs';
import {libraryImage} from './library-media.mjs';
import {renderFocusbrandInsights} from './focusbrand-editorial.mjs';
import {escape as e,action,arrow} from './html.mjs';
import {renderPhotoEssay,renderReconciliationStory} from './product-journeys.mjs';
import {renderAnalystRoleCards} from './analyst-role-cards.mjs';
import {renderCinematicHomeStory} from './cinematic-home.mjs';
import {renderCountedOnceFlow,renderHomeAtlasProof,renderActivityLedger,renderAlwaysAPerson,renderStatusBand,renderSectorTabs} from './home-proof.mjs';
const image=(file)=>'/__story-asset/augment/'+file+'.jpg';
const markets=[['Private Credit','private-credit','The primary institutional market informing Atlas.'],['Asset Management','asset-management','A clearer view of investments and their wider context.'],['Private Equity','private-equity','The investment, its obligations and the structure around it.'],['Investment Banking','investment-banking','Financial relationships around an institutional transaction.'],['Corporate Finance','corporate-finance','Capital structures and the obligations within them.'],['Institutional Digital Assets','digital-assets','Digital instruments in their financial context.'],['Sports Finance','sports-finance','The institutions, rights and obligations behind an industry.'],['Insurance','insurance','Long-term obligations and their connected context.']];
export function renderSolutionsOverview({home=false}={}){return `<section class="tr-solutions"${home?'':' aria-labelledby="solutions-title"'}><div class="tr-solutions-heading">${home?'<h2>Built around institutional questions.</h2>':'<h1 id="solutions-title">Different institutions.<br>A shared need for clarity.</h1>'}<p>The financial question shapes the work. Start with the context that matters to your institution.</p></div><a class="tr-featured-market" href="/solutions/private-credit"><img src="${image('70b82966')}" width="1600" height="1000" alt="Rhythmic layers of architectural panels" loading="lazy"><div><span>Primary market</span><h3>Private Credit</h3><p>See the obligation in its wider context.</p><span>Explore the intended application${arrow}</span></div></a><div class="tr-market-links">${markets.slice(1,home?5:markets.length).map(([name,id,copy])=>`<a href="/solutions/${id}"><div><h3>${name}</h3>${home?'':`<p>${copy}</p>`}</div>${arrow}</a>`).join('')}</div>${home?action('Explore institutional solutions','/solutions',true):'<p class="pj-sample-note">Intended institutional applications. Atlas is in development.</p>'}</section>`}
export function renderHomeTransformation(key){
 // 1 Dec 2026 proof sections: Home's compact Bramvox story becomes the synthetic walkthrough's counted-once
 // flow (same #home-exposure-story anchor). The complete Bramvox story remains on /atlas.
 if(key==='integrations')return renderCountedOnceFlow()+renderHomeAtlasProof()+renderActivityLedger()+renderCinematicHomeStory('products');
 // 1 Dec 2026: Home shows the sectors as tabs; /solutions keeps renderSolutionsOverview().
 if(key==='benefits')return renderSectorTabs();
 // 1 Dec 2026: Home shows the five directions as photographic cards; the interactive workspace
 // version remains on /products/ai-workforce.
 if(key==='about')return renderAnalystRoleCards()+renderAlwaysAPerson();
 // 20 Nov 2026 pacing: 'A longer view. A focused beginning.' repeated the closing panel's copy word for
 // word and the overview photograph (36ed3f58). Its company-vision link moved into the closing panel.
 if(key==='reviews')return '';
 // 20 Nov 2026 pacing: 'Start with a concrete question.' was a second briefing CTA one screen before the
 // closing CTA. Its design-partnership link moved into the closing panel. The #pricing anchor remains.
 if(key==='pricing')return '';
 // 1 Dec 2026: 'What works today.' sits at the end of this slot, directly before the FAQ.
 if(key==='compliance')return renderCinematicHomeStory('trust')+renderStatusBand();
 if(key==='closing')return renderCinematicHomeStory('closing');
 return null;
}
export function renderInsightsOverview(articles){return renderFocusbrandInsights(articles)}
export function renderArticleImage(slug){const m=libraryImage(slug);return `<figure class="tr-article-hero"><img src="${m.url}" alt="${m.alt}" width="${m.width}" height="${m.height}"></figure>`}
// 20 Nov 2026: two support pages move off the most repeated architecture to unused owned photographs.
const supportSignatures={'/documentation':'support-documentation','/resources':'support-resources'};
export function renderSupportImage(path){if(supportSignatures[path])return `<figure class="tr-support-photo">${signatureImg(supportSignatures[path],{sizes:'(max-width: 700px) 100vw, 1184px'})}</figure>`;const photos={'/security':['2a146982','Light and shadow across a precise concrete surface'],'/enterprise':['5bea76ed','The rhythm of structural columns'],'/resources':['ae347d84','Contrasting architectural facades'],'/documentation':['70b82966','Layered architectural detail'],'/integrations':['1f3a9eb4','An architectural atrium viewed from below']};const [file,alt]=photos[path]||photos['/documentation'];return `<figure class="tr-support-photo"><img src="${image(file)}"${responsiveAttrs(image(file))} width="1600" height="900" alt="${e(alt)}"></figure>`}

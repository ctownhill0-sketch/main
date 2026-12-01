import{renderVecturaInsightFilters}from'./lateral-vectura.mjs';
/** Actual Focus Brand Studio Journal source hierarchy and CSS interaction port.
 * Three existing STONEWARD articles; approved unchanged Augment architectural images.
 * Published source/adaptations: docs/four-template/SOURCE_FOCUS_MATRIX.json. */
import{escape as e,arrow}from'./html.mjs';
import{libraryImage}from'./library-media.mjs';

// 27-library milestone: article imagery moves to owned photographs not used elsewhere
// (lib/library-media.mjs), ending the repetition of 70b82966 / ae347d84 / 36ed3f58.
const photos=Object.freeze(Object.fromEntries(['one-obligation-many-paths','identity-before-relationship','evidence-with-the-conclusion'].map(slug=>{const m=libraryImage(slug);return [slug,[m.url,m.alt,m.width,m.height]]})));
const image=(article,{lead=false}={})=>{
 const photo=photos[article.slug];if(!photo)return '';
 return `<span class="${lead?'fjg-cover':'fjg-peek'}"><img src="${photo[0]}" alt="${lead?e(photo[1]):''}" width="${photo[2]}" height="${photo[3]}"${lead?' fetchpriority="high"':' loading="lazy"'} decoding="async"></span>`;
};
function articleLink(article,{lead=false}={}){
 return `<a class="fjg-post ${lead?'fjg-lead':'fjg-row'}" href="/insights/${e(article.slug)}" data-vectura-article-category="${article.slug==='one-obligation-many-paths'?'private-credit':article.slug==='identity-before-relationship'?'institutional-data':'financial-intelligence'}">${lead?image(article,{lead:true}):''}<div class="fjg-body"><h2 class="fjg-title">${e(article.title)}</h2><span class="fjg-text">${e(article.description)}</span></div>${lead?'':image(article)}<span class="fjg-foot"><span class="fjg-by">Read the article</span><span class="fjg-go" aria-hidden="true">${arrow}</span></span></a>`;
}
export function renderFocusbrandInsights(articles){
 return `<section class="tr-insights focusbrand-editorial fjg is-in" data-focusbrand-editorial data-source-port="focusbrand-journal"><header><h1>Ideas behind stronger intelligence.</h1><p>Perspectives on the questions shaping institutional financial technology.</p></header>${renderVecturaInsightFilters()}<div class="fjg-grid">${articles.map((article,i)=>articleLink(article,{lead:i===0})).join('')}</div></section>`;
}

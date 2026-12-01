/** Exact adaptations to the supplied Asset Showcase. Original runtime owns all
 * ten responsive variants, accordion transitions and five landscape images.
 * Only text, semantics hooks and a native text layer over the baked UI change.
 * No supplied file is modified. See docs/ASSET_INTELLIGENCE_PORT.md. */
const moduleName = 'wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function exact(text, from, to) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) !== -1) throw Error('Asset intelligence source anchor absent or ambiguous: ' + from.slice(0, 100));
  return text.slice(0, at) + to + text.slice(at + from.length);
}
const items = [
  ['Automate your workflows','Explore financial relationships','Build or use predefined workflows to manage investments, track performance, and adapt efficiently to market conditions.','Understand how entities, obligations and supporting records relate. This presentation is conceptual; no underlying case records are asserted.'],
  ['Access prompt library','Reconcile exposure','Explore a curated prompt library to accelerate research, generate insights, and support smarter investing decisions.','Bramvox is an owner-supplied fictional aggregate: $502.0m total paths, $242.0m duplicates and $260.0m counted once.'],
  ['Manage finance agents','Investigate with Atlas','Configure and manage financial agents that automate tasks, monitor signals, and support ongoing investment operations.','Follow the question from context to counting and evidence. Atlas is in development; this is an illustrative investigation, not a live service.'],
  ['Chat with data source','Explore AI Analysts','Interact directly with your data sources to analyze trends, uncover insights, and guide investment decisions faster.','Explore a future evidence-grounded analyst workflow, with source boundaries and human review. Illustrative concept; no model or live AI service runs here.'],
  ['Connect to internal systems','Connect institutional information','Integrate internal tools and data infrastructure to streamline workflows and maintain consistency across financial operations.','Consider how source records, permissions and institutional context could connect. Illustrative future integration concept; no sources or systems are connected.'],
];
const row = (title, detail, tag='') => `<div class="asi-demo-row"><div><strong>${escape(title)}</strong><span>${escape(detail)}</span></div>${tag?`<small>${escape(tag)}</small>`:''}</div>`;
const title = (name, label) => `<div class="asi-demo-title"><strong>${escape(name)}</strong><span>${escape(label)}</span></div>`;
export const assetIntelligencePanels = [
  `${title('Relationships','Illustration')}${row('Entity context','Analytical boundary','Scope')}${row('Obligation scope','Economic unit being counted','Basis')}${row('Source basis','Missing records stay visible','Review')}`,
  `<div class="asi-reconciliation-row">${row('Total paths','$502.0m','Bramvox')}${row('Excluded duplicates','$242.0m','Excluded')}${row('Counted once','$260.0m','Result')}</div><p class="asi-demo-caption">Fictional aggregate · $502.0m − $242.0m = $260.0m</p>`,
  `${title('Atlas','In development')}${row('Explore context','Scope and counting question')}${row('Trace the calculation','Aggregate reconciliation')}${row('Evidence boundary','Underlying records unavailable')}<a class="asi-demo-link" href="/atlas">Explore Atlas <span aria-hidden="true">→</span></a>`,
  `<div class="asi-analyst-card">${title('AI Analysts','Future concept')}<h3>What supports this conclusion?</h3><div class="asi-analyst-skeleton" aria-hidden="true"><span></span><span></span><span></span></div><p>Sources remain inspectable.</p></div><div class="asi-analyst-prompt"><strong>Human review</strong><span>Future concept · No AI response is generated</span><a href="/products/ai-workforce">Explore AI Analysts <span aria-hidden="true">→</span></a></div>`,
  `${title('Information','Future concept')}<div class="asi-source-types"><span>Documents</span><span>Entity records</span><span>Agreements</span><span>Analyst context</span></div>${row('Source basis','Origin, version and scope')}${row('Permission boundary','Explicit authorization')}${row('No live connections','No live sources or systems connected')}`,
];
export function adaptAssetIntelligenceSection(source) {
  let out = exact(source, '"data-framer-name":`Overview`,id:O,', '"data-framer-name":`Overview`,"data-asset-intelligence":true,id:`asset-intelligence`,');
  out = exact(out,'children:`Financial Intelligence`','children:`Financial Intelligence`');
  out = exact(out,'children:`A financial platform that drives investing forward`','children:`Interactive financial intelligence`');
  out = exact(out,'children:`Built with intelligence to transform how you invest, adapt to change, and deliver consistent financial performance.`','children:`Explore the structure behind exposure, the basis for a conclusion and the institutional workflows Atlas is being developed to support.`');
  out = exact(out,'children:[`Built with intelligence to transform how you invest, adapt to `,/*#__PURE__*/ h(`br`,{}),`change, and deliver consistent financial performance.`]','children:[`Explore the structure behind exposure, the basis for a conclusion `,/*#__PURE__*/ h(`br`,{}),`and the institutional workflows Atlas is being developed to support.`]');
  return out;
}
export function adaptAssetIntelligenceModule(text, relative) {
  if (relative.replaceAll('\\','/').split('/').at(-1) !== moduleName) return text;
  let out = text;
  // Confine copy edits to the actual Showcase component declaration. The
  // generic accordion component and all other page components remain intact.
  const start = out.indexOf('var tr,nr,rr,ir,ar,Y,or,sr,cr,lr,ur,dr;');
  const end = out.indexOf('var pr,mr,hr;',start);
  if (start < 0 || end < start) throw Error('Asset Showcase component boundary changed');
  let component = out.slice(start,end);
  for (const [oldTitle,newTitle,oldDescription,newDescription] of items) {
    component = exact(component, `KRougN7Yy:\`${oldTitle}\``, `KRougN7Yy:${JSON.stringify(newTitle)}`);
    component = exact(component, `dbVKaIiIS:\`${oldDescription}\``, `dbVKaIiIS:${JSON.stringify(newDescription)}`);
  }
  component = exact(component,'"data-framer-name":`1 [ Change content here]`,layoutDependency:C,','"data-framer-name":`1 [ Change content here]`,"data-asset-showcase":true,layoutDependency:C,');
  // The source's real base variant p selects the corresponding authored text
  // layer in the same React render. No second state machine or fake image swap.
  const state = '({lFM1FmVJN:0,IXkggha3r:0,YRNCa9Kip:1,cunO9PtgJ:1,qmZvvS6qC:2,hj23uBn1v:2,VfCs_uYUy:3,LsoNDAkya:3,gg1No4ReI:4,gsqGEn9Rs:4}[p]??0)';
  component = exact(component,'"data-framer-name":`Images`,layoutDependency:C,layoutId:`vdskbTAZm`,children:[','"data-framer-name":`Images`,layoutDependency:C,layoutId:`vdskbTAZm`,children:[h("div",{className:"asi-demo asi-demo-"+'+state+',"data-asset-intelligence-state":'+state+',dangerouslySetInnerHTML:{__html:'+JSON.stringify(assetIntelligencePanels)+'['+state+']}}),');
  return out.slice(0,start) + component + out.slice(end);
}

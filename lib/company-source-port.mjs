/** Actual Saro Calm runtime DOM and scoped source CSS, adapted for Company.
 * No template runtime or user-supplied HTML is mounted by this renderer. */
import {readFileSync} from 'node:fs';

const markup=readFileSync(new URL('../components/company-source-calm.html',import.meta.url),'utf8');
export const companySourceProvenance=Object.freeze({
 source:'saro',
 sourceFile:'references/saro/assets/framerusercontent.com/sites/1dcYqWPMw3x6WmllS0dr8n/X0xqlrPcUHtmkSYrJIQ2gWegb15GUEramD-iyGjvg78.DcM22H1Q.mjs',
 sourceSha256:'489a0d06bc5177270627e41fc5ed6b7cab1ba76dd7f5b0f829372d24ef2826eb',
 selector:'.framer-1a8wj0c',
 sourceRange:Object.freeze({start:103956,end:138696}),
 copiedStructure:'Actual compiled-runtime DOM: two trays, eight tilted context cards, eight review rows, original bridge,25SVG instances and13 original SVG definitions.',
 scopedSourceRules:157,
 behavior:'Actual source trays/cards/rows with an authored five-stage viewport-triggered sequence, inspection and replay. No original Framer state machine or automated analysis is claimed.',
});

export const companyContextItems=Object.freeze([
 ['Unscoped calculation','Define the unit, date and counting rule before interpreting a total. An unscoped figure remains a question, not a conclusion.'],
 ['Repeated obligation','Several references may describe one economic obligation. Organizing those references does not verify the underlying claim.'],
 ['Assumed relationship','A visual connection needs an identified basis. Keep an inferred relationship distinct from a supported record.'],
 ['Unresolved identity','Names can be ambiguous. Identity matching requires appropriate records and human review.'],
 ['Missing agreement','The agreement is not supplied. A structured review should preserve that gap rather than invent terms.'],
 ['Which date applies?','Different versions may describe different states. Date and version context remain part of the analytical boundary.'],
 ['Who reviewed this?','Human responsibility must be explicit. A local demonstration is not an institutional approval.'],
 ['Unclear boundary','Make inclusion and exclusion visible. A tidy layout does not establish that the scope is correct.']
]);
const cardClasses=['framer-1g06t60','framer-182i5ls','framer-1rk85a6','framer-15obbqm','framer-foauxi','framer-4wouog','framer-1to39u1','framer-1qt7x6c'];
export function renderCompanySourcePort(){
 // Shorten only the rendered question; preserve the recoverable source markup.
 let output=markup.replace('>Where is the agreement?</p>','>Missing agreement</p>');
 cardClasses.forEach((cls,index)=>{output=output.replace(`class="${cls}`,`data-context-item="${index}" role="button" tabindex="0" aria-pressed="${index===0}" aria-label="Inspect ${companyContextItems[index][0]}" class="${cls}`)});
 const controls=`<div class="cs-controls" aria-label="Explore the illustrative context sequence"><div class="cs-stages" role="group" aria-label="Demonstration stage">${['Scattered','Uncertainty','Organize','Boundary','Inspect'].map((name,i)=>`<button type="button" data-context-stage="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div><div class="cs-replay-row"><button type="button" data-context-replay>Replay sequence <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6a7 7 0 1 1-1 7M4 2v5h5"/></svg></button><button type="button" data-context-page class="cs-mobile-page">More context</button><span data-context-stage-label>Scattered information</span></div><div class="cs-inspector" aria-live="polite"><h3 data-context-inspect-title>${companyContextItems[0][0]}</h3><p data-context-inspect-body>${companyContextItems[0][1]}</p><p class="cs-boundary-copy">Illustrative questions, not financial records. Organization changes the review structure; missing evidence remains unresolved.</p></div><p class="cs-sr-only" data-context-announcement role="status"></p></div>`;
 return output.replace('</section>',controls+'</section>');
}

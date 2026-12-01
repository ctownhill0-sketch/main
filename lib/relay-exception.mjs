/** Relay exception story (19 Nov 2026). Native composition informed by three supplied
 * sources, recorded in docs/new-framer-20261119/COMPONENT_SCORECARD.json:
 *  - Ordina index: "Workflows are scattered." problem statement + scroll-revealed resolution.
 *  - Ayro/Sightline records: labelled record fields with status pills (presentation only).
 *  - Orchid "reasoning trace": a proportional phase strip.
 * Content comes only from the authored synthetic relayInstruction / relayPhases. */
import {relayInstruction as r, relayPhases} from '../content/workflow-samples.mjs';
import {escape as e} from './html.mjs';
const phaseLabel={prepared:'Prepared',checked:'Checked',exception:'Exception',review:'Review',recorded:'Recorded'};
const statement='Relay is a future direction for keeping the issue, its context, the evidence and the review requirement together, until a person decides what happens next.';
const words=text=>text.split(' ').map(w=>`<span class="rx-word">${e(w)}</span>`).join(' ');
const field=(label,value,pill)=>`<div class="rx-field"><dt>${e(label)}</dt><dd>${e(value)}${pill?` <span class="rx-pill rx-pill--${pill[0]}">${e(pill[1])}</span>`:''}</dd></div>`;
export function renderRelayExceptionStory({id='product-story'}={}){
 const current='exception';
 return `<section class="rx-story" id="${e(id)}" data-relay-exception aria-labelledby="${e(id)}-title">
<div class="rx-problem"><h2 id="${e(id)}-title">An exception rarely arrives alone.</h2><p>A handoff can carry an instruction but lose the question, the missing record, or the person responsible for the next step.</p></div>
<p class="rx-statement" data-relay-reveal>${words(statement)}</p>
<div class="rx-record" aria-label="Synthetic workshop record">
 <div class="rx-record-head"><span class="rx-ref">${e(r.reference)}</span><span class="rx-note">Synthetic workshop record · local demonstration</span></div>
 <h3>${e(r.name)}</h3>
 <ol class="rx-phases" aria-label="Review phases">${relayPhases.map(p=>`<li data-relay-phase="${p}"${p===current?' aria-current="step"':''} class="${relayPhases.indexOf(p)<relayPhases.indexOf(current)?'is-done':p===current?'is-current':''}"><span class="rx-bar" aria-hidden="true"></span>${e(phaseLabel[p])}</li>`).join('')}</ol>
 <dl class="rx-fields">${field('Purpose',r.purpose)}${field('From',r.sender)}${field('To',r.recipient)}${field('Dependency',r.dependency,['open','Open exception'])}${field('Settlement',r.settlement)}</dl>
 <ul class="rx-records" aria-label="Supporting records">${r.records.map(rec=>`<li class="${rec.id==='exception'?'is-exception':''}"><span class="rx-rec-label">${e(rec.label)}</span><span class="rx-pill rx-pill--${rec.id==='exception'?'open':'muted'}">${rec.id==='exception'?'Unresolved':'To inspect'}</span></li>`).join('')}</ul>
 <p class="rx-boundary">The review below is local and reversible. Nothing is approved for execution, transmitted or settled.</p>
</div>
</section>`;
}

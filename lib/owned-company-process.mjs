/**
 * Bounded source port: Lumière Home / Process, not a whole Framer runtime.
 * Source geometry, source class hierarchy and selected declarations are retained.
 * Native disclosure semantics, STONEWARD copy, links, palette and responsive
 * layout are adaptations; the original scroll-spacer/variant engine is excluded.
 */
export const ownedCompanyProcessSource = Object.freeze({
  archive: 'lumiere.framer.wiki-full.zip',
  identity: 'Lumière — Framer Website Template for Tech & SaaS',
  sourceURL: 'https://lumiere.framer.wiki/',
  html: 'references/owned-templates/lumiere/index.html',
  htmlSHA256: '8c8dd213594855a3d5b841d3697a4698115ec8ce499c0fa1bb17ed8202289c47',
  module: 'references/owned-templates/lumiere/assets/d5a340ac.js',
  moduleSHA256: '9f2339c1a3549408747df6656dca309e379c478c8d698995909c6ce887b318c4',
  selector: 'section.framer-du3eot',
  retained: ['Process step-card hierarchy', '68px icon stage', '16px step spacing', '24px SVG viewBox and original path data/transforms', 'companion process-list hierarchy'],
  adapted: ['native details/summary selection', 'company copy and real public links', 'graphite/silver palette', 'intrinsic responsive grid', 'Archive/Database/Scan icons selected from the same actual source module'],
  excluded: ['360vh scroll spacers', 'Framer runtime and variant dependencies', 'sticky clipping', 'source raster backdrop', 'business delivery and performance claims', 'source entry-hidden styles']
});

export const ownedCompanyProcessSteps = Object.freeze([
  Object.freeze({id:'scope', title:'Understand relationships', description:'Start with the question, the institutional context and the limits of the investigation.', detail:'A useful investigation makes its boundary explicit: what is connected, what is counted and what remains outside the view.', href:'/atlas', link:'Explore the Atlas illustration'}),
  Object.freeze({id:'basis', title:'Establish analytical basis', description:'Keep source context, assumptions and reconciliation visible alongside the conclusion.', detail:'Separate an observation from an inference. Trace the source, name the assumptions and show how duplicate paths affect an exposure total.', href:'/methodology', link:'Read the methodology'}),
  Object.freeze({id:'judgment', title:'Keep judgment accountable', description:'Make room for analyst challenge, unresolved questions and a clear statement of limitations.', detail:'Our ambition is to support institutional judgment with better structure. Atlas is in development; the public workshops are local illustrations.', href:'/contact#briefing-form', link:'Prepare an institutional briefing'})
]);

const sourceIcons = {
  "scope": "<svg display=\"block\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M 16.5 0 L 16.5 9 C 16.5 9.414 16.164 9.75 15.75 9.75 L 0.75 9.75 C 0.336 9.75 0 9.414 0 9 L 0 0 Z\" fill-opacity=\"var(--1m6trwb, 0)\" fill=\"var(--21h8s6, rgb(0, 0, 0))\" height=\"9.75px\" transform=\"translate(3.75 9)\" width=\"16.5px\"/><path d=\"M 0.75 3.75 C 0.336 3.75 0 3.414 0 3 L 0 0.75 C 0 0.336 0.336 0 0.75 0 L 18.75 0 C 19.164 0 19.5 0.336 19.5 0.75 L 19.5 3 C 19.5 3.414 19.164 3.75 18.75 3.75 Z\" fill=\"transparent\" height=\"3.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(2.25 5.25)\" width=\"19.5px\"/><path d=\"M 16.5 0 L 16.5 9 C 16.5 9.414 16.164 9.75 15.75 9.75 L 0.75 9.75 C 0.336 9.75 0 9.414 0 9 L 0 0\" fill=\"transparent\" height=\"9.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 9)\" width=\"16.5px\"/><path d=\"M 0 0 L 4.5 0\" fill=\"transparent\" height=\"1px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(9.75 12.75)\" width=\"4.5px\"/></svg>",
  "basis": "<svg display=\"block\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M 0 4.5 C 0 2.015 3.694 0 8.25 0 C 12.806 0 16.5 2.015 16.5 4.5 C 16.5 6.985 12.806 9 8.25 9 C 3.694 9 0 6.985 0 4.5 Z\" fill-opacity=\"var(--1m6trwb, 0)\" fill=\"var(--21h8s6, rgb(0, 0, 0))\" height=\"9px\" transform=\"translate(3.75 3)\" width=\"16.5px\"/><path d=\"M 0 4.5 C 0 2.015 3.694 0 8.25 0 C 12.806 0 16.5 2.015 16.5 4.5 C 16.5 6.985 12.806 9 8.25 9 C 3.694 9 0 6.985 0 4.5 Z\" fill=\"transparent\" height=\"9px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 3)\" width=\"16.5px\"/><path d=\"M 0 0 L 0 4.5 C 0 6.985 3.694 9 8.25 9 C 12.806 9 16.5 6.985 16.5 4.5 L 16.5 0\" fill=\"transparent\" height=\"9px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 7.5)\" width=\"16.5px\"/><path d=\"M 0 0 L 0 4.5 C 0 6.985 3.694 9 8.25 9 C 12.806 9 16.5 6.985 16.5 4.5 L 16.5 0\" fill=\"transparent\" height=\"9px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 12)\" width=\"16.5px\"/></svg>",
  "judgment": "<svg display=\"block\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M 0 9 L 0 0 L 9 0 L 9 9 Z\" fill-opacity=\"var(--1m6trwb, 0)\" fill=\"var(--21h8s6, rgb(0, 0, 0))\" height=\"9px\" transform=\"translate(7.5 7.5)\" width=\"9px\"/><path d=\"M 0 0 L 3.75 0 L 3.75 3.75\" fill=\"transparent\" height=\"3.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(16.5 3.75)\" width=\"3.75px\"/><path d=\"M 3.75 3.75 L 0 3.75 L 0 0\" fill=\"transparent\" height=\"3.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 16.5)\" width=\"3.75px\"/><path d=\"M 3.75 0 L 3.75 3.75 L 0 3.75\" fill=\"transparent\" height=\"3.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(16.5 16.5)\" width=\"3.75px\"/><path d=\"M 0 3.75 L 0 0 L 3.75 0\" fill=\"transparent\" height=\"3.75px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(3.75 3.75)\" width=\"3.75px\"/><path d=\"M 0 9 L 0 0 L 9 0 L 9 9 Z\" fill=\"transparent\" height=\"9px\" stroke-dasharray=\"\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"var(--pgex8v, 1.5)\" stroke=\"var(--21h8s6, rgb(0, 0, 0))\" transform=\"translate(7.5 7.5)\" width=\"9px\"/></svg>"
};
const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderOwnedCompanyProcess(){
  const phases = ownedCompanyProcessSteps.map((step,index) => `
    <details class="ocp-phase framer-4bT9G framer-1phjpdw" data-framer-name="Step ${index+1}" data-company-process-phase="${step.id}" name="stoneward-company-process"${index===0?' open':''}>
      <summary class="ocp-phase-summary">
        <span class="framer-jn5t0b" data-framer-name="Icon"><span class="framer-govpnb" data-framer-name="Wrapper">${sourceIcons[step.id]}</span></span>
        <span class="ocp-phase-label"><span class="ocp-sequence">${String(index+1).padStart(2,'0')}</span><span class="ocp-phase-title">${html(step.title)}</span><span class="ocp-phase-description">${html(step.description)}</span></span>
        <span class="ocp-disclosure" aria-hidden="true"><svg viewBox="0 0 20 20" focusable="false"><path d="M4 10h12M10 4v12"/></svg></span>
      </summary>
      <div class="ocp-phase-detail"><p>${html(step.detail)}</p><a href="${step.href}">${html(step.link)}</a></div>
    </details>`).join('');
  return `<section class="sw-page-feature owned-company-process framer-du3eot" data-owned-company-process data-owned-source="lumiere:Process" aria-labelledby="company-process-title">
    <header class="ocp-heading"><h2 id="company-process-title">Structure before conclusion.</h2><p>Three connected disciplines shape how we approach institutional financial intelligence.</p></header>
    <div class="framer-23xqdr" data-framer-name="Container"><div class="framer-nu7mel" data-framer-name="Wrapper"><div class="framer-1gl394r" data-framer-name="Content">
      <div class="framer-138nau6" data-framer-name="Contents"><div class="framer-1s5y8k2" data-framer-name="Wrapper">${phases}</div></div>
      <aside class="framer-zj3do" data-framer-name="Image" aria-label="Questions that stay with the analysis">
        <div class="ocp-basis-heading"><h3>The question stays visible.</h3><p>From the first relationship to the final review.</p></div>
        <div class="framer-xQoRC framer-1nc5bxl framer-v-lhgkfx" data-framer-name="Step 3">
          <div class="framer-5vu023" data-framer-name="Step 1"><span class="ocp-basis-marker" aria-hidden="true">1</span><p>What belongs in this investigation?</p></div>
          <div class="framer-15rquoh" data-framer-name="Step 2"><span class="ocp-basis-marker" aria-hidden="true">2</span><p>What supports this conclusion?</p></div>
          <div class="framer-1x7wrvz" data-framer-name="Step 3"><span class="ocp-basis-marker" aria-hidden="true">3</span><p>What still needs human judgment?</p></div>
        </div>
        <p class="ocp-boundary">Atlas is in development. These are working principles, not claims of completed institutional reviews.</p>
      </aside>
    </div></div></div>
  </section>`;
}

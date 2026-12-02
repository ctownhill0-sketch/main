/** Home: the five AI Analyst directions as photographic cards.
 *
 * 1 Dec 2026: composition adapted from Focusbrand's "Selected work" cards (owner request): a
 * full-bleed architectural photograph per direction, name and one sentence over a shade, the
 * three things the direction prepares as tags. Every role keeps its authored question, scope and
 * human boundary in a native <details> panel (no script). Photographs are architecture only, so no
 * stock person is presented as an analyst. The richer interactive workspace stays on
 * /products/ai-workforce (renderAnalystMarketingStory({workspace:true})). */
import {workforceRoles} from '../content/workflow-samples.mjs';
import {analystMarketingCopy} from './analyst-marketing-story.mjs';
import {signatureImg} from './refinement-media.mjs';
import {action, escape as e} from './html.mjs';

const sizes = ['(max-width: 680px) 84vw, (max-width: 1100px) 50vw, 580px', '(max-width: 680px) 84vw, (max-width: 1100px) 50vw, 390px'];

function card(role, index) {
  const copy = analystMarketingCopy[role.id], id = `arc-${role.id}`;
  return `<li class="arc-card arc-card--${role.id}${index < 2 ? ' arc-card--wide' : ''}" data-arc-role="${role.id}"><article aria-labelledby="${id}-title">`
    + signatureImg(`analyst-${role.id}`, {className: 'arc-photo', sizes: sizes[index < 2 ? 0 : 1]})
    + `<p class="arc-kicker"><span>${String(index + 1).padStart(2, '0')}</span>AI Analyst</p>`
    + `<div class="arc-body"><h3 id="${id}-title">${e(role.short)}.</h3><p class="arc-sentence">${e(copy.sentence)}</p>`
    + `<ul class="arc-tags" aria-label="Prepares">${copy.steps.map(step => `<li>${e(step)}</li>`).join('')}</ul></div>`
    + `<details class="arc-more"><summary><span class="arc-more-open">Scope and boundary</span><span class="arc-more-close">Close</span><span class="arc-sr"> for the ${e(role.name)}</span></summary>`
    + `<div class="arc-more-panel"><p class="arc-more-title" aria-hidden="true">${e(role.name)}</p><dl><div><dt>Starts from</dt><dd>${e(role.tasks[0].question)}</dd></div><div><dt>Works within</dt><dd>${e(role.scope)}</dd></div><div><dt>Stays with people</dt><dd>${e(role.boundary)}</dd></div></dl></div></details>`
    + `</article></li>`;
}

export function renderAnalystRoleCards() {
  return `<section class="arc" id="home-analyst-roles" data-analyst-role-cards aria-labelledby="arc-title">`
    + `<header class="arc-heading"><h2 id="arc-title">A clear role.<br>A considered handoff.</h2><p>Five analyst directions. One principle: keep the source and human judgment connected.</p></header>`
    + `<ul class="arc-grid" role="list" aria-label="AI Analyst directions">${workforceRoles.map(card).join('')}</ul>`
    + `<div class="arc-follow"><p>Illustrative preview · Future capability · Human review remains central.</p>${action('Explore the AI Workforce', '/products/ai-workforce#analyst-story', true)}</div></section>`;
}

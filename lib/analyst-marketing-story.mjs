import {workforceRoles} from '../content/workflow-samples.mjs';
import {escape as e} from './html.mjs';
import {renderAnalystWorkspace} from './analyst-workspace.mjs';

/** Bounded actual Crewmate rail/badge source transfer. The institutional roles
 * remain the existing authored samples; the preview is not an executing agent. */
export const analystMarketingAssets=Object.freeze({
 credit:'dbe09528.jpg',risk:'5deac810.jpg',research:'60c6ce3a.jpg',
 document:'e5e57c00.jpg',operations:'c0fd3c23.jpg',
});
export const analystMarketingCopy=Object.freeze({
 credit:{sentence:'Bring terms and borrower context into focus before a credit professional makes a judgment.',steps:['Terms & context','Questions to resolve','Credit review']},
 risk:{sentence:'Keep dependencies and unresolved questions visible as an investigation takes shape.',steps:['Dependencies','Open risk questions','Risk review']},
 research:{sentence:'Organize an approved source set into a clear starting point for further inquiry.',steps:['Approved sources','Research outline','Analyst review']},
 document:{sentence:'Connect a statement to its source, with missing material kept in view.',steps:['Source provisions','Referenced findings','Document review']},
 operations:{sentence:'Carry the context and the outstanding questions through a human handoff.',steps:['Review packet','Open exceptions','Human handoff']},
});
// Actual AVRA symbol 969614908 path; source paint/IDs are adapted to this scope.
const sourceStack='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M 20 9 L 10 14 L 0 9 M 20 13 L 10 18 L 0 13 M 0 5 L 10 0 L 20 5 L 10 10 Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" transform="translate(2 3)"/></svg>';
// 19 Nov 2026: index layout adapted from AI Supply use-cases (sticky category index with
// structured entries: outcome / stack / workflow). The Crewmate 3D emblems and corded rail
// are retired; the tablist, keyboard model and Crewmate badge/tab classes are retained.
const icons=[sourceStack,'<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h5"/></svg>','<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>'];
function badge(role,index){return `<button class="framer-3QFA1 framer-10dnn1w ams-badge" type="button" role="tab" id="ams-tab-${role.id}" data-ams-role="${role.id}" aria-controls="ams-panel-${role.id}" aria-selected="${index===0}" tabindex="${index===0?0:-1}"><span class="ams-index-num" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span class="framer-q2z9ga ams-identity"><span class="ams-role-name">${e(role.short)}</span><span class="ams-role-type">AI Analyst</span></span></button>`}
function panel(role,index,workspace=false){const copy=analystMarketingCopy[role.id];return `<div class="ams-panel" role="tabpanel" id="ams-panel-${role.id}" aria-labelledby="ams-tab-${role.id}" data-ams-panel="${role.id}" tabindex="0"${index?' hidden':''}><div class="ams-panel-head"><p class="ams-kicker">AI Analyst · ${e(role.short)}</p><h3>${e(role.name)}</h3><p class="ams-sentence">${e(copy.sentence)}</p></div>${workspace?renderAnalystWorkspace(role):`<dl class="ams-facts"><div><dt>Starts from</dt><dd>${e(role.tasks[0].question)}</dd></div><div><dt>Works within</dt><dd>${e(role.scope)}</dd></div><div class="ams-fact-wide"><dt>Prepares</dt><dd><ol class="framer-sr4d03 ams-workflow" aria-label="${e(role.short)} concept preview">${copy.steps.map((step,i)=>`<li class="framer-bwxwjs ams-step"><span class="ams-step-symbol" aria-hidden="true">${icons[i]}</span><span>${e(step)}</span></li>`).join('')}</ol></dd></div><div class="ams-fact-wide ams-fact-boundary"><dt>Stays with people</dt><dd>${e(role.boundary)}</dd></div></dl>`}</div>`}
export function renderAnalystMarketingStory({workspace=false}={}){return `<section class="ams-story ams-story--index${workspace?' ams-story--workspace':''}" data-analyst-marketing-story data-ams-current="credit" id="analyst-story"><div class="ams-intro"><h2>A clear role.<br>A considered handoff.</h2><p>Five analyst directions. One principle: keep the source and human judgment connected.</p></div><div class="ams-layout"><div class="framer-14jgx0c ams-badges ams-index" role="tablist" aria-orientation="vertical" aria-label="Explore the AI Analyst directions">${workforceRoles.map(badge).join('')}</div><div class="ams-preview">${workforceRoles.map((r,i)=>panel(r,i,workspace)).join('')}</div></div><p class="ams-status">Illustrative preview · Future capability · Human review remains central.</p></section>`}

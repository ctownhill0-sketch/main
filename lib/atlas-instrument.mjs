import { steps } from '../content/atlas-cases.mjs';
import { renderAtlasView } from '../runtime/atlas-scenes.mjs';

const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 8v5h-5M18.5 13a7 7 0 1 0-2 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const mark = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 20V6l6-2v16m2 0V3l6 3v14M3 21h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Native canonical illustration. No workshop records or external data enter here. */
export function renderAtlasInstrument() {
  return `<div class="sw-atlas-instrument" data-sw-atlas data-case-id="bramvox" data-active-step="0">
    <div class="si-toolbar"><div class="si-product">${mark}<strong>Atlas</strong><span class="si-status">In development</span></div><span class="si-mode">Aggregate investigation</span></div>
    <div class="si-casebar"><div class="si-cases" role="group" aria-label="Illustrative case"><button type="button" data-case="bramvox" aria-pressed="true"><span>Bramvox</span><span class="si-case-state">Selected</span></button><button type="button" data-case="splendrel" aria-pressed="false"><span>Splendrel</span><span class="si-case-state" hidden>Selected</span></button></div><button type="button" class="si-reset" data-atlas-reset>${arrow}<span>Reset view</span></button></div>
    <div class="si-workspace"><div class="si-navigation" role="tablist" aria-label="Atlas investigation steps" aria-orientation="vertical">${steps.map((step, index) => `<button type="button" role="tab" id="atlas-step-${index}" data-step="${index}" aria-controls="atlas-panel" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}"><span class="si-step-index" aria-hidden="true">${index + 1}</span><span>${step}</span><svg class="si-step-indicator" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5"/></svg></button>`).join('')}</div><div class="si-view" data-atlas-view>${renderAtlasView()}</div></div>
    <div class="si-boundary"><span class="si-boundary-mark" aria-hidden="true"></span><span>Owner-supplied fictional illustrations. Aggregate values only; underlying records and independent verification are unavailable.</span><a href="/methodology">Methodology<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5"/></svg></a></div>
    <span class="si-sr-only" data-atlas-announcement role="status" aria-live="polite" aria-atomic="true"></span>
  </div>`;
}

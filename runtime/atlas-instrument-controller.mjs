import { atlasState, renderAtlasView } from './atlas-scenes.mjs';
import { cases, steps } from '../content/atlas-cases.mjs';

const bound = new WeakSet();

/** All state is disposable browser memory; the page never reads or writes storage. */
export function bindAtlas(root) {
  if (!root || bound.has(root)) return;
  bound.add(root);
  root.dataset.swBound = 'true';
  const view = root.querySelector('[data-atlas-view]');
  const announcement = root.querySelector('[data-atlas-announcement]');
  if (!view) return;
  let state = atlasState();
  const tabs = [...root.querySelectorAll('[data-step]')];
  const caseButtons = [...root.querySelectorAll('[data-case]')];
  const tablist = root.querySelector('[role="tablist"]');
  const orientation = () => tablist?.setAttribute('aria-orientation', matchMedia('(max-width:1090px)').matches ? 'horizontal' : 'vertical');
  orientation();

  const draw = ({ preserveSelectionFocus = false, message = '' } = {}) => {
    const focusedSelection = preserveSelectionFocus && document.activeElement?.closest('[data-atlas-select]')?.dataset.atlasSelect;
    root.dataset.caseId = state.caseId;
    root.dataset.activeStep = String(state.step);
    for (const button of caseButtons) {
      const selected = button.dataset.case === state.caseId;
      button.setAttribute('aria-pressed', String(selected));
      const label = button.querySelector('.si-case-state');
      if (label) label.hidden = !selected;
    }
    for (const button of tabs) {
      const selected = Number(button.dataset.step) === state.step;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    view.innerHTML = renderAtlasView(state.caseId, state.step, state.selection);
    if (focusedSelection) view.querySelector(`[data-atlas-select="${focusedSelection}"]`)?.focus({ preventScroll: true });
    if (announcement) announcement.textContent = message || `${cases[state.caseId].name}. ${steps[state.step]}. ${state.scene.inspectors[state.selection][0]}.`;
    root.dispatchEvent(new CustomEvent('atlas:change', { bubbles: true, detail: { caseId: state.caseId, step: state.step, selection: state.selection } }));
  };
  const selectStep = index => { state = atlasState(state.caseId, index); draw(); };
  root.addEventListener('click', event => {
    const caseButton = event.target.closest('[data-case]');
    if (caseButton && root.contains(caseButton)) { state = atlasState(caseButton.dataset.case, 0); draw(); return; }
    const stepButton = event.target.closest('[data-step]');
    if (stepButton && root.contains(stepButton)) { selectStep(Number(stepButton.dataset.step)); return; }
    if (event.target.closest('[data-atlas-reset]')) { state = atlasState(state.caseId, 0); draw({ message: `${cases[state.caseId].name} reset to Explore context. Default selection restored.` }); return; }
    const selection = event.target.closest('[data-atlas-select]');
    if (selection && root.contains(selection)) { state = atlasState(state.caseId, state.step, selection.dataset.atlasSelect); draw({ preserveSelectionFocus: true }); }
  });
  root.addEventListener('keydown', event => {
    const current = event.target.closest('[role="tab"][data-step]');
    if (!current || !root.contains(current)) return;
    const index = tabs.indexOf(current);
    let next;
    if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % tabs.length;
    else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') next = index;
    if (next !== undefined) { event.preventDefault(); selectStep(next); tabs[next].focus({ preventScroll: true }); }
  });
  document.addEventListener('click', event => {
    const jump = event.target.closest('[data-atlas-jump-step]');
    if (!jump || !root.isConnected) return;
    const requested = Number(jump.dataset.atlasJumpStep);
    if (!Number.isInteger(requested) || requested < 0 || requested >= steps.length) return;
    event.preventDefault();
    state = atlasState(state.caseId, requested, jump.dataset.atlasJumpSelection);
    draw();
    root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    tabs[requested]?.focus({ preventScroll: true });
    const hash = jump.getAttribute('href');
    if (hash?.startsWith('#')) history.replaceState(null, '', hash);
  });
  matchMedia('(max-width:1090px)').addEventListener('change', orientation);
}

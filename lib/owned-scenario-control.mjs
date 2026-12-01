/** Bounded Plainrate StudioKit range/exact-value control port.
 * Provenance and adaptations: docs/owned-templates/OWNED_SCENARIO_CONTROL_SOURCE.md.
 * Financial calculation and workshop state remain owned by Atlas. */
export const ownedScenarioControlSource = Object.freeze({
  template: 'Plainrate',
  file: 'references/owned-templates/plainrate/assets/cbb1d259.js',
  sha256: 'f9bb9a7cf522213125bab69a525ba3dd13016ccd2b4950f69184fe06a585500e',
  functions: ['ce — scoped slider and exact-value field CSS', 'E — exact-value edit/commit/cancel interaction', 'le — label, editable value, range and note hierarchy'],
  originalSnippet: 'docs/owned-templates/source-snippets/plainrate-studiokit-controls.txt',
  reuse: 'Source control hierarchy, slider geometry/declarations and Enter/Escape editing pattern adapted to framework-free DOM; no mortgage mathematics or foreign runtime.'
});

export function renderOwnedScenarioControl({idPrefix = 'ax-collateral-decline'} = {}) {
  if (!/^[a-z][a-z0-9-]*$/.test(idPrefix)) throw new RangeError('Invalid scenario control identifier');
  return `<div class="sw-owned-scenario-control" data-owned-scenario-control>
    <div class="osc-heading"><label for="${idPrefix}">Collateral-value decline</label><span class="osc-exact-wrap"><input class="sk-num" type="text" inputmode="decimal" value="0" autocomplete="off" spellcheck="false" data-owned-decline-exact aria-label="Collateral-value decline. Type an exact value" aria-describedby="${idPrefix}-note ${idPrefix}-status"><span aria-hidden="true">%</span></span></div>
    <input id="${idPrefix}" type="range" data-ax-decline min="0" max="100" step="5" value="0" aria-describedby="${idPrefix}-note">
    <span id="${idPrefix}-note" class="osc-note">From an assumed starting value of 80 units. Enter 0–100%, in 5-point steps.</span>
    <output class="osc-summary" data-ax-decline-label aria-hidden="true">0%</output>
    <p id="${idPrefix}-status" class="osc-status" data-owned-decline-status role="status" hidden></p>
  </div>`;
}

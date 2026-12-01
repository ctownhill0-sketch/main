/** Six compact principle vectors for the original Asset48px portrait slots.
 * Actual source reuse and authored geometry: docs/PRINCIPLE_ICON_SOURCE.md. */
export const PRINCIPLE_ICON_ASSETS = Object.freeze([
  ['structure', 'Structure'],
  ['evidence', 'Evidence'],
  ['reconciliation', 'Reconciliation'],
  ['human-judgment', 'Human Judgment'],
  ['boundaries', 'Boundaries'],
  ['endurance', 'Endurance'],
].map(([id, title]) => Object.freeze({id, title, src:`/brand/principles/${id}.svg`} )));

export function principleIconURL(value) {
  const icon=typeof value==='number'
    ? PRINCIPLE_ICON_ASSETS[Number.isInteger(value)?value:-1]
    : PRINCIPLE_ICON_ASSETS.find(icon=>icon.id===String(value).toLowerCase().replaceAll(' ','-'));
  if(!icon)throw new RangeError('Unknown STONEWARD principle icon: '+String(value));
  return icon.src;
}

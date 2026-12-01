/**
 * Synthetic Atlas teaching model. No connection to Bramvox or Splendrel.
 * Units are abstract, not money. Records below are authored workshop notes,
 * not institutional evidence, legal documents, or independent verification.
 */
export const WORKSHOP_LABEL = 'Synthetic workshop · 100 abstract units';
export const RELATIONSHIP_TYPES = Object.freeze([
  { id: 'all', label: 'All relationships' },
  { id: 'structure', label: 'Structure' },
  { id: 'credit', label: 'Credit' },
  { id: 'support', label: 'Support' },
  { id: 'evidence', label: 'Evidence' },
]);
export const WORKSHOP_NODES = Object.freeze([
  { id: 'institution', role: 'Institution', label: 'Workshop institution', short: 'Institution', x: 30, y: 45, detail: 'The institutional starting point in this synthetic relationship map. Its fund relationship is an authored teaching assumption.', evidence: ['map-note'] },
  { id: 'fund', role: 'Fund', label: 'Workshop fund', short: 'Fund', x: 235, y: 45, detail: 'An illustrative fund connected to a facility. This model supplies no fund denominator or concentration percentage.', evidence: ['map-note'] },
  { id: 'company', role: 'Company', label: 'Workshop company', short: 'Company', x: 30, y: 235, detail: 'An illustrative company connected to the borrower. No beneficial ownership percentage is assigned.', evidence: ['map-note', 'missing-records'] },
  { id: 'borrower', role: 'Borrower', label: 'Workshop borrower', short: 'Borrower', x: 235, y: 235, detail: 'The assumed borrower under the loan. Turning on default in the scenario sets its direct payment to zero.', evidence: ['model-note', 'missing-records'] },
  { id: 'facility', role: 'Facility', label: 'Workshop facility', short: 'Facility', x: 440, y: 45, detail: 'A relationship container for the workshop loan. It is not an additional economic obligation.', evidence: ['map-note'] },
  { id: 'loan', role: 'Loan', label: 'Workshop loan', short: 'Loan', x: 440, y: 235, detail: 'A loan record that references the same 100-unit obligation shown in the graph. Counting the record again would double count that obligation.', evidence: ['model-note'] },
  { id: 'guarantee', role: 'Guarantee', label: 'Workshop guarantee', short: 'Guarantee', x: 645, y: 45, detail: 'Assumed support of up to 20 units after collateral recovery. The model toggle is an assumption about availability, not a conclusion about enforceability.', evidence: ['support-note', 'missing-records'] },
  { id: 'collateral', role: 'Collateral', label: 'Workshop collateral', short: 'Collateral', x: 645, y: 425, detail: 'An assumed 80-unit collateral pool before the selected value decline. No asset, valuation, lien or recovery process is supplied.', evidence: ['model-note', 'missing-records'] },
  { id: 'obligation', role: 'Obligation', label: 'Single obligation', short: 'Obligation', x: 645, y: 235, detail: 'One 100-unit economic obligation. Multiple relationship paths lead here; the obligation remains a single item.', evidence: ['model-note'] },
  { id: 'evidence', role: 'Evidence', label: 'Workshop model note', short: 'Model note', x: 440, y: 425, detail: 'A short teaching note authored for this public demonstration. It establishes the arithmetic assumptions; it is not an authentic agreement or external source.', evidence: ['model-note', 'support-note'] },
  { id: 'review', role: 'Evidence', label: 'Missing records', short: 'Evidence gap', x: 235, y: 425, detail: 'Actual agreements, valuations and authority records are deliberately absent. A completed local review does not make those records available.', evidence: ['missing-records'] },
]);
export const WORKSHOP_EDGES = Object.freeze([
  { id: 'institution-fund', from: 'institution', to: 'fund', type: 'structure', label: 'fund relationship' },
  { id: 'institution-company', from: 'institution', to: 'company', type: 'structure', label: 'institutional context' },
  { id: 'company-borrower', from: 'company', to: 'borrower', type: 'structure', label: 'ownership context; no percentage' },
  { id: 'fund-facility', from: 'fund', to: 'facility', type: 'credit', label: 'facility relationship' },
  { id: 'facility-loan', from: 'facility', to: 'loan', type: 'credit', label: 'contains loan record' },
  { id: 'borrower-loan', from: 'borrower', to: 'loan', type: 'credit', label: 'borrower relationship' },
  { id: 'loan-obligation', from: 'loan', to: 'obligation', type: 'credit', label: 'references one obligation' },
  { id: 'guarantee-obligation', from: 'guarantee', to: 'obligation', type: 'support', label: 'assumed support, up to 20 units' },
  { id: 'collateral-obligation', from: 'collateral', to: 'obligation', type: 'support', label: 'assumed collateral, initially 80 units' },
  { id: 'evidence-obligation', from: 'evidence', to: 'obligation', type: 'evidence', label: 'authored arithmetic assumptions' },
  { id: 'evidence-collateral', from: 'evidence', to: 'collateral', type: 'evidence', label: 'assumed starting value' },
  { id: 'review-evidence', from: 'review', to: 'evidence', type: 'evidence', label: 'identifies unavailable source records' },
]);
export const WORKSHOP_EVIDENCE = Object.freeze([
  { id: 'model-note', title: 'Arithmetic assumptions', state: 'Authored workshop note', kind: 'note', text: 'Assume one obligation of 100 units, collateral initially worth 80 units, and guarantee support capped at 20 units. Apply collateral first, then available guarantee support to the remaining amount. Total recovery cannot exceed the obligation.', limitation: 'No discounting, timing, costs, competing claims, valuation evidence or contractual analysis. Units are abstract.' },
  { id: 'map-note', title: 'Relationship-map assumptions', state: 'Authored workshop note', kind: 'note', text: 'Every named node and edge in this workshop was authored for teaching. A facility contains a loan record; that loan references one obligation. The institution, fund, company and borrower are generic roles. No ownership percentages or fund concentration are supplied.', limitation: 'The topology is synthetic. It must not be used to infer an actual institutional structure.' },
  { id: 'support-note', title: 'Guarantee availability', state: 'Unverified assumption', kind: 'unverified', text: 'The scenario can assume that 20 units of guarantee support are available after collateral. Switching the assumption off sets guarantee recovery to zero.', limitation: 'This does not establish legal enforceability, a guarantor’s capacity or an actual recovery outcome.' },
  { id: 'missing-records', title: 'Underlying documentation', state: 'Missing documentation', kind: 'missing', text: 'No credit agreement, guarantee instrument, ownership record, valuation or independent verification is supplied with this workshop.', limitation: 'Reviewing the demonstration cannot resolve these gaps. No confidential-looking substitute document is generated.' },
]);
export const WORKSHOP_CLAIMS = Object.freeze([
  { id: 'single', title: 'One obligation, counted once', result: '100 units', basis: 'The facility and loan are relationship records. Both lead to the same obligation identifier. The unique-obligation total is 100 units.', evidence: ['map-note', 'model-note'] },
  { id: 'support', title: 'Starting support assumptions', result: '80 + 20 units', basis: 'The starting collateral assumption is 80 units. The guarantee cap is 20 units. These assumptions sum to 100, before any decline or unavailable support.', evidence: ['model-note', 'support-note'] },
  { id: 'gap', title: 'Documentation remains incomplete', result: 'Not verified', basis: 'The only available sources are the authored workshop notes. Actual agreements and valuation records are absent.', evidence: ['missing-records'] },
]);
export const WORKSHOP_STEPS = Object.freeze([
  { id: 'relationships', title: 'Follow a relationship', body: 'Select the borrower or a connected record. The highlighted neighborhood shows context; tracing from the institution reveals a route through the supplied teaching graph.', action: 'Inspect borrower', select: 'borrower' },
  { id: 'evidence', title: 'Inspect the basis', body: 'Open the obligation claim and its workshop note. Keep authored assumptions, unverified support and missing documentation distinct before reaching a conclusion.', action: 'Inspect obligation basis', select: 'obligation' },
  { id: 'review', title: 'Record a human review', body: 'Write an optional analyst note and move this local demonstration into review. The resulting activity is a browser-memory interaction; it is never evidence of verification.', action: 'Open review workspace', select: 'review' },
]);
export const DEFAULT_SCENARIO = Object.freeze({ defaulted: true, collateralDecline: 0, guaranteeAvailable: true });
export function calculateWorkshopScenario(input = {}) {
  const declineValue = Number(input.collateralDecline ?? 0);
  const collateralDecline = Number.isFinite(declineValue) ? Math.min(100, Math.max(0, declineValue)) : 0;
  const defaulted = input.defaulted ?? true;
  const guaranteeAvailable = input.guaranteeAvailable ?? true;
  const obligation = 100;
  const borrowerPayment = defaulted ? 0 : obligation;
  const collateralValue = 80 * (1 - collateralDecline / 100);
  const collateralRecovery = defaulted ? Math.min(obligation, collateralValue) : 0;
  const guaranteeRecovery = defaulted && guaranteeAvailable ? Math.min(20, obligation - collateralRecovery) : 0;
  const totalRecovery = borrowerPayment + collateralRecovery + guaranteeRecovery;
  return { obligation, collateralDecline, defaulted: Boolean(defaulted), guaranteeAvailable: Boolean(guaranteeAvailable), borrowerPayment, collateralValue, collateralRecovery, guaranteeRecovery, totalRecovery, uncovered: Math.max(0, obligation - totalRecovery) };
}
export function workshopNeighbors(id, type = 'all') {
  if (!WORKSHOP_NODES.some((node) => node.id === id)) return [];
  return WORKSHOP_EDGES.filter((edge) => (type === 'all' || edge.type === type) && (edge.from === id || edge.to === id));
}
/** Shortest undirected teaching path; this is not a financial exposure algorithm. */
export function workshopPath(from, to, type = 'all') {
  const ids = new Set(WORKSHOP_NODES.map((node) => node.id));
  if (!ids.has(from) || !ids.has(to)) return null;
  const queue = [{ node: from, nodes: [from], edges: [] }];
  const seen = new Set([from]);
  while (queue.length) {
    const current = queue.shift();
    if (current.node === to) return { nodes: current.nodes, edges: current.edges };
    for (const edge of workshopNeighbors(current.node, type)) {
      const next = edge.from === current.node ? edge.to : edge.from;
      if (!seen.has(next)) { seen.add(next); queue.push({ node: next, nodes: [...current.nodes, next], edges: [...current.edges, edge.id] }); }
    }
  }
  return null;
}

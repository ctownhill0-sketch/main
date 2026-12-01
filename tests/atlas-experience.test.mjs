import test from 'node:test';
import assert from 'node:assert/strict';
import { WORKSHOP_NODES, WORKSHOP_EDGES, WORKSHOP_EVIDENCE, WORKSHOP_CLAIMS, calculateWorkshopScenario, workshopNeighbors, workshopPath } from '../content/workshop-model.mjs';
import { renderAtlasExperience, renderAtlasHero } from '../lib/atlas-experience.mjs';

test('workshop graph is internally connected and every evidence reference resolves', () => {
  const ids = new Set(WORKSHOP_NODES.map(({ id }) => id));
  const sources = new Set(WORKSHOP_EVIDENCE.map(({ id }) => id));
  assert.equal(ids.size, WORKSHOP_NODES.length);
  for (const edge of WORKSHOP_EDGES) { assert.ok(ids.has(edge.from)); assert.ok(ids.has(edge.to)); }
  for (const node of WORKSHOP_NODES) { assert.ok(workshopPath('institution', node.id)); for (const id of node.evidence) assert.ok(sources.has(id)); }
  for (const claim of WORKSHOP_CLAIMS) for (const id of claim.evidence) assert.ok(sources.has(id));
  for (const role of ['Institution', 'Fund', 'Company', 'Borrower', 'Facility', 'Loan', 'Guarantee', 'Collateral', 'Obligation', 'Evidence']) assert.ok(WORKSHOP_NODES.some((node) => node.role === role));
});

test('synthetic graph never adds records to the canonical aggregate illustrations', () => {
  assert.doesNotMatch(JSON.stringify({ WORKSHOP_NODES, WORKSHOP_EDGES, WORKSHOP_EVIDENCE, WORKSHOP_CLAIMS }), /Bramvox|Splendrel|502\.0|242\.0|260\.0|116\.0|21\.62/i);
  assert.equal(WORKSHOP_NODES.filter((node) => node.role === 'Obligation').length, 1);
  assert.match(renderAtlasExperience(), /separate from the Bramvox and Splendrel/);
});

test('scenario keeps the obligation unique and caps combined recoveries across shocks', () => {
  for (const defaulted of [true, false]) for (const guaranteeAvailable of [true, false]) for (let collateralDecline = 0; collateralDecline <= 100; collateralDecline += 5) {
    const result = calculateWorkshopScenario({ defaulted, guaranteeAvailable, collateralDecline });
    assert.ok(result.totalRecovery >= 0 && result.totalRecovery <= 100);
    assert.ok(result.guaranteeRecovery >= 0 && result.guaranteeRecovery <= 20);
    assert.equal(result.totalRecovery + result.uncovered, result.obligation);
    if (!defaulted) assert.equal(result.collateralRecovery + result.guaranteeRecovery + result.uncovered, 0);
    if (!guaranteeAvailable) assert.equal(result.guaranteeRecovery, 0);
  }
  assert.equal(calculateWorkshopScenario({ collateralDecline: 25 }).uncovered, 20);
  assert.equal(calculateWorkshopScenario({ collateralDecline: 25, guaranteeAvailable: false }).uncovered, 40);
  assert.equal(calculateWorkshopScenario({ collateralDecline: 100 }).uncovered, 80);
  assert.equal(calculateWorkshopScenario({ defaulted: false, collateralDecline: 100 }).uncovered, 0);
});

test('scenario inputs are bounded and invalid values cannot produce NaN', () => {
  assert.equal(calculateWorkshopScenario({ collateralDecline: -10 }).collateralValue, 80);
  assert.equal(calculateWorkshopScenario({ collateralDecline: 200 }).collateralValue, 0);
  for (const collateralDecline of [NaN, Infinity, 'unavailable']) assert.equal(calculateWorkshopScenario({ collateralDecline }).collateralValue, 80);
});

test('tracing honors the relationship filter and handles disconnected selections', () => {
  const path = workshopPath('institution', 'obligation');
  assert.equal(path.nodes[0], 'institution');
  assert.equal(path.nodes.at(-1), 'obligation');
  assert.equal(path.edges.length, path.nodes.length - 1);
  assert.equal(workshopPath('institution', 'obligation', 'support'), null);
  assert.deepEqual(workshopPath('institution', 'institution'), { nodes: ['institution'], edges: [] });
  assert.equal(workshopPath('not-a-record', 'obligation'), null);
  assert.deepEqual(workshopNeighbors('not-a-record'), []);
  assert.ok(workshopNeighbors('obligation', 'support').every((edge) => edge.type === 'support'));
});

test('renderers expose real controls, source-derived tour and adjacent disclosures', () => {
  const full = renderAtlasExperience(); const hero = renderAtlasHero();
  assert.equal((full.match(/data-ax-node=/g) || []).length, WORKSHOP_NODES.length);
  assert.match(full, /data-ax-list-view/); assert.match(full, /data-ax-evidence-record/); assert.match(full, /data-ax-review-action="advance"/);
  assert.match(full, /data-source-fragment="verity-product-tour"/);
  assert.match(full, /Memory only/); assert.match(full, /no market forecast/);
  assert.match(hero, /data-ax-compact="true"/); assert.match(hero, /Illustrative, local interface/);
  assert.doesNotMatch(full + hero, /onerror=|<form|fetch\(|NASDAQ|verified customer/i);
});

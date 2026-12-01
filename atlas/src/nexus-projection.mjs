/**
 * Atlas -> Nexus. Projects one verified, replayable investigation run into the
 * shared Nexus core graph (nexus/ontology.mjs). Read-only: it never writes to
 * storage, merges identities or performs arithmetic beyond re-checking that the
 * graph reconciles to the run's own counted-once total.
 */
import {
  createGraph,
  graphAsOf,
  PRIVATE_CREDIT_PROFILE,
  NexusError,
} from "../../nexus/ontology.mjs";
import { buildFinancialAnalysis } from "./intelligence.mjs";
import { fail, moneyMinor, money, date } from "./domain.mjs";

export const NEXUS_PROJECTION_VERSION = "atlas.nexus-projection/1.0.0";

const evidenceLineage = (r) => [
  {
    recordId: r.id,
    documentId: r.documentId,
    versionId: r.versionId,
    reference: r.evidence.reference,
    passageHash: r.evidence.passageHash,
  },
];

/** The caller must obtain `report` through exportRun, which rechecks current access. */
/**
 * `identityDecisions` (optional): current human entity-relationship decisions,
 * [{ leftSourceKey, rightSourceKey, decision, decisionId, recordedAt }], oldest
 * first. They are NOT part of the run snapshot; the latest per pair is projected
 * as an `identity-decision` edge and the response says so.
 */
export function projectRunToNexus(report, { asOf, identityDecisions = [] } = {}) {
  // buildFinancialAnalysis re-verifies the run reproduces exactly before anything is projected.
  const analysis = buildFinancialAnalysis(report),
    { scope, records } = report.input,
    result = report.result,
    byId = new Map(records.map((r) => [r.id, r])),
    entries = new Map(
      [...analysis.included, ...analysis.excluded].map((e) => [e.recordId, e]),
    );
  const g = createGraph({ tenantId: scope.tenantId, profile: PRIVATE_CREDIT_PROFILE });
  const runLocal = report.runId || "result-" + result.resultHash.slice(0, 40);
  const investigation = g.node("investigation", scope.investigationId);
  const run = g.node("calculation-run", runLocal, {
    attributes: {
      engineVersion: result.engineVersion,
      ontologyVersion: result.ontologyVersion,
      measure: result.measure,
      currency: result.scope.currency,
      asOf: result.scope.asOf,
      holderId: result.scope.lenderId,
      gross: result.gross,
      duplicateExclusions: result.duplicateExclusions,
      countedOnce: result.countedOnce,
      resultHash: result.resultHash,
    },
  });
  g.edge("scoped-to", run, investigation);

  // A superseded representation stops representing its position on the amendment's effective date.
  const supersededOn = new Map();
  for (const r of records)
    if (r.supersedes && byId.has(r.supersedes)) supersededOn.set(r.supersedes, r.effectiveDate);

  const firstSeen = new Map();
  const earliest = (key, date) => {
    if (!firstSeen.has(key) || date < firstSeen.get(key)) firstSeen.set(key, date);
  };
  const reviewed = records.filter((r) => r.state === "reviewed");
  for (const r of reviewed) {
    earliest("o:" + r.obligationId, r.effectiveDate);
    earliest("p:" + r.positionId, r.effectiveDate);
  }

  for (const r of records) {
    const entry = entries.get(r.id),
      lineage = evidenceLineage(r);
    const rep = g.node("source-representation", r.id, nodeOptions(r));
    const doc = g.node("source-document", r.documentId),
      version = g.node("document-version", r.versionId, {
        attributes: { documentHash: r.evidence.documentHash },
      }),
      passage = g.node("evidence-passage", r.evidence.id, {
        attributes: {
          passageHash: r.evidence.passageHash,
          reference: r.evidence.reference,
          method: r.evidence.method,
        },
      });
    g.edge("version-of", version, doc);
    g.edge("passage-in", passage, version);
    g.edge("evidenced-by", rep, passage);
    g.edge("computed-from", run, rep, {
      attributes: {
        treatment: entry.treatment,
        contribution: entry.contribution ?? null,
        basisRecordId: entry.basisRecordId ?? null,
      },
    });
    if (r.supersedes) g.edge("supersedes", rep, g.node("source-representation", r.supersedes, nodeOptions(byId.get(r.supersedes))));
    if (["reviewed", "rejected"].includes(r.state)) {
      const decision = g.node("review-decision", `${r.id}@r${r.revision}`, {
        attributes: {
          outcome: r.state === "reviewed" ? "accepted" : "rejected",
          revision: r.revision,
          actorId: r.review.actorId,
        },
      });
      g.edge("reviewed-in", rep, decision);
    }
    if (r.state !== "reviewed") continue;

    // Reviewed identity: explicit obligation and position IDs; entity IDs as supplied (unverified).
    const obligation = g.node("economic-obligation", r.obligationId, { validFrom: firstSeen.get("o:" + r.obligationId) }),
      position = g.node("holder-position", r.positionId, { validFrom: firstSeen.get("p:" + r.positionId) }),
      borrower = g.node("legal-entity", r.borrowerId, { attributes: { identityStatus: "supplied-unverified" } }),
      holder = g.node("legal-entity", r.lenderId, { attributes: { identityStatus: "supplied-unverified" } });
    g.edge("obligor-of", borrower, obligation, { lineage, validFrom: firstSeen.get("o:" + r.obligationId) });
    g.edge("holds", holder, position, { lineage, validFrom: firstSeen.get("p:" + r.positionId) });
    g.edge("position-in", position, obligation, { lineage, attributes: { participation: r.share } });
    g.edge("represents", rep, position, {
      lineage,
      validFrom: r.effectiveDate,
      validTo: supersededOn.get(r.id) ?? null,
    });
    if (entry?.facilityStatus === "reviewed")
      g.edge("within-facility", obligation, g.node("facility", entry.facilityId), { lineage });
  }

  // Latest decision per unordered pair; both identifiers stay separate nodes.
  const latest = new Map(),
    counts = new Map();
  for (const d of identityDecisions) {
    const pair = [d.leftSourceKey, d.rightSourceKey].sort().join("|");
    latest.set(pair, d);
    counts.set(pair, (counts.get(pair) || 0) + 1);
  }
  for (const [pair, d] of [...latest].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const ids = [d.leftSourceKey, d.rightSourceKey].map((key) =>
      g.node("legal-entity", key, { attributes: { identityStatus: "supplied-unverified" } }),
    ).sort();
    g.edge("identity-decision", ids[0], ids[1], {
      attributes: {
        decision: d.decision,
        decisionId: d.decisionId,
        recordedAt: d.recordedAt,
        decisionsRecorded: counts.get(pair),
      },
    });
  }
  let graph;
  try {
    graph = g.toJSON();
  } catch (error) {
    // A Nexus conflict means the reviewed facts do not form one coherent graph; surface it, never pick one.
    if (error instanceof NexusError) fail("nexus_" + error.code, error.message, error.details);
    throw error;
  }
  const counted = graph.edges
    .filter((e) => e.type === "computed-from" && e.attributes.treatment === "counted-once")
    .reduce((n, e) => n + moneyMinor(e.attributes.contribution), 0n);
  if (money(counted) !== result.countedOnce)
    fail("integrity_failure", "The Nexus projection does not reconcile to the run's counted-once total.");
  const view = asOf === undefined ? graph : graphAsOf(graph, date(asOf));
  return {
    version: NEXUS_PROJECTION_VERSION,
    baseResultHash: result.resultHash,
    reconciles: true,
    identityDecisions: {
      pairs: latest.size,
      basis:
        "Current recorded human decisions at request time, not part of the saved run snapshot. The latest decision per pair is shown; identifiers are never merged and counting is unchanged.",
    },
    counts: {
      nodes: view.nodes.length,
      edges: view.edges.length,
      byKind: tally(view.nodes, "kind"),
      byType: tally(view.edges, "type"),
    },
    boundary:
      "Read-only projection of one reproduced synthetic run. Entity identifiers are supplied and unverified; no identity is merged and Nexus performs no arithmetic.",
    graph: view,
  };
}

function nodeOptions(r) {
  // Must assert exactly the same facts the main loop asserts for that representation.
  return {
    validFrom: r.effectiveDate,
    attributes: {
      amountKind: r.amountKind,
      amount: r.amount,
      currency: r.currency,
      participation: r.share,
      effectiveDate: r.effectiveDate,
      claimState: r.state,
      revision: r.revision ?? null,
      assertedBorrowerId: r.borrowerId,
      assertedHolderId: r.lenderId,
    },
    lineage: evidenceLineage(r),
  };
}
function tally(items, key) {
  const out = {};
  for (const item of items) out[item[key]] = (out[item[key]] || 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}

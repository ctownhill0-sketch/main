/** Compare actual extracted source text by source position. No contractual or financial inference. */
import { z } from "zod";
import { sha256, fail } from "./domain.mjs";

const identifier = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const passageSchema = z.object({
  id: identifier,
  reference: z.string().regex(/^(?:page|row):[1-9][0-9]{0,6}$/),
  page: z.number().int().positive().max(50).nullable().optional(),
  text: z.string().max(20000),
  hash: hash.optional(),
  passageHash: hash.optional(),
  versionId: identifier.optional(),
  documentId: identifier.optional(),
});
const versionSchema = z.object({
  id: identifier,
  sha256: hash,
  passages: z.array(passageSchema).max(2500),
});

function normalizeVersion(input) {
  const version = versionSchema.parse(input),
    ids = new Set(),
    references = new Set(),
    documents = new Set();
  const passages = version.passages.map((p) => {
    if (ids.has(p.id) || references.has(p.reference))
      fail(
        "invalid_comparison",
        "Passage identifiers and source references must be unique within a version.",
      );
    ids.add(p.id);
    references.add(p.reference);
    if (p.versionId !== undefined && p.versionId !== version.id)
      fail(
        "invalid_comparison",
        "A passage belongs to a different source version.",
      );
    if (p.documentId !== undefined) documents.add(p.documentId);
    const actualHash = sha256(p.text),
      [kind, position] = p.reference.split(":"),
      page = kind === "page" ? Number(position) : null;
    if (
      (p.hash !== undefined && p.hash !== actualHash) ||
      (p.passageHash !== undefined && p.passageHash !== actualHash)
    )
      fail(
        "integrity_failure",
        "Passage text does not match its supplied hash.",
      );
    if (p.page !== undefined && p.page !== page)
      fail(
        "invalid_comparison",
        "Page metadata disagrees with the source reference.",
      );
    if (page !== null && page > 50)
      fail(
        "invalid_comparison",
        "Page reference exceeds the supported PDF budget.",
      );
    return {
      id: p.id,
      reference: p.reference,
      page,
      text: p.text,
      hash: actualHash,
    };
  });
  if (documents.size > 1)
    fail(
      "invalid_comparison",
      "A source version cannot span multiple documents.",
    );
  return { ...version, passages, documentId: [...documents][0] };
}

const referenceOrder = (a, b) => {
  const [ak, an] = a.split(":"),
    [bk, bn] = b.split(":");
  return ak === bk ? Number(an) - Number(bn) : ak < bk ? -1 : 1;
};
const source = (p) => (p ? { id: p.id, hash: p.hash, text: p.text } : null);

/** The caller must authorize both versions and verify each original file hash before passing its passages. */
export function compareDocumentVersions(input) {
  const { before: rawBefore, after: rawAfter } = z
    .strictObject({
      before: versionSchema,
      after: versionSchema,
    })
    .parse(input);
  const before = normalizeVersion(rawBefore),
    after = normalizeVersion(rawAfter);
  if (
    before.documentId &&
    after.documentId &&
    before.documentId !== after.documentId
  )
    fail(
      "invalid_comparison",
      "Compare versions of the same authorized document.",
    );
  const left = new Map(before.passages.map((p) => [p.reference, p])),
    right = new Map(after.passages.map((p) => [p.reference, p])),
    references = [...new Set([...left.keys(), ...right.keys()])].sort(
      referenceOrder,
    ),
    summary = { unchanged: 0, changed: 0, added: 0, removed: 0 };
  const changes = references.map((reference) => {
    const b = left.get(reference),
      a = right.get(reference),
      kind = !b
        ? "added"
        : !a
          ? "removed"
          : b.hash === a.hash
            ? "unchanged"
            : "changed";
    summary[kind]++;
    return {
      reference,
      page: (a || b).page,
      kind,
      before: source(b),
      after: source(a),
    };
  });
  if (
    before.id === after.id &&
    (before.sha256 !== after.sha256 ||
      summary.changed ||
      summary.added ||
      summary.removed)
  )
    fail(
      "integrity_failure",
      "One immutable version identifier has inconsistent source content.",
    );
  return {
    format: "atlas.document-comparison/1",
    beforeVersionId: before.id,
    afterVersionId: after.id,
    beforeSha256: before.sha256,
    afterSha256: after.sha256,
    identicalFile: before.sha256 === after.sha256,
    summary,
    changes,
    pageChanges: changes
      .filter((c) => c.page !== null && c.kind !== "unchanged")
      .map(({ page, kind, before: b, after: a }) => ({
        page,
        kind,
        beforePassageId: b?.id || null,
        afterPassageId: a?.id || null,
      })),
    basis: "extracted-text-only",
    humanReviewRequired: true,
    limitations: [
      "Comparison aligns exact row or page references; inserted rows can shift later references.",
      "File hashes describe supplied original bytes; text differences describe extraction output only.",
      "No amendment interpretation, financial change, obligation identity or legal conclusion is inferred.",
    ],
  };
}

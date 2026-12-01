/** Reference local-file connector. Parsing does not authorize a commit or establish a persistent connection. */
import { prepareImport } from "./service.mjs";
import { sha256 } from "./domain.mjs";

export const LOCAL_CONNECTOR = Object.freeze({
  id: "local-file",
  version: "atlas.local-file-connector/1",
  kind: "manual-file",
  externalService: false,
  supports: Object.freeze(["text/csv", "application/pdf"]),
  synchronization: "manual-import-only",
});

/** The calling service must authorize first and revalidate the current session before commitImport. */
export async function prepareLocalFileImport(input) {
  const prepared = await prepareImport(input);
  return {
    ...prepared,
    connector: {
      format: "atlas.connector-import/1",
      connectorId: LOCAL_CONNECTOR.id,
      connectorVersion: LOCAL_CONNECTOR.version,
      state: "prepared",
      authorization: "not-evaluated-by-parser",
      networkRequests: 0,
      source: {
        name: prepared.data.name,
        mime: prepared.data.mime,
        sha256: sha256(prepared.parsed.bytes),
        bytes: prepared.parsed.bytes.length,
      },
      mapping: {
        parser: prepared.parsed.parser,
        passageCount: prepared.parsed.passages.length,
      },
      provenance: "operator-supplied-file",
      licensing: "source-rights-not-verified",
      synchronization: "manual-import-only",
    },
  };
}

import { parse } from "csv-parse/sync";
import { z } from "zod";
import { fail, date, moneyMinor, shareUnits } from "./domain.mjs";
import { runPdfWorker } from "./pdf-worker-runner.mjs";
const identifier = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/),
  calendar = z.string().refine((v) => {
    try {
      date(v);
      return true;
    } catch {
      return false;
    }
  }, "Invalid date");
export const factSchema = z.strictObject({
  sourceKey: identifier,
  borrowerId: identifier,
  lenderId: identifier,
  amountKind: z.literal("outstanding_principal"),
  amount: z
    .string()
    .nullable()
    .refine((v) => {
      try {
        if (v !== null) moneyMinor(v);
        return true;
      } catch {
        return false;
      }
    }),
  share: z
    .string()
    .nullable()
    .refine((v) => {
      try {
        if (v !== null) shareUnits(v);
        return true;
      } catch {
        return false;
      }
    }),
  currency: z.enum(["USD", "EUR", "GBP"]),
  effectiveDate: calendar,
  obligationHint: z.string().max(120).default(""),
});
let activePdfParsers = 0;
const headers = [
  "source_key",
  "borrower_id",
  "lender_id",
  "amount_kind",
  "amount",
  "share",
  "currency",
  "effective_date",
  "obligation_hint",
];
export async function parseUpload({ name, mime, contentBase64 }) {
  if (
    typeof name !== "string" ||
    name.length > 120 ||
    !/^[A-Za-z0-9][A-Za-z0-9 ._-]*\.(?:csv|pdf)$/.test(name) ||
    name.includes("..")
  )
    fail("invalid_upload", "Use a plain .csv or .pdf file name.");
  if (
    typeof contentBase64 !== "string" ||
    contentBase64.length > 5600000 ||
    contentBase64.length % 4 !== 0 ||
    /[^A-Za-z0-9+/=]/.test(contentBase64)
  )
    fail("invalid_upload", "A bounded canonical base64 file is required.");
  const bytes = Buffer.from(contentBase64, "base64");
  if (
    !bytes.length ||
    bytes.length > 4 * 1024 * 1024 ||
    bytes.toString("base64") !== contentBase64
  )
    fail("invalid_upload", "Empty, oversized or noncanonical upload.");
  if (mime === "text/csv" && name.endsWith(".csv")) {
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      fail("invalid_upload", "CSV must be UTF-8.");
    }
    if (text.includes("\0"))
      fail("invalid_upload", "NUL bytes are not permitted.");
    let parsed;
    try {
      parsed = parse(text, {
        bom: true,
        columns: (names) => {
          if (names.join(",") !== headers.join(",")) throw Error("headers");
          return names;
        },
        raw: true,
        info: true,
        skip_empty_lines: true,
        max_record_size: 16000,
        relax_column_count: false,
        trim: false,
        on_record: (record, context) => {
          if (context.records > 2000) throw Error("row limit");
          return record;
        },
      });
    } catch {
      fail("invalid_csv", "CSV header, field count or record size is invalid.");
    }
    if (!parsed.length || parsed.length > 2000)
      fail("invalid_csv", "Supply between1and2000records.");
    const seen = new Set();
    const passages = parsed.map((row, index) => {
      const r = row.record;
      if (
        Object.values(r).some(
          (v) =>
            /^\s*[=+@-]/.test(v) ||
            /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v),
        )
      )
        fail(
          "invalid_csv",
          "Formula and control-character cells are not accepted.",
        );
      const fact = factSchema.parse({
        sourceKey: r.source_key,
        borrowerId: r.borrower_id,
        lenderId: r.lender_id,
        amountKind: r.amount_kind,
        amount: r.amount || null,
        share: r.share || null,
        currency: r.currency,
        effectiveDate: r.effective_date,
        obligationHint: r.obligation_hint,
      });
      if (seen.has(fact.sourceKey))
        fail(
          "invalid_csv",
          "Source keys must be unique within a document version.",
        );
      seen.add(fact.sourceKey);
      return {
        reference: "row:" + (index + 2),
        page: null,
        text: row.raw,
        method: "csv-parse",
        fact,
      };
    });
    return { bytes, parser: "csv-parse/7.0.3", passages };
  }
  if (
    mime === "application/pdf" &&
    name.endsWith(".pdf") &&
    bytes.subarray(0, 5).toString() === "%PDF-"
  ) {
    if (activePdfParsers >= 2)
      fail(
        "parser_busy",
        "Two PDF extractions are already running. Retry after they finish.",
      );
    activePdfParsers++;
    const output = await runPdfWorker(bytes)
      .catch(() =>
        fail(
          "invalid_pdf",
          "PDF rejected, timed out or has no extractable text. OCR is not implemented.",
        ),
      )
      .finally(() => {
        activePdfParsers--;
      });
    let data;
    try {
      data = z
        .strictObject({
          parser: z.string().min(1).max(100),
          pages: z
            .array(
              z.strictObject({
                page: z.number().int().min(1).max(50),
                text: z.string().max(20000),
              }),
            )
            .min(1)
            .max(50),
        })
        .parse(JSON.parse(output));
      if (new Set(data.pages.map((p) => p.page)).size !== data.pages.length)
        throw Error("Duplicate page");
    } catch {
      fail("invalid_pdf", "Parser returned invalid output.");
    }
    return {
      bytes,
      parser: data.parser,
      passages: data.pages
        .filter((p) => p.text)
        .map((p) => ({
          reference: "page:" + p.page,
          page: p.page,
          text: p.text,
          method: "pdfjs-text",
        })),
    };
  }
  fail(
    "invalid_upload",
    "File name, MIME and file signature must agree. Only CSV or ordinary text PDFs are supported.",
  );
}
export const inputs = { identifier, calendar };

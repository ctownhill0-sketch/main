/** Separate bounded parser process. Receives bytes only; no shell, model, external source or document instructions. */
import { getDocument, version, PDFWorker } from "pdfjs-dist/legacy/build/pdf.mjs";
let worker, task, output;
try {
  // PDF.js loads its local fake-worker engine lazily. Finish that trusted import before receiving document bytes.
  worker = new PDFWorker({ verbosity: 0 });
  await worker.promise;
  if (typeof process.send !== "function") throw Error("Readiness channel required");
  await new Promise((resolve, reject) => process.send(
    { format: "atlas.pdf-worker/1", state: "ready" },
    (error) => error ? reject(error) : resolve(),
  ));
  const chunks = [];
  let bytes = 0;
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > 4 * 1024 * 1024) throw Error("limit");
    chunks.push(chunk);
  }
  task = getDocument({
    data: new Uint8Array(Buffer.concat(chunks)),
    worker,
    isEvalSupported: false,
    useSystemFonts: false,
    disableFontFace: true,
    useWorkerFetch: false,
    disableAutoFetch: true,
    disableRange: true,
    disableStream: true,
    stopAtErrors: true,
    verbosity: 0,
  });
  const doc = await task.promise;
  if (
    doc.isPureXfa ||
    (await doc.getJSActions()) ||
    (await doc.getAttachments()) ||
    (await doc.getOpenAction())
  )
    throw Error("Active PDF features not supported");
  if (doc.numPages < 1 || doc.numPages > 50) throw Error("page limit");
  const pages = [];
  for (let page = 1; page <= doc.numPages; page++) {
    const p = await doc.getPage(page);
    if (typeof p.getJSActions === "function" && (await p.getJSActions()))
      throw Error("Active page actions not supported");
    const content = await p.getTextContent(),
      text = content.items
        .map((x) => x.str || "")
        .join(" ")
        .trim();
    if (text.length > 20000) throw Error("page text limit");
    pages.push({ page, text });
    p.cleanup();
  }
  if (!pages.some((p) => p.text))
    throw Error("No selectable text; OCR not supported");
  output = JSON.stringify({ parser: "pdfjs-dist/" + version, pages });
} catch {
  process.stderr.write("PDF extraction rejected or unavailable.\n");
  process.exitCode = 1;
} finally {
  try { await task?.destroy(); } catch { process.exitCode = 1; }
  worker?.destroy();
  if (process.connected) process.disconnect();
}
if (output && !process.exitCode) process.stdout.write(output);

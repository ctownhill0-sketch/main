/** Actual child-process protocol/termination tests, plus real PDF concurrency. No mocked clocks or parser. */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import {
  runPdfWorker, PDF_WORKER_PROTOCOL,
  PDF_BOOTSTRAP_TIMEOUT_MS, PDF_PARSE_TIMEOUT_MS,
} from "../src/pdf-worker-runner.mjs";

async function fixture(body) {
  const directory = new URL("../.local/pdf-protocol-" + randomUUID() + "/", import.meta.url);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const workerUrl = new URL("worker.mjs", directory),
    pidUrl = new URL("worker.pid", directory),
    inputUrl = new URL("input.bin", directory);
  const prelude = `import { writeFileSync } from "node:fs";
const pidPath = ${JSON.stringify(fileURLToPath(pidUrl))};
const inputPath = ${JSON.stringify(fileURLToPath(inputUrl))};
writeFileSync(pidPath, String(process.pid), { mode: 0o600, flag: "wx" });
const READY = { format: ${JSON.stringify(PDF_WORKER_PROTOCOL)}, state: "ready" };
`;
  await writeFile(workerUrl, prelude + body, { mode: 0o600, flag: "wx" });
  return { workerUrl, pidUrl, inputUrl };
}
async function assertExited(pidUrl) {
  const pid = Number(await readFile(pidUrl, "utf8"));
  assert.ok(Number.isSafeInteger(pid) && pid > 0);
  assert.throws(() => process.kill(pid, 0), (error) => error.code === "ESRCH");
}
const bytes = Buffer.from("Explicitly synthetic protocol-test bytes; not a claimed parsed PDF.");

test("Document input waits for actual readiness and trusted startup does not consume the later parse deadline", async () => {
  const f = await fixture(`
let ready = false, early = false;
const chunks = [];
process.stdin.on("data", chunk => { if (!ready) early = true; chunks.push(chunk); });
process.stdin.on("end", () => {
  process.stdout.write(JSON.stringify({ early, received: Buffer.concat(chunks).toString("base64"), execArgv: process.execArgv, envKeys: Object.keys(process.env) }));
  process.disconnect();
});
setTimeout(() => { ready = true; process.send(READY); }, 800);
`), start = performance.now(), output = JSON.parse(await runPdfWorker(bytes, {
    workerUrl: f.workerUrl, bootstrapTimeoutMs: 4000, parseTimeoutMs: 300,
  }));
  assert.equal(output.early, false);
  assert.deepEqual(Buffer.from(output.received, "base64"), bytes);
  assert.ok(performance.now() - start >= 750);
  assert.ok(output.execArgv.includes("--max-old-space-size=128"));
  assert.equal(output.envKeys.includes("HOME"), false);
  assert.equal(output.envKeys.includes("NODE_OPTIONS"), false);
  await assertExited(f.pidUrl);
});

test("Missing readiness reaches a bounded bootstrap deadline, sends no document input and reaps the child", async () => {
  const f = await fixture(`
process.stdin.on("data", chunk => writeFileSync(inputPath, chunk, { mode: 0o600 }));
setInterval(() => {}, 100);
`);
  await assert.rejects(runPdfWorker(bytes, {
    workerUrl: f.workerUrl, bootstrapTimeoutMs: 700, parseTimeoutMs: 100,
  }), (error) => error.code === "bootstrap_timeout");
  await assert.rejects(access(f.inputUrl), (error) => error.code === "ENOENT");
  await assertExited(f.pidUrl);
});

test("A ready worker receives bytes but is killed and reaped when untrusted processing exceeds its separate deadline", async () => {
  const f = await fixture(`
const chunks = [];
process.stdin.on("data", chunk => chunks.push(chunk));
process.stdin.on("end", () => writeFileSync(inputPath, Buffer.concat(chunks), { mode: 0o600 }));
process.send(READY);
setInterval(() => {}, 100);
`);
  await assert.rejects(runPdfWorker(bytes, {
    workerUrl: f.workerUrl, bootstrapTimeoutMs: 4000, parseTimeoutMs: 300,
  }), (error) => error.code === "parse_timeout");
  assert.deepEqual(await readFile(f.inputUrl), bytes);
  await assertExited(f.pidUrl);
});

test("Malformed or repeated readiness and pre-readiness stdout cannot be accepted as parser output", async () => {
  for (const mode of ["malformed", "early-output", "duplicate"]) {
    const f = await fixture(`
process.stdin.on("data", chunk => writeFileSync(inputPath, chunk, { mode: 0o600 }));
process.stdin.on("end", () => process.stdout.write('{"pretend":"result"}'));
${mode === "malformed" ? 'process.send({ ...READY, unauthorized: true });' :
  mode === "early-output" ? 'process.stdout.write("not a ready parser result");' : 'process.send(READY); process.send(READY);'}
setInterval(() => {}, 100);
`);
    await assert.rejects(runPdfWorker(bytes, {
      workerUrl: f.workerUrl, bootstrapTimeoutMs: 4000, parseTimeoutMs: 1000,
    }), (error) => error.code === "worker_protocol");
    if (mode !== "duplicate")
      await assert.rejects(access(f.inputUrl), (error) => error.code === "ENOENT");
    await assertExited(f.pidUrl);
  }
});

test("The existing output byte limit still terminates a ready child and local options cannot enlarge production deadlines", async () => {
  const f = await fixture(`
process.stdin.resume();
process.stdin.on("end", () => process.stdout.write(Buffer.alloc(1200001, 97)));
process.send(READY);
setInterval(() => {}, 100);
`);
  await assert.rejects(runPdfWorker(bytes, {
    workerUrl: f.workerUrl, bootstrapTimeoutMs: 4000, parseTimeoutMs: 1000,
  }), (error) => error.code === "output_limit");
  await assertExited(f.pidUrl);
  await assert.rejects(runPdfWorker(bytes, { bootstrapTimeoutMs: PDF_BOOTSTRAP_TIMEOUT_MS + 1 }), (error) => error.code === "invalid_worker_request");
  await assert.rejects(runPdfWorker(bytes, { parseTimeoutMs: PDF_PARSE_TIMEOUT_MS + 1 }), (error) => error.code === "invalid_worker_request");
});

test("Real PDF workers retain the two-extraction limit during bootstrap and release slots after their processes close", async () => {
  const { parseUpload } = await import("../src/ingest.mjs"),
    pdf = await readFile(new URL("../fixtures/synthetic-terms.pdf", import.meta.url)),
    upload = { name: "synthetic-readiness.pdf", mime: "application/pdf", contentBase64: pdf.toString("base64") },
    first = parseUpload(upload), second = parseUpload(upload),
    completed = Promise.allSettled([first, second]);
  await assert.rejects(parseUpload(upload), (error) => error.code === "parser_busy");
  for (const result of await completed) {
    assert.equal(result.status, "fulfilled", result.reason?.message);
    assert.equal(result.value.passages[0].page, 1);
    assert.ok(result.value.passages[0].text.includes("50000.00 USD"));
    assert.match(result.value.parser, /^pdfjs-dist\//);
  }
  const after = await parseUpload(upload);
  assert.equal(after.passages[0].reference, "page:1");
});

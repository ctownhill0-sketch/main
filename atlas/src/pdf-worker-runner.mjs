/** Two bounded phases: trusted local dependency startup, then untrusted document processing. */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export const PDF_WORKER_PROTOCOL = "atlas.pdf-worker/1";
export const PDF_BOOTSTRAP_TIMEOUT_MS = 30000;
export const PDF_PARSE_TIMEOUT_MS = 7000;
const MAX_INPUT_BYTES = 4 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1200000;

export class PdfWorkerError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "PdfWorkerError";
    this.code = code;
  }
}

/** Options are for trusted local callers/tests only; upload payloads never configure the worker or budgets. */
export async function runPdfWorker(bytes, options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options))
    throw new PdfWorkerError("invalid_worker_request", "Invalid bounded local PDF worker request.");
  const {
    workerUrl = new URL("./pdf-worker.mjs", import.meta.url),
    bootstrapTimeoutMs = PDF_BOOTSTRAP_TIMEOUT_MS,
    parseTimeoutMs = PDF_PARSE_TIMEOUT_MS,
  } = options;
  if (
    Object.keys(options).some((key) => !["workerUrl", "bootstrapTimeoutMs", "parseTimeoutMs"].includes(key)) ||
    !(workerUrl instanceof URL) || workerUrl.protocol !== "file:" ||
    !Number.isInteger(bootstrapTimeoutMs) || bootstrapTimeoutMs < 1 || bootstrapTimeoutMs > PDF_BOOTSTRAP_TIMEOUT_MS ||
    !Number.isInteger(parseTimeoutMs) || parseTimeoutMs < 1 || parseTimeoutMs > PDF_PARSE_TIMEOUT_MS ||
    !Buffer.isBuffer(bytes) || !bytes.length || bytes.length > MAX_INPUT_BYTES
  )
    throw new PdfWorkerError("invalid_worker_request", "Invalid bounded local PDF worker request.");
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--max-old-space-size=128", fileURLToPath(workerUrl)], {
      stdio: ["pipe", "pipe", "pipe", "ipc"],
      env: { PATH: process.env.PATH || "" },
    });
    let ready = false, closed = false, failure = null, parseTimer,
      outputBytes = 0;
    const chunks = [];
    const clearTimers = () => {
      clearTimeout(bootstrapTimer);
      clearTimeout(parseTimer);
    };
    const abort = (code, message) => {
      if (closed || failure) return;
      failure = new PdfWorkerError(code, message);
      clearTimers();
      child.stdin?.destroy();
      child.kill("SIGKILL");
      // Reject on close so callers do not release a concurrency slot while its child still exists.
    };
    const bootstrapTimer = setTimeout(() => abort(
      "bootstrap_timeout", "PDF dependency startup exceeded its bounded budget.",
    ), bootstrapTimeoutMs);
    child.on("message", (message) => {
      if (failure || closed) return;
      if (
        ready || !message || typeof message !== "object" || Array.isArray(message) ||
        Object.keys(message).sort().join(",") !== "format,state" ||
        message.format !== PDF_WORKER_PROTOCOL || message.state !== "ready"
      ) {
        abort("worker_protocol", "PDF worker readiness protocol failed.");
        return;
      }
      ready = true;
      clearTimeout(bootstrapTimer);
      parseTimer = setTimeout(() => abort(
        "parse_timeout", "PDF document processing exceeded its bounded budget.",
      ), parseTimeoutMs);
      // Document bytes cannot reach the child during trusted dependency startup.
      child.stdin.end(bytes);
    });
    child.stdout?.on("data", (chunk) => {
      if (failure || closed) return;
      if (!ready) {
        abort("worker_protocol", "PDF worker produced output before readiness.");
        return;
      }
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES)
        abort("output_limit", "PDF worker output exceeded its bounded budget.");
      else chunks.push(chunk);
    });
    child.stderr?.resume();
    child.stdin?.on("error", () => abort("worker_input", "PDF worker could not receive its bounded input."));
    child.on("error", () => abort("worker_failed", "PDF worker could not start."));
    child.on("disconnect", () => {
      if (!ready) abort("worker_protocol", "PDF worker closed before readiness.");
    });
    child.on("close", (code) => {
      closed = true;
      clearTimers();
      if (failure) reject(failure);
      else if (!ready) reject(new PdfWorkerError("worker_protocol", "PDF worker exited without readiness."));
      else if (code !== 0) reject(new PdfWorkerError("worker_failed", "PDF worker rejected the document."));
      else resolve(Buffer.concat(chunks).toString());
    });
  });
}

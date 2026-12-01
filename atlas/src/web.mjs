/** Explicit public UI asset allowlist; private application data never enters HTML. */
import { readFile } from "node:fs/promises";
const appRoot = new URL("../ui/", import.meta.url),
  repoRoot = new URL("../../", import.meta.url);
const assets = new Map([
  ["/ui/app.css", [new URL("app.css", appRoot), "text/css; charset=utf-8"]],
  [
    "/ui/app.js",
    [new URL("app.js", appRoot), "text/javascript; charset=utf-8"],
  ],
  [
    "/ui/symbol.svg",
    [new URL("brand/symbol-light.svg", repoRoot), "image/svg+xml"],
  ],
  [
    "/ui/wordmark.svg",
    [new URL("brand/wordmark-light.svg", repoRoot), "image/svg+xml"],
  ],
  [
    "/ui/font.woff2",
    [
      new URL(
        "site/assets/fonts.gstatic.com/s/hostgrotesk/v5/co3BmWBnlCJ3U42vbbfdwMjZpFjm.woff2",
        repoRoot,
      ),
      "font/woff2",
    ],
  ],
]);
const appRoutes = new Set([
  "overview",
  "command",
  "investigations",
  "documents",
  "entities",
  "obligations",
  "exposure",
  "evidence",
  "review",
  "reports",
  "activity",
  "settings",
]);
export function isApplicationPath(path) {
  return (
    path === "/app" ||
    (appRoutes.has(path.replace(/^\/app\//, "")) && path.startsWith("/app/"))
  );
}
export async function serveWeb(req, res, path, { authenticated }) {
  if (!["GET", "HEAD"].includes(req.method)) return false;
  let value = assets.get(path);
  if (!value && path !== "/login" && !isApplicationPath(path)) return false;
  if (isApplicationPath(path) && !authenticated) {
    res.writeHead(303, { Location: "/login" });
    res.end();
    return true;
  }
  if (path === "/login" && authenticated) {
    res.writeHead(303, { Location: "/app/overview" });
    res.end();
    return true;
  }
  if (!value)
    value = [new URL("index.html", appRoot), "text/html; charset=utf-8"];
  const bytes = await readFile(value[0]);
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  );
  res.writeHead(200, {
    "Content-Type": value[1],
    "Content-Length": bytes.length,
  });
  res.end(req.method === "HEAD" ? undefined : bytes);
  return true;
}

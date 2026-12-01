/** Separate local Atlas application; never imported into public marketing server. */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openStore, authorize, uid } from "./store.mjs";
import { createIdentity } from "./auth.mjs";
import { fromNodeHeaders } from "better-auth/node";
import { DomainError } from "./domain.mjs";
import { ZodError } from "zod";
import { serveWeb, isApplicationPath } from "./web.mjs";
import { acquireWorkspaceLock } from "./backup.mjs";
import {
  createInvestigation,
  listInvestigations,
  prepareImport,
  commitImport,
  proposeClaim,
  reviewClaim,
  snapshot,
  runCalculation,
  exportRun,
  grantAccess,
  getPassage,
  downloadOriginal,
  reviewRun,
  listPassages,
} from "./service.mjs";
import {
  initializePhase2,
  commandSnapshot,
  addFinding,
  addWorkflowFinding,
  saveInvestigationState,
  runWorkflow,
  getWorkflow,
  entityCandidates,
  resolveEntities,
  financialAnalysis,
  reportingDateHistory,
  nexusGraph,
  createScenario,
  getScenario,
  compareVersions,
  createBundle,
  getBundle,
  searchAuthorized,
} from "./phase2-service.mjs";
import { prepareLocalFileImport } from "./connector-interface.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
export async function createAtlasServer({
  directory = path.resolve(here, "../.local/workspace"),
  port = 4100,
} = {}) {
  if (!Number.isInteger(port) || (port !== 0 && (port < 1024 || port > 65535)))
    throw Error("Invalid local port");
  const release = acquireWorkspaceLock(directory);
  let domain;
  try {
    domain = openStore(directory);
    initializePhase2(domain);
  } catch (error) {
    release();
    throw error;
  }
  let origin, identity;
  const diagnosticSamples = [];
  const json = (res, status, value) => {
    if (res.atlasStarted !== undefined)
      res.setHeader(
        "Server-Timing",
        "app;dur=" + (performance.now() - res.atlasStarted).toFixed(2),
      );
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
    });
    res.end(JSON.stringify(value));
  };
  async function body(req, limit = 5700000) {
    if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || ""))
      throw new DomainError("invalid_payload", "JSON is required.");
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit)
        throw new DomainError("too_large", "Request body limit exceeded.");
      chunks.push(chunk);
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      throw new DomainError("invalid_payload", "Invalid JSON.");
    }
  }
  const server = http.createServer(async (req, res) => {
    res.atlasStarted = performance.now();
    const requestId = uid(),
      kind = req.url?.startsWith("/api/auth/")
        ? "authentication"
        : req.url?.startsWith("/api/tenants/")
          ? "scoped-api"
          : "application";
    res.setHeader("X-Request-ID", requestId);
    res.once("finish", () => {
      diagnosticSamples.push({
        requestId,
        kind,
        method: req.method,
        status: res.statusCode,
        durationMs: Number((performance.now() - res.atlasStarted).toFixed(3)),
      });
      if (diagnosticSamples.length > 200) diagnosticSamples.shift();
    });
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-Robots-Tag", "noindex,nofollow");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; object-src 'none'",
    );
    try {
      if (!identity) return json(res, 503, { error: "starting" });
      if (req.headers.host !== new URL(origin).host)
        return json(res, 421, { error: "invalid_host" });
      const url = new URL(req.url, origin);
      if (
        url.pathname.includes("%") ||
        url.pathname.includes("..") ||
        url.pathname.includes("\\")
      )
        return json(res, 404, { error: "not_found" });
      if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
        (req.headers.origin !== origin ||
          req.headers["sec-fetch-site"] === "cross-site")
      )
        return json(res, 403, { error: "invalid_origin" });
      req.headers["x-atlas-socket-ip"] = req.socket.remoteAddress;
      delete req.headers["x-forwarded-for"];
      delete req.headers["x-real-ip"];
      const pathname = url.pathname;
      if (pathname.startsWith("/api/auth/")) {
        if (!(
          (["GET"].includes(req.method) &&
            pathname === "/api/auth/get-session") ||
          (req.method === "POST" &&
            ["/api/auth/sign-in/email", "/api/auth/sign-out"].includes(
              pathname,
            ))
        ))
          return json(res, 404, { error: "not_found" });
        const beforeSignOut =
          pathname === "/api/auth/sign-out"
            ? await identity.auth.api.getSession({
                headers: fromNodeHeaders(req.headers),
              })
            : null;
        const payload =
          req.method === "POST"
            ? JSON.stringify(await body(req, 16384))
            : undefined;
        const answer = await identity.auth.handler(
          new Request(origin + pathname, {
            method: req.method,
            headers: fromNodeHeaders(req.headers),
            ...(payload ? { body: payload } : {}),
          }),
        );
        if (
          beforeSignOut &&
          answer.ok &&
          (await identity.auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
          }))
        )
          return json(res, 500, { error: "session_revocation_failed" });
        const raw = await answer.json().catch(() => null),
          safeUser = (u) =>
            u ? { id: u.id, name: u.name, email: u.email } : null;
        const safe = answer.ok
          ? pathname === "/api/auth/get-session"
            ? raw
              ? {
                  user: safeUser(raw.user),
                  session: { expiresAt: raw.session?.expiresAt },
                }
              : null
            : pathname === "/api/auth/sign-out"
              ? { success: true }
              : { authenticated: true, user: safeUser(raw?.user) }
          : {
              error:
                typeof raw?.code === "string"
                  ? raw.code
                  : "authentication_failed",
            };
        for (const [k, v] of answer.headers)
          if (!["set-cookie", "content-length", "content-type"].includes(k))
            res.setHeader(k, v);
        const cookies = answer.headers.getSetCookie();
        if (cookies.length) res.setHeader("Set-Cookie", cookies);
        return json(res, answer.status, safe);
      }
      if (pathname === "/health" && req.method === "GET")
        return json(res, 200, {
          status: "local",
          dataPolicy: "Synthetic data only",
          version: "atlas-local/0.1",
        });
      const session = await identity.auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });
      if (pathname === "/" && ["GET", "HEAD"].includes(req.method)) {
        res.writeHead(303, { Location: session ? "/app/overview" : "/login" });
        res.end();
        return;
      }
      if (
        pathname.startsWith("/ui/") ||
        pathname === "/login" ||
        isApplicationPath(pathname)
      ) {
        if (await serveWeb(req, res, pathname, { authenticated: !!session }))
          return;
        return json(res, 404, { error: "not_found" });
      }
      if (!session) return json(res, 401, { error: "unauthenticated" });
      if (pathname === "/api/tenants" && req.method === "GET")
        return json(res, 200, {
          tenants: domain
            .prepare(
              "SELECT m.tenant_id id,t.name,m.role FROM memberships m JOIN tenants t ON t.id=m.tenant_id WHERE m.user_id=? AND m.active=1",
            )
            .all(session.user.id),
        });
      const search = pathname.match(
        /^\/api\/tenants\/([A-Za-z0-9_.:-]+)\/search$/,
      );
      if (search && req.method === "GET")
        return json(
          res,
          200,
          searchAuthorized(
            domain,
            { userId: session.user.id, tenantId: search[1] },
            url.searchParams.get("q") || "",
          ),
        );
      const match = pathname.match(
        /^\/api\/tenants\/([A-Za-z0-9_.:-]+)\/investigations(?:\/([A-Za-z0-9_.:-]+))?(?:\/(.*))?$/,
      );
      if (!match) return json(res, 404, { error: "not_found" });
      const [, tenantId, invId, tail = ""] = match,
        ctx = { userId: session.user.id, tenantId };
      authorize(domain, ctx);
      const verifiedBody = async () => {
        const data = await body(req);
        const fresh = await identity.auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });
        if (!fresh || fresh.user.id !== ctx.userId)
          throw new DomainError("unauthenticated", "Sign in is required.");
        return data;
      };
      if (!invId) {
        if (req.method === "GET")
          return json(res, 200, {
            investigations: listInvestigations(domain, ctx),
          });
        if (req.method === "POST")
          return json(
            res,
            201,
            createInvestigation(domain, ctx, await verifiedBody()),
          );
      } else if (req.method === "GET" && !tail)
        return json(res, 200, snapshot(domain, ctx, invId));
      else if (req.method === "GET" && tail === "command")
        return json(res, 200, commandSnapshot(domain, ctx, invId));
      else if (req.method === "POST" && tail === "findings")
        return json(
          res,
          201,
          addFinding(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "POST" && tail === "saved-states")
        return json(
          res,
          201,
          saveInvestigationState(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "POST" && tail === "workflows")
        return json(
          res,
          201,
          runWorkflow(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "POST" && /^workflows\/[^/]+\/findings$/.test(tail))
        return json(
          res,
          201,
          addWorkflowFinding(domain, ctx, invId, tail.split("/")[1], await verifiedBody()),
        );
      else if (req.method === "GET" && /^workflows\/[^/]+$/.test(tail))
        return json(
          res,
          200,
          getWorkflow(domain, ctx, invId, tail.split("/")[1]),
        );
      else if (req.method === "GET" && tail === "entity-candidates")
        return json(res, 200, entityCandidates(domain, ctx, invId));
      else if (req.method === "POST" && tail === "entity-resolutions")
        return json(
          res,
          201,
          resolveEntities(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "GET" && /^runs\/[^/]+\/analysis$/.test(tail))
        return json(
          res,
          200,
          financialAnalysis(domain, ctx, invId, tail.split("/")[1]),
        );
      else if (req.method === "GET" && /^runs\/[^/]+\/nexus$/.test(tail))
        return json(
          res,
          200,
          nexusGraph(domain, ctx, invId, tail.split("/")[1], {
            asOf: url.searchParams.get("asOf") || undefined,
          }),
        );
      else if (req.method === "GET" && /^runs\/[^/]+\/history$/.test(tail))
        return json(
          res,
          200,
          reportingDateHistory(domain, ctx, invId, tail.split("/")[1]),
        );
      else if (req.method === "POST" && /^runs\/[^/]+\/scenarios$/.test(tail))
        return json(
          res,
          201,
          createScenario(
            domain,
            ctx,
            invId,
            tail.split("/")[1],
            await verifiedBody(),
          ),
        );
      else if (req.method === "GET" && /^scenarios\/[^/]+$/.test(tail))
        return json(
          res,
          200,
          getScenario(domain, ctx, invId, tail.split("/")[1]),
        );
      else if (req.method === "GET" && /^documents\/[^/]+\/compare$/.test(tail))
        return json(
          res,
          200,
          compareVersions(domain, ctx, invId, tail.split("/")[1], {
            before: url.searchParams.get("before"),
            after: url.searchParams.get("after"),
          }),
        );
      else if (req.method === "POST" && tail === "bundles")
        return json(
          res,
          201,
          createBundle(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "GET" && /^bundles\/[^/]+$/.test(tail)) {
        const bundle = getBundle(domain, ctx, invId, tail.split("/")[1]);
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="atlas-investigation-bundle.json"',
        );
        return json(res, 200, bundle);
      } else if (req.method === "POST" && tail === "documents") {
        authorize(domain, ctx, "import", invId);
        const prepared = await prepareLocalFileImport(await verifiedBody());
        const fresh = await identity.auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });
        if (!fresh || fresh.user.id !== ctx.userId)
          return json(res, 401, { error: "unauthenticated" });
        return json(res, 201, commitImport(domain, ctx, invId, prepared));
      } else if (req.method === "POST" && tail === "claims")
        return json(
          res,
          201,
          proposeClaim(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "POST" && /^records\/[^/]+\/review$/.test(tail))
        return json(
          res,
          200,
          reviewClaim(
            domain,
            ctx,
            invId,
            tail.split("/")[1],
            await verifiedBody(),
          ),
        );
      else if (req.method === "POST" && /^runs\/[^/]+\/review$/.test(tail))
        return json(
          res,
          201,
          reviewRun(
            domain,
            ctx,
            invId,
            tail.split("/")[1],
            await verifiedBody(),
          ),
        );
      else if (
        req.method === "GET" &&
        /^documents\/[^/]+\/versions\/[^/]+\/download$/.test(tail)
      ) {
        const bits = tail.split("/"),
          download = downloadOriginal(domain, ctx, invId, bits[1], bits[3]);
        res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
        res.writeHead(200, {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": 'attachment; filename="' + download.name + '"',
          "Content-Length": download.bytes.length,
        });
        res.end(download.bytes);
        return;
      } else if (
        req.method === "GET" &&
        /^documents\/[^/]+\/passages$/.test(tail)
      )
        return json(
          res,
          200,
          listPassages(domain, ctx, invId, tail.split("/")[1], {
            offset: Number(url.searchParams.get("offset") || 0),
            ...(url.searchParams.has("versionId")
              ? { versionId: url.searchParams.get("versionId") }
              : {}),
          }),
        );
      else if (req.method === "GET" && tail === "activity") {
        const data = snapshot(domain, ctx, invId);
        return json(res, 200, {
          activity: data.activity,
          total: data.activityTotal,
        });
      } else if (req.method === "GET" && tail === "analyst-tasks") {
        const { buildAnalystTasks } = await import("./analysts.mjs");
        // Revalidate after dynamic import before reading an authorized snapshot.
        const current = await identity.auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });
        if (!current || current.user.id !== ctx.userId)
          return json(res, 401, { error: "unauthenticated" });
        return json(
          res,
          200,
          buildAnalystTasks(
            url.searchParams.get("role") || "credit",
            snapshot(domain, ctx, invId),
          ),
        );
      } else if (req.method === "POST" && tail === "calculations") {
        const data = await verifiedBody();
        if (
          !data ||
          typeof data !== "object" ||
          Array.isArray(data) ||
          Object.keys(data).length
        )
          throw new DomainError(
            "invalid_payload",
            "Calculation inputs are loaded from reviewed server data, not supplied by a caller.",
          );
        return json(res, 201, runCalculation(domain, ctx, invId));
      } else if (req.method === "POST" && tail === "grants")
        return json(
          res,
          200,
          grantAccess(domain, ctx, invId, await verifiedBody()),
        );
      else if (req.method === "GET" && /^passages\/[^/]+$/.test(tail))
        return json(
          res,
          200,
          getPassage(domain, ctx, invId, tail.split("/")[1]),
        );
      else if (
        req.method === "GET" &&
        /^runs\/[^/]+\/(?:report|replay)$/.test(tail)
      ) {
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="atlas-investigation-report.json"',
        );
        return json(
          res,
          200,
          exportRun(domain, ctx, invId, tail.split("/")[1], {
            replay: tail.endsWith("/replay"),
          }),
        );
      }
      return json(res, 404, { error: "not_found" });
    } catch (e) {
      if (res.headersSent) {
        res.end();
        return;
      }
      if (e instanceof ZodError)
        return json(res, 400, {
          error: "invalid_payload",
          fields: e.issues.map((x) => x.path.join(".")),
        });
      if (e instanceof DomainError) {
        const status =
          {
            unauthenticated: 401,
            not_found: 404,
            forbidden: 403,
            stale_revision: 409,
            stale_snapshot: 409,
            duplicate_file: 409,
            too_large: 413,
            parser_busy: 429,
          }[e.code] || 422;
        return json(res, status, {
          error: e.code,
          message: e.message,
          details: e.details,
        });
      }
      json(res, 500, { error: "internal_error" });
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.maxHeadersCount = 50;
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, "127.0.0.1", resolve);
    });
    origin = "http://127.0.0.1:" + server.address().port;
    identity = await createIdentity(directory, origin);
  } catch (e) {
    if (server.listening) await new Promise((resolve) => server.close(resolve));
    domain.close();
    release();
    throw e;
  }
  return {
    origin,
    server,
    domain,
    identity,
    directory,
    diagnostics: () => diagnosticSamples.map((x) => ({ ...x })),
    async close() {
      await new Promise((resolve) => server.close(resolve));
      try {
        identity.close();
      } finally {
        domain.close();
        release();
      }
    },
  };
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const app = await createAtlasServer({
    directory: process.env.ATLAS_LOCAL_DIR
      ? path.resolve(process.env.ATLAS_LOCAL_DIR)
      : undefined,
    port: Number(process.env.ATLAS_PORT || 4100),
  });
  console.log(
    "Atlas local synthetic investigation API: " +
      app.origin +
      " (separate from public website; no external AI or data)",
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, async () => {
      await app.close();
      process.exit(0);
    });
}

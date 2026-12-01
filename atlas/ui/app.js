/** Atlas local application. Every private view derives from an authorized server response. */
const root = document.querySelector("#application");
const icons = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  folder: "M3 6h6l2 3h10v11H3z",
  file: "M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6",
  entity: "M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3",
  layers: "m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4",
  chart: "M4 3v17h17M8 15v-5M13 15V6M18 15v-8",
  evidence: "M10 4H4v16h16v-6M14 3h7v7M20 4l-9 9",
  review: "M9 4H4v17h16V4h-5M9 3h6v4H9zM8 14l3 3 5-7",
  report: "M5 3h10l4 4v14H5zM9 11h6M9 15h6M9 18h3",
  activity: "M3 12h4l3-7 4 14 3-7h4",
  settings:
    "M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1zM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0",
  arrow: "M5 12h14M14 7l5 5-5 5",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M18 6 6 18",
  menu: "M4 6h16M4 12h16M4 18h16",
  check: "m5 12 4 4L19 6",
  down: "M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4",
  lock: "M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0",
  refresh: "M20 7V3l-4 4M4 17v4l4-4M20 8a8 8 0 0 0-14-2M4 16a8 8 0 0 0 14 2",
  signout: "M10 4H4v16h6M10 12h11m-5-5 5 5-5 5",
  info: "M12 11v6M12 7v.1M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0",
  search: "M16 16l5 5M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0",
  clock: "M12 6v6l4 2M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0",
};
const icon = (name, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name] || icons.file}"/></svg>`;
const esc = (value = "") =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const idShort = (value) => String(value || "").slice(0, 8);
const human = (value) =>
  String(value || "")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replaceAll(".", " · ");
const decimal = (value) => {
  if (value === null || value === undefined) return "Not supplied";
  const [a, b] = String(value).split(".");
  return (
    a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b !== undefined ? "." + b : "")
  );
};
const amount = (
  value,
  currency = state.data?.investigation?.currency || "USD",
) => (value == null ? "Not supplied" : `${currency} ${decimal(value)}`);
const when = (value) => {
  if (!value) return "Not recorded";
  const d = new Date(value);
  return Number.isFinite(+d)
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(d)
    : String(value);
};
const state = {
  user: null,
  session: null,
  tenants: [],
  tenantId: null,
  investigations: [],
  invId: null,
  data: null,
  result: null,
  section: "overview",
  notice: null,
  loading: false,
  filter: "",
  statusFilter: "all",
  selectedRecord: null,
  loadToken: 0,
  scopeEpoch: 0,
  analysis: null,
  entityCandidates: null,
  inspection: {
    recordIds: [],
    documentIds: [],
    focusRecordId: null,
    query: "",
  },
  sourceFocus: null,
  sourcePassage: null,
  sourceToken: 0,
  analysisGroup: "borrowers",
  workflow: null,
  workflowToken: 0,
  taskFinding: null,
  scenario: null,
  scenarioToken: 0,
  timeline: null,
  nexus: null,
  panelTokens: { timeline: 0, nexus: 0 },
  comparison: null,
  searchToken: 0,
};
const sections = [
  ["overview", "Overview", "grid"],
  ["command", "Investigation command", "evidence"],
  ["investigations", "Investigations", "folder"],
  ["documents", "Documents", "file"],
  ["entities", "Entities", "entity"],
  ["obligations", "Obligations", "layers"],
  ["exposure", "Exposure", "chart"],
  ["evidence", "Evidence", "evidence"],
  ["review", "Review queue", "review"],
  ["reports", "Reports", "report"],
  ["activity", "Activity history", "activity"],
  ["settings", "Settings", "settings"],
];
const errors = {
  INVALID_EMAIL_OR_PASSWORD:
    "The email or password is incorrect. Check your details and try again.",
  invalid_origin:
    "The request origin was rejected. Open Atlas using its configured local address.",
  forbidden:
    "Your current role does not allow this action. Ask your local operator to review access.",
  not_found:
    "This investigation or source is unavailable with your current access. Reload your investigations.",
  unresolved_classification:
    "Calculation is blocked. Review every relevant source claim and assign explicit obligation and participation identities.",
  missing_balance:
    "A principal balance or participation is missing. Add a source-backed correction before calculating.",
  stale_revision:
    "This record changed since you opened it. Reload the review and inspect the current decision.",
  missing_evidence:
    "An actual source passage is required. Inspect a task source and choose its citation before saving a finding.",
  stale_snapshot:
    "This workflow no longer matches the current source and review basis. Preserve your note, rerun the workflow and inspect its new tasks before recording a finding.",
  invalid_quote:
    "The source quote must contain the actual numeric and date literals being proposed or corrected.",
  conflicting_obligation:
    "Reviewed sources disagree on a shared obligation. Inspect the source records and correct the classification.",
  conflicting_position:
    "The position has conflicting obligation or participation facts. Review both source representations.",
  mixed_currency:
    "This investigation includes incompatible currencies. Use separate investigations for each currency.",
  parser_busy:
    "The local PDF parser is busy. Wait for the current import, then try again.",
  invalid_pdf:
    "This PDF cannot be safely extracted. Use an ordinary selectable-text PDF without active content or attachments.",
  invalid_csv:
    "The CSV does not match the required source-register schema. Check the header, rows and field limits.",
  duplicate_file:
    "These exact source bytes already exist in an accessible document in this investigation. Inspect the existing source, or explicitly select a new version of that document.",
  conflicting_facility:
    "Reviewed source representations disagree on their facility identifier. Inspect each source and correct the explicit review before grouping exposure.",
  invalid_facility:
    "The facility identifier must appear literally in this record’s original source passage. Inspect that passage and enter its exact identifier, or leave the field blank.",
  invalid_upload:
    "Choose a valid CSV or PDF of at most 4 MiB with a plain filename.",
  too_large:
    "The request exceeds the local file limit. Choose a file of at most 4 MiB.",
  limit_exceeded:
    "This investigation reached a source-file or record limit. Start another investigation.",
  integrity_failure:
    "The saved source or calculation failed an integrity check. Do not rely on this report; inspect the local storage.",
  session_revocation_failed:
    "Sign-out could not be confirmed. The session may still be active. Retry before leaving this browser.",
  invalid_payload:
    "Some fields are invalid. Check the required values and formats.",
  overallocated_participation:
    "The distinct reviewed positions exceed 100% of one obligation. Correct the participation assignments.",
};
class StaleScope extends Error {}
const captureScope = () => ({
  tenantId: state.tenantId,
  invId: state.invId,
  epoch: state.scopeEpoch,
});
const sameScope = (s) =>
  s.tenantId === state.tenantId &&
  s.invId === state.invId &&
  s.epoch === state.scopeEpoch;
function assertScope(s) {
  if (!sameScope(s)) throw new StaleScope("The active investigation changed.");
}
function changeScope() {
  state.scopeEpoch++;
  state.sourceToken++;
  state.searchToken++;
  state.sourceFocus = null;
  state.sourcePassage = null;
  state.inspection = {
    recordIds: [],
    documentIds: [],
    focusRecordId: null,
    query: "",
  };
  state.workflow = null;
  state.taskFinding = null;
  state.workflowToken++;
  state.scenario = null;
  state.scenarioToken++;
  state.timeline = null;
  state.nexus = null;
  state.panelTokens.timeline++;
  state.panelTokens.nexus++;
  state.comparison = null;
  document.querySelectorAll("dialog").forEach((d) => d.remove());
}
class ApiError extends Error {
  constructor(status, data) {
    super(
      status === 429
        ? "Too many requests. Wait one minute, then try again."
        : errors[data?.error] ||
            data?.message ||
            "The request could not be completed. Check your inputs and try again.",
    );
    this.status = status;
    this.code = data?.error;
    this.details = data?.details || [];
  }
}
async function api(path, { method = "GET", body, download = false } = {}) {
  const requestScope = captureScope(),
    scoped = path.startsWith("/api/tenants/");
  let response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    if (scoped) assertScope(requestScope);
    throw new Error(
      "Atlas could not reach the local service. Start the server and retry.",
    );
  }
  if (scoped) assertScope(requestScope);
  if (response.status === 401 && location.pathname != "/login") {
    clearPrivate();
    location.assign("/login?reason=expired");
    throw new ApiError(401, { error: "unauthenticated" });
  }
  if (download) {
    if (!response.ok)
      throw new ApiError(
        response.status,
        await response.json().catch(() => ({})),
      );
    const blob = await response.blob();
    if (scoped) assertScope(requestScope);
    return blob;
  }
  const value = await response.json().catch(() => ({}));
  if (scoped) assertScope(requestScope);
  if (!response.ok) throw new ApiError(response.status, value);
  return value;
}
function clearPrivate() {
  changeScope();
  state.loadToken++;
  state.data = null;
  state.result = null;
  state.analysis = null;
  state.entityCandidates = null;
  state.investigations = [];
  state.tenants = [];
  state.user = null;
  root.replaceChildren();
  document.querySelectorAll("dialog").forEach((d) => d.remove());
}
const base = () =>
  `/api/tenants/${encodeURIComponent(state.tenantId)}/investigations`;
const at = () => `${base()}/${encodeURIComponent(state.invId)}`;
function link(section, inv = state.invId) {
  const q = new URLSearchParams();
  if (state.tenantId) q.set("tenant", state.tenantId);
  if (inv) q.set("inv", inv);
  return "/app/" + section + (q.size ? "?" + q : "");
}
function badge(label) {
  return `<span class="badge ${["reviewed", "unverified", "missing", "conflicting", "rejected", "complete"].includes(label) ? label : ""}"><span class="status-dot"></span>${esc(human(label))}</span>`;
}
function button(label, action, primary = false, extra = "") {
  return `<button class="button${primary ? " primary" : ""}" type="button" data-action="${esc(action)}" ${extra}>${esc(label)}${icon(action === "create" ? "plus" : "arrow", 16)}</button>`;
}
const empty = (
  title,
  body,
  cta = "Create an investigation",
  action = "create",
) =>
  `<div class="empty-state"><h2>${esc(title)}</h2><p>${esc(body)}</p>${cta ? button(cta, action, true) : ""}</div>`;
function notice() {
  if (!state.notice) return "";
  return `<div class="notice ${state.notice.error ? "error" : ""}" role="${state.notice.error ? "alert" : "status"}">${icon(state.notice.error ? "info" : "check")}<div><p>${esc(state.notice.text)}</p>${state.notice.details?.length ? `<details><summary>Inspect affected records</summary><p class="mono">${esc(JSON.stringify(state.notice.details))}</p></details>` : ""}</div><button type="button" class="icon-button" aria-label="Dismiss message" data-action="dismiss">${icon("close", 15)}</button></div>`;
}
function showNotice(text, error = false, details = []) {
  state.notice = { text, error, details };
  render();
}
function can(action) {
  const role = state.tenants.find((t) => t.id === state.tenantId)?.role;
  return (
    action === "import"
      ? ["owner", "admin", "analyst"]
      : ["owner", "admin", "analyst", "reviewer"]
  ).includes(role);
}
function login() {
  document.title = "Sign in to Atlas — STONEWARD";
  root.innerHTML = `<main class="login-layout"><section class="login-context" aria-label="STONEWARD Atlas"><a class="brand" href="/login"><img src="/ui/symbol.svg" alt="" width="24" height="24"><span>STONEWARD</span></a><div class="login-statement"><h1>A stronger basis<br>for every conclusion.</h1><p>Follow the source. Resolve the structure. Understand what counts.</p><div class="login-lines"><div><span>Source evidence</span><span>Preserved</span></div><div><span>Financial logic</span><span>Deterministic</span></div><div><span>Judgment</span><span>Human reviewed</span></div></div></div><footer>Built to endure.</footer></section><section class="login-panel"><div class="login-form-wrap"><h2>Sign in to Atlas</h2><p>Your local institutional intelligence workspace.</p><form class="login-form" data-login-form><div class="form-errors" role="alert">${new URLSearchParams(location.search).get("reason") === "expired" ? "Your session ended. Sign in again to continue." : ""}</div><label class="field">Work email<input type="email" name="email" autocomplete="username" required maxlength="254" placeholder="you@example.test"></label><label class="field">Password<span class="password-field"><input type="password" name="password" autocomplete="current-password" required maxlength="128"><button type="button" class="icon-button" data-action="show-password" aria-label="Show password" aria-pressed="false">${icon("eye")}</button></span></label><button class="button primary" type="submit">Sign in${icon("arrow", 17)}</button></form><div class="login-note">Access is provisioned by your local operator.<br>To create an account, run <code>npm run atlas:provision</code> in the project terminal. There is no public registration or password recovery.</div><p class="login-privacy">Local development · Authorized synthetic data only.<br>No external AI or financial data service is connected.</p></div></section></main>`;
}
function scope() {
  if (!state.tenants.length) return "";
  const inv = state.data?.investigation;
  return `<div class="scope-bar"><div class="scope-item"><label for="active-investigation">Investigation</label><select id="active-investigation" class="scope-select" data-case-select aria-label="Active investigation"><option value="">Select an investigation</option>${state.investigations.map((i) => `<option value="${esc(i.id)}"${state.invId === i.id ? " selected" : ""}>${esc(i.title)}</option>`).join("")}</select></div><dl class="scope-item"><dt>Holder</dt><dd>${esc(inv?.lender_id || "No scope selected")}</dd></dl><dl class="scope-item"><dt>As of</dt><dd>${esc(inv?.as_of || "—")}</dd></dl><dl class="scope-item"><dt>Measure · currency</dt><dd>${inv ? "Funded principal · " + esc(inv.currency) : "Not selected"}</dd></dl></div>`;
}
function render() {
  if (!state.user) {
    login();
    return;
  }
  document.title = `${sections.find((s) => s[0] === state.section)?.[1] || "Atlas"} — Atlas · STONEWARD`;
  const tenant = state.tenants.find((t) => t.id === state.tenantId),
    records = state.data?.records || [],
    pending = records.filter(
      (r) => !["reviewed", "rejected"].includes(r.state),
    ).length;
  root.innerHTML = `<a class="skip-link" href="#workspace-main">Skip to workspace</a><div class="app-shell"><button class="mobile-shade" data-action="close-menu" aria-label="Close navigation"></button><aside class="sidebar" id="app-navigation"><a class="brand" href="${esc(link("overview"))}" data-route><img src="/ui/symbol.svg" alt="" width="22" height="22"><span>STONEWARD</span><small>Atlas</small></a><div class="sidebar-workspace"><strong>${esc(tenant?.name || "No active organization")}</strong><span class="small">${esc(human(tenant?.role || "No membership"))} · Local workspace</span></div><nav class="nav-list" aria-label="Atlas workspace">${sections.map(([id, label, i], index) => `${id === "documents" || id === "reports" ? '<div class="nav-divider"></div>' : ""}<a class="nav-link" href="${esc(link(id))}" data-route data-nav="${id}"${state.section === id ? ' aria-current="page"' : ""}>${icon(i, 17)}<span>${label}</span>${id === "review" && pending ? `<span class="count">${pending}</span>` : ""}</a>`).join("")}</nav><div class="sidebar-footer">${badge("Synthetic data only")}<p>Evidence-backed analysis.<br>No external model connected.</p></div></aside><div class="app-column"><header class="topbar"><button class="icon-button mobile-toggle" data-action="menu" aria-controls="app-navigation" aria-expanded="false" aria-label="Open navigation">${icon("menu")}</button><div class="topbar-title">Atlas <span aria-hidden="true">/</span> <strong>${esc(sections.find((s) => s[0] === state.section)?.[1] || "Overview")}</strong></div><div class="spacer"></div>${state.tenants.length > 1 ? `<select class="tenant-select" data-tenant-select aria-label="Organization">${state.tenants.map((t) => `<option value="${esc(t.id)}"${state.tenantId === t.id ? " selected" : ""}>${esc(t.name)}</option>`).join("")}</select>` : ""}<button class="button search-trigger" type="button" data-action="global-search" aria-label="Search authorized records">${icon("search", 17)}<span>Search</span><kbd>⌘ K</kbd></button><span class="topbar-user">${esc(state.user.name)}</span><button class="icon-button" data-action="refresh" aria-label="Refresh workspace">${icon("refresh", 17)}</button><button class="icon-button" data-action="signout" aria-label="Sign out">${icon("signout", 18)}</button></header><main class="workspace-main" id="workspace-main" tabindex="-1">${pageHeading()}${notice()}${state.tenants.length ? scope() : ""}${state.loading ? '<div class="loading-block" role="status"><p>Loading authorized investigation data…</p></div>' : view()}</main></div></div>`;
}
function pageHeading() {
  const title = sections.find((s) => s[0] === state.section)?.[1] || "Overview",
    sub = {
      overview: "From source material to a reviewable financial conclusion.",
      command:
        "Follow the financial question from counted exposure to the exact source.",
      investigations:
        "Define the question. Keep the evidence and the decision together.",
      documents: "Original sources, immutable versions and extracted passages.",
      entities:
        "Supplied identifiers and their roles within this investigation.",
      obligations: "Reviewed economic obligations and holder participations.",
      exposure: "Every represented amount, exclusion and counted position.",
      evidence: "Inspect the actual source behind each material fact.",
      review: "Resolve classifications explicitly before counting exposure.",
      reports: "Immutable calculation snapshots and reproducible evidence.",
      activity: "A persistent record of investigation actions.",
      settings:
        "Your identity, organization, access and local security boundaries.",
    }[state.section];
  return `<div class="page-heading"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="actions">${can("import") && ["overview", "investigations"].includes(state.section) ? button("New investigation", "create", true) : ""}${can("import") && state.invId && state.section === "documents" ? button("Import document", "upload", true) : ""}${can("review") && state.invId && state.section === "exposure" ? `<button type="button" class="button primary" data-run-calculation>Run calculation${icon("arrow", 16)}</button>` : ""}</div></div>`;
}
function needsInvestigation() {
  return empty(
    "Select a financial question",
    "Choose an existing investigation above, or ask your local operator to create one with its holder, currency and as-of date.",
    can("import") ? "Create an investigation" : null,
    "create",
  );
}
function view() {
  if (!state.tenants.length)
    return empty(
      "No organization membership",
      "Your account has no active organization membership. Ask the local operator to provision membership before continuing.",
      null,
    );
  if (["overview", "investigations", "settings"].includes(state.section))
    return {
      overview: overview,
      investigations: investigations,
      settings: settings,
    }[state.section]();
  if (!state.data) return needsInvestigation();
  return {
    command,
    documents,
    entities,
    obligations,
    exposure,
    evidence,
    review,
    reports,
    activity,
  }[state.section]();
}
function normalizeInspection() {
  if (!state.data) return;
  const records = new Set(state.data.records.map((r) => r.id));
  const documents = new Set(state.data.documents.map((d) => d.id));
  state.inspection.recordIds = state.inspection.recordIds.filter((id) =>
    records.has(id),
  );
  state.inspection.documentIds = state.inspection.documentIds.filter((id) =>
    documents.has(id),
  );
  if (!records.has(state.inspection.focusRecordId))
    state.inspection.focusRecordId = state.inspection.recordIds[0] || null;
  if (
    state.sourceFocus?.kind === "record" &&
    !records.has(state.sourceFocus.id)
  )
    state.sourceFocus = null;
  if (!state.sourceFocus && state.inspection.focusRecordId)
    state.sourceFocus = { kind: "record", id: state.inspection.focusRecordId };
}
function command() {
  const d = state.data,
    r = state.result;
  return `<div class="command-intro"><div><h2 class="case-title">${esc(d.investigation.title)}</h2><p class="question">${esc(d.investigation.question || "No financial question was supplied when this investigation was created.")}</p></div><div class="actions">${can("import") ? button("Import source", "upload") : ""}${can("review") ? `<button class="button primary" type="button" data-run-calculation>Run calculation${icon("arrow", 16)}</button>` : ""}</div></div><div class="command-controls"><div class="saved-view-control"><label for="saved-investigation-view">Saved inspection view</label><select id="saved-investigation-view" data-saved-view-select><option value="">Choose a saved view</option>${(d.savedStates || []).map((v) => `<option value="${esc(v.id)}">${esc(v.name)}</option>`).join("")}</select><button class="button quiet" type="button" data-action="save-view">Save current view${icon("plus", 15)}</button></div><p class="small">Selections and saved views organize inspection. Calculations always use the complete authorized investigation and its defined scope.</p></div><div class="command-layout"><div class="command-analysis"><section class="command-section" aria-labelledby="command-analysis-title"><div class="section-head"><h2 id="command-analysis-title">Observed financial basis</h2>${r ? badge(state.reportCurrent === false ? "Historical inputs" : "Saved calculation") : badge("Not calculated")}</div>${commandFinancial()}${r ? `<div class="actions command-export"><button class="button" type="button" data-action="create-bundle">Export investigation bundle${icon("down", 16)}</button><button class="text-button" type="button" data-open-run="${esc(r.id)}">Full calculation trace</button><span class="small">Snapshot includes findings, actual cited passages, workflow lineage and calculation basis.</span></div>` : ""}</section>${r ? commandTimeline() + commandNexus() : ""}<section class="command-section" aria-labelledby="command-register-title"><div class="section-head"><h2 id="command-register-title">Source register</h2><span class="small" data-selection-count>${state.inspection.recordIds.length} records selected</span></div><div class="command-filter"><label class="field">Filter source records<input type="search" data-command-query value="${esc(state.inspection.query)}" maxlength="120" placeholder="Source, borrower or obligation"></label><button class="text-button" type="button" data-action="clear-inspection">Clear selection</button></div><div data-command-records>${commandRecords()}</div>${d.documents.length ? `<details class="command-disclosure"><summary>Document selection · <span data-document-selection-count>${state.inspection.documentIds.length}</span> selected</summary><div class="document-selection">${[...new Map(d.documents.map((doc) => [doc.id, doc])).values()].map((doc) => `<label class="checkbox-field"><input type="checkbox" data-select-document="${esc(doc.id)}"${state.inspection.documentIds.includes(doc.id) ? " checked" : ""}><span>${esc(doc.name)}</span><button class="text-button" type="button" data-command-document="${esc(doc.versionId)}">Inspect</button></label>`).join("")}</div></details>` : ""}</section>${commandFindings()}${commandWorkflows()}${r ? commandScenarios() : ""}${commandEntityResolution()}${commandDocumentComparison()}<section class="command-section"><div class="section-head"><h2>Investigation history</h2><a class="text-button" data-route href="${esc(link("activity"))}">All activity</a></div>${
    d.activity?.length
      ? `<ol class="command-history">${d.activity
          .slice(0, 5)
          .map(
            (a) =>
              `<li><span>${esc(human(a.action))}</span><time datetime="${esc(a.created_at)}">${esc(when(a.created_at))}</time></li>`,
          )
          .join("")}</ol>`
      : '<p class="small">Source imports, decisions, calculations and findings appear here as they are recorded.</p>'
  }</section></div><aside class="command-source" aria-labelledby="command-source-title"><div class="source-pane-heading"><h2 id="command-source-title">Source inspector</h2>${icon("evidence", 18)}</div><div data-command-source>${commandSource()}</div><button class="text-button source-return" type="button" data-action="return-analysis">Return to financial analysis</button></aside></div>`;
}
function commandFinancial() {
  const r = state.result,
    a = state.analysis;
  if (!r) {
    const pending = state.data.records.filter(
      (record) => !["reviewed", "rejected"].includes(record.state),
    ).length;
    return `<div class="command-empty"><h3>Build the basis before the conclusion.</h3><p>${state.data.records.length ? `${pending} unresolved source claims. Review economic obligation and holder-position identities, then run the deterministic calculation.` : "Import a permitted synthetic source, inspect the extracted claims and record an explicit human review."}</p><a class="button" data-route href="${esc(link(state.data.records.length ? "review" : "documents"))}">${state.data.records.length ? "Open review queue" : "Open documents"}${icon("arrow", 15)}</a></div>`;
  }
  const includedIds = (
    a?.included || r.trace.filter((t) => t.treatment === "counted-once")
  ).map((t) => t.recordId);
  const excludedIds = (
    a?.excluded || r.trace.filter((t) => t.treatment !== "counted-once")
  ).map((t) => t.recordId);
  const groups = a?.grouping?.[state.analysisGroup] || [];
  return `<dl class="command-totals"><div><dt>Counted-once funded principal</dt><dd><button class="amount-link command-total" type="button" data-command-basis="included">${esc(amount(r.countedOnce, r.scope.currency))}</button></dd></div><div><dt>All source representations</dt><dd><button class="amount-link" type="button" data-command-basis="all">${esc(amount(r.gross, r.scope.currency))}</button></dd></div><div><dt>Duplicate exclusions</dt><dd><button class="amount-link" type="button" data-command-basis="excluded">${esc(amount(r.duplicateExclusions, r.scope.currency))}</button></dd></div></dl><div class="command-basis-line"><span>${includedIds.length} counted representations</span><span>${excludedIds.length} excluded representations</span><span>${esc(r.engineVersion)}</span></div>${state.reportCurrent === false ? '<p class="inline-note">Source or review inputs changed after this saved calculation. Run a new calculation for the current accepted inputs.</p>' : ""}${
    a
      ? `<div class="analysis-group-control"><label for="analysis-group">Group counted exposure by</label><select id="analysis-group" data-analysis-group>${[
          ["borrowers", "Borrower"],
          ["obligations", "Economic obligation"],
          ["facilities", "Reviewed facility"],
          ["holders", "Source holder"],
        ]
          .map(
            ([key, label]) =>
              `<option value="${key}"${key === state.analysisGroup ? " selected" : ""}>${label}</option>`,
          )
          .join(
            "",
          )}</select></div><p class="table-scroll-hint">Scroll horizontally to inspect every column.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Financial analysis table, scroll horizontally"><table class="data-table analysis-table"><caption>Click an amount to inspect its source dependencies. Percentage denominator: ${esc(amount(a.denominator.amount, a.denominator.currency))}, this selected holder's counted-once principal.</caption><thead><tr><th>${esc({ borrowers: "Borrower source ID", obligations: "Obligation identity", facilities: "Reviewed facility", holders: "Holder source ID" }[state.analysisGroup])}</th><th class="numeric">Counted once</th><th class="numeric">Share of scope</th><th>Basis</th></tr></thead><tbody>${groups.map((g, index) => `<tr><td class="id-cell">${esc(g.id || "Unassigned facility")}<span class="small">${g.positionIds.length} positions</span></td><td class="numeric"><button class="amount-link" type="button" data-command-group="${index}">${esc(amount(g.countedOnce, a.scope.currency))}</button></td><td class="numeric amount">${g.concentrationPercent == null ? "Undefined" : esc(g.concentrationPercent) + "%"}</td><td><button class="text-button" type="button" data-command-group="${index}">${g.recordIds.length} ${g.recordIds.length === 1 ? "source" : "sources"}</button></td></tr>`).join("")}</tbody></table></div><details class="command-disclosure"><summary>Calculation scope and limitations</summary><dl class="definition"><dt>Scope</dt><dd>Holder ${esc(a.scope.lenderId)} · ${esc(a.scope.asOf)} · ${esc(a.scope.currency)}</dd><dt>Measure</dt><dd>Outstanding funded principal</dd><dt>Result fingerprint</dt><dd class="hash-text">${esc(a.baseResultHash)}</dd></dl><ul class="limitation-list">${a.limitations.map((line) => `<li>${esc(line)}</li>`).join("")}</ul><p class="small">${esc(a.rounding.concentration)}</p></details>`
      : '<p class="small">Grouping is unavailable for this calculation. Inspect the complete saved trace.</p>'
  }`;
}
// Both panels read one stored run through read-only endpoints and are bound to
// that run's id, so a newer calculation never shows an older run's lineage.
function lazyPanel(key, r) {
  const panel = state[key];
  return panel && panel.runId === r.id ? panel : null;
}
const recordLabel = (id) =>
  state.data.records.find((record) => record.id === id)?.sourceKey || idShort(id);
function commandTimeline() {
  const r = state.result,
    t = lazyPanel("timeline", r),
    value = t?.value;
  let body;
  if (!t)
    body = `<p class="small">Recalculates this saved run at every effective date in its own inputs. Amendments and later-dated records apply exactly as the engine rules say; nothing is interpolated.</p><button class="button quiet" type="button" data-load-timeline>Show reporting-date history${icon("arrow", 15)}</button>`;
  else if (t.status === "loading") body = '<p class="small" role="status">Recalculating each reporting date…</p>';
  else if (t.status === "error") body = `<p class="inline-note" role="alert">${esc(t.error)}</p><button class="button quiet" type="button" data-load-timeline>Retry${icon("arrow", 15)}</button>`;
  else
    body = `<p class="table-scroll-hint">Scroll horizontally to inspect every column.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Reporting-date history table, scroll horizontally"><table class="data-table timeline-table"><caption>Counted-once funded principal for holder ${esc(value.scope.lenderId)} in ${esc(value.scope.currency)}, recalculated at each effective date up to ${esc(value.scope.asOf)}.</caption><thead><tr><th>Effective date</th><th class="numeric">Counted once</th><th class="numeric">Change</th><th>What changed</th></tr></thead><tbody>${value.points
      .map((p) =>
        p.status === "blocked"
          ? `<tr class="timeline-blocked"><td>${esc(p.asOf)}</td><td class="numeric">${badge("Blocked")}</td><td class="numeric">—</td><td><span class="small">${esc(p.message)}</span></td></tr>`
          : `<tr><td>${esc(p.asOf)}</td><td class="numeric amount">${esc(amount(p.countedOnce, value.scope.currency))}</td><td class="numeric amount">${p.countedOnceChange == null ? "—" : esc(amount(p.countedOnceChange, value.scope.currency))}</td><td>${
              p.changes.length
                ? p.changes
                    .map(
                      (c) =>
                        `<span class="timeline-change"><button class="text-button" type="button" data-command-record="${esc(c.recordId)}">${esc(recordLabel(c.recordId))}</button> <span class="small">${esc(human(c.from || "not present"))} → ${esc(human(c.to || "not present"))}</span></span>`,
                    )
                    .join("")
                : '<span class="small">No treatment changed</span>'
            }</td></tr>`,
      )
      .join("")}</tbody></table></div><p class="small">${value.finalMatchesRun ? "The last date reproduces this saved calculation exactly." : "The last date does not reproduce this saved calculation; treat this history as unreliable."} Blocked dates are shown as blocked, never as zero.</p><details class="command-disclosure"><summary>Method and limitations</summary><p class="small">${esc(value.basis)}</p><ul class="limitation-list">${value.limitations.map((line) => `<li>${esc(line)}</li>`).join("")}</ul><p class="hash-text">History ${esc(value.historyHash)}</p></details>`;
  return `<section class="command-section" aria-labelledby="command-timeline-title"><div class="section-head"><h2 id="command-timeline-title">Reporting-date history</h2>${value ? `<span class="small">${value.points.length} ${value.points.length === 1 ? "date" : "dates"}</span>` : ""}</div>${body}</section>`;
}
function nexusModel(graph) {
  const local = (id) => id.slice(id.lastIndexOf("/") + 1),
    kindOf = (id) => id.slice(3, id.indexOf("/")),
    edges = (type) => graph.edges.filter((e) => e.type === type);
  const treatment = new Map(edges("computed-from").map((e) => [local(e.to), e.attributes.treatment]));
  const linked = new Set(edges("represents").map((e) => local(e.from)));
  const obligations = graph.nodes
    .filter((n) => n.kind === "economic-obligation")
    .map((n) => ({
      id: local(n.id),
      borrowers: edges("obligor-of").filter((e) => e.to === n.id).map((e) => local(e.from)),
      facility: edges("within-facility").filter((e) => e.from === n.id).map((e) => local(e.to))[0] || null,
      positions: edges("position-in")
        .filter((e) => e.to === n.id)
        .map((e) => ({
          id: local(e.from),
          participation: e.attributes.participation,
          holders: edges("holds").filter((h) => h.to === e.from).map((h) => local(h.from)),
          representations: edges("represents")
            .filter((x) => x.to === e.from)
            .map((x) => ({ recordId: local(x.from), validFrom: x.validFrom, validTo: x.validTo, treatment: treatment.get(local(x.from)) || null })),
        })),
    }));
  const unlinked = graph.nodes
    .filter((n) => n.kind === "source-representation" && !linked.has(local(n.id)))
    .map((n) => ({ recordId: local(n.id), state: n.attributes.claimState }));
  const decisions = edges("identity-decision").map((e) => ({
    left: local(e.from),
    right: local(e.to),
    ...e.attributes,
  }));
  return { obligations, unlinked, decisions, kindOf };
}
function commandNexus() {
  const r = state.result,
    n = lazyPanel("nexus", r),
    value = n?.value;
  let body;
  if (!n)
    body = `<p class="small">Shows each reviewed economic obligation, its borrower, holder positions and facility, and the source records that represent it, with the dates each record is in force. Read-only; no identity is merged.</p><button class="button quiet" type="button" data-load-nexus>Show Nexus relationships${icon("arrow", 15)}</button>`;
  else if (n.status === "loading") body = '<p class="small" role="status">Building the relationship graph…</p>';
  else if (n.status === "error") body = `<p class="inline-note" role="alert">${esc(n.error)}</p><button class="button quiet" type="button" data-load-nexus>Retry${icon("arrow", 15)}</button>`;
  else {
    const m = nexusModel(value.graph);
    body = `<div class="nexus-asof"><label class="field">Relationships in force on<input type="date" data-nexus-asof value="${esc(n.asOf || "")}" max="${esc(r.scope.asOf)}"></label><button class="button quiet" type="button" data-load-nexus>Rebuild${icon("arrow", 15)}</button>${n.asOf ? '<button class="text-button" type="button" data-load-nexus="all">Show all dates</button>' : ""}</div><p class="small">${n.asOf ? `As of ${esc(n.asOf)}: only records, positions and links in force on that date.` : "All dates in this saved run."} Graph: ${value.counts.nodes} nodes, ${value.counts.edges} relationships. Documents, passages and review decisions carry no effective date, so they appear on every date.</p>${
      m.obligations.length
        ? `<ol class="nexus-obligations">${m.obligations
            .map(
              (o) =>
                `<li class="nexus-obligation"><h3>${esc(o.id)}</h3><dl class="definition"><dt>Borrower</dt><dd>${esc(o.borrowers.join(", ") || "None in force")} <span class="small">supplied identifier, unverified</span></dd><dt>Facility</dt><dd>${esc(o.facility || "Not classified")}</dd></dl>${o.positions
                  .map(
                    (p) =>
                      `<div class="nexus-position"><p><strong>${esc(p.id)}</strong> <span class="small">held by ${esc(p.holders.join(", "))} · participation ${esc(p.participation)}</span></p><ul class="nexus-representations">${p.representations
                        .map(
                          (x) =>
                            `<li><button class="text-button" type="button" data-command-record="${esc(x.recordId)}">${esc(recordLabel(x.recordId))}</button> <span class="small">${esc(x.validFrom)}${x.validTo ? " until " + esc(x.validTo) : " onward"}${x.treatment ? " · " + esc(human(x.treatment)) : ""}</span></li>`,
                        )
                        .join("") || '<li class="small">No representation in force</li>'}</ul></div>`,
                  )
                  .join("")}</li>`,
            )
            .join("")}</ol>`
        : '<p class="small">No reviewed obligation is in force on this date.</p>'
    }${m.unlinked.length ? `<p class="small">Not linked to an obligation (rejected or unreviewed): ${m.unlinked.map((u) => `<button class="text-button" type="button" data-command-record="${esc(u.recordId)}">${esc(recordLabel(u.recordId))}</button>`).join(", ")}</p>` : ""}${
      m.decisions.length
        ? `<h3 class="nexus-subhead">Identity decisions</h3><ul class="nexus-decisions">${m.decisions
            .map(
              (d) =>
                `<li><span class="break">${esc(d.left)} ↔ ${esc(d.right)}</span> ${badge(d.decision)} <span class="small">${esc(when(d.recordedAt))}${d.decisionsRecorded > 1 ? ` · latest of ${d.decisionsRecorded} decisions` : ""}</span></li>`,
            )
            .join("")}</ul><p class="small">${esc(value.identityDecisions.basis)}</p>`
        : ""
    }<details class="command-disclosure"><summary>Model and limits</summary><p class="small">${esc(value.boundary)}</p><p class="hash-text">${esc(value.graph.core)} · ${esc(value.graph.profile)}<br>Graph ${esc(value.graph.graphHash)}</p></details>`;
  }
  return `<section class="command-section" aria-labelledby="command-nexus-title"><div class="section-head"><h2 id="command-nexus-title">Nexus relationships</h2></div>${body}</section>`;
}
function commandRecords() {
  const query = state.inspection.query.toLowerCase();
  const rows = state.data.records.filter((r) =>
    [r.sourceKey, r.borrowerId, r.lenderId, r.obligationId, r.state]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );
  if (!state.data.records.length)
    return '<p class="small">Imported financial claims will appear here. Source facts stay unverified until reviewed.</p>';
  return `<p class="filter-summary">${rows.length} of ${state.data.records.length} source records · selection is for inspection only</p>${rows.length ? `<p class="table-scroll-hint">Scroll horizontally to inspect every column.</p><div class="table-wrap" tabindex="0" role="region" aria-label="Source record table, scroll horizontally"><table class="data-table command-record-table"><thead><tr><th><span class="visually-hidden">Select record</span></th><th>Source representation</th><th class="numeric">Principal</th><th>Review</th></tr></thead><tbody>${rows.map((r) => `<tr${state.sourceFocus?.kind === "record" && state.sourceFocus.id === r.id ? ' class="source-active"' : ""}><td><input type="checkbox" data-select-record="${esc(r.id)}" aria-label="Select ${esc(r.sourceKey)} for inspection"${state.inspection.recordIds.includes(r.id) ? " checked" : ""}></td><td><button class="text-button source-name" type="button" data-command-record="${esc(r.id)}"${state.sourceFocus?.kind === "record" && state.sourceFocus.id === r.id ? ' aria-current="true"' : ""}>${esc(r.sourceKey)}</button><span class="small break">${esc(r.borrowerId)} · ${esc(r.obligationId || "Identity unresolved")}</span></td><td class="numeric amount"><button class="amount-link" type="button" data-command-record="${esc(r.id)}">${esc(amount(r.amount, r.currency))}</button><span class="small">Share ${esc(r.share ?? "Not supplied")}</span></td><td>${badge(r.state)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="empty-row">No source records match. Change the filter to inspect other claims.</p>'}`;
}
function commandSource() {
  if (state.sourceFocus?.loading)
    return '<div class="source-loading" role="status"><h3>Opening the authorized source</h3><p>Loading its exact extracted passage and lineage.</p></div>';
  const r =
    state.sourceFocus?.kind === "record"
      ? (state.sourceFocus.basis === "calculation"
          ? state.reportRecords?.find((x) => x.id === state.sourceFocus.id)
          : null) ||
        state.data.records.find((x) => x.id === state.sourceFocus.id)
      : null;
  const p = r?.evidence || state.sourcePassage;
  if (!p)
    return `<div class="source-empty">${icon("evidence", 28)}<h3>A figure is a route to its source.</h3><p>Select an amount, source record or document to inspect the actual passage, review history and calculation treatment here.</p></div>`;
  const doc = state.data.documents.find(
    (d) => d.versionId === (r?.versionId || p.versionId),
  );
  const t =
    r &&
    state.sourceFocus?.basis === "calculation" &&
    state.result?.trace.find((trace) => trace.recordId === r.id);
  return `<div class="source-identity"><h3>${esc(r?.sourceKey || doc?.name || "Source passage")}</h3><p>${esc(doc?.name || "Source document")} · ${esc(p.reference)}<br>${state.sourceFocus?.basis === "calculation" ? "Saved calculation input" : "Current authorized source"}</p>${badge(r?.state || "Extracted")}</div>${r ? `<details class="command-disclosure source-facts"${matchMedia("(min-width: 901px)").matches ? " open" : ""}><summary>Extracted financial facts</summary><dl class="definition"><dt>Source principal</dt><dd class="amount">${esc(amount(r.amount, r.currency))}</dd><dt>Participation</dt><dd>${esc(r.share ?? "Not supplied")}</dd><dt>Borrower source ID</dt><dd>${esc(r.borrowerId)}</dd><dt>Holder source ID</dt><dd>${esc(r.lenderId)}</dd><dt>Effective date</dt><dd>${esc(r.effectiveDate)}</dd><dt>Economic obligation</dt><dd>${esc(r.obligationId || "Unresolved")}</dd><dt>Holder position</dt><dd>${esc(r.positionId || "Unresolved")}</dd>${t ? `<dt>Saved calculation</dt><dd>${esc(human(t.treatment))}</dd><dt>Contribution</dt><dd class="amount">${esc(amount(t.contribution, r.currency))}</dd>` : ""}</dl></details>` : ""}<h3>Actual source passage</h3><pre class="source-preview">${esc(p.text)}</pre><p class="small">${esc(p.method || p.extractionMethod)} · ${esc(p.reference)}<br>Extraction is a source representation. It is not independent verification.</p><details class="command-disclosure"><summary>Source lineage and hashes</summary><dl class="definition"><dt>Document</dt><dd class="hash-text">${esc(p.documentHash || doc?.sha256 || "Not supplied")}</dd><dt>Passage</dt><dd class="hash-text">${esc(p.passageHash || p.hash || "Not supplied")}</dd><dt>Version</dt><dd>${esc(r?.versionId || p.versionId)}</dd></dl></details>${r ? `<details class="command-disclosure source-review"${matchMedia("(min-width: 901px)").matches ? " open" : ""}><summary>Human review basis</summary>${reviewHistory(r)}<div class="actions"><button class="button" type="button" data-review-record="${esc(r.id)}">${can("review") ? "Review claim" : "Inspect claim"}${icon("arrow", 15)}</button><button class="text-button" type="button" data-action="cite-focused">Select for a finding</button></div></details>` : can("import") ? `<button class="button" type="button" data-propose-passage="${esc(p.id)}">Propose a financial fact${icon("arrow", 15)}</button>` : ""}`;
}
function findingProvenance(finding) {
  const p = finding.provenance;
  if (p?.kind !== "deterministic-task-review") return "";
  const c = p.coverage;
  return `<details class="command-disclosure finding-provenance"><summary>Workflow and reviewed source basis</summary><p class="small">Human-authored note from a deterministic task. Neither the task nor this note is independent financial verification.</p><dl class="definition"><dt>Workflow role</dt><dd>${esc(human(p.role))}</dd><dt>Execution</dt><dd class="hash-text">${esc(p.jobId)}</dd><dt>Task</dt><dd class="hash-text">${esc(p.taskId)}</dd><dt>Input fingerprint</dt><dd class="hash-text">${esc(p.inputHash)}</dd><dt>Output fingerprint</dt><dd class="hash-text">${esc(p.outputHash)}</dd><dt>Versions</dt><dd>${esc(p.roleVersion)} · ${esc(p.engineVersion)}</dd></dl>${c ? `<p class="small">${c.citedRecordCount} of ${c.taskRecordCount} task records · ${c.citedPassageCount} of ${c.taskPassageCount} task passages cited. ${c.complete ? "Complete task-reference coverage." : "Selected source subset; this note does not cover every task reference."}</p>` : ""}${p.recordRevisions?.length ? `<h4>Reviewed record revisions</h4><ul class="finding-revisions">${p.recordRevisions.map((r) => `<li>${esc(state.data.records.find((record) => record.id === r.recordId)?.sourceKey || idShort(r.recordId))} · revision ${esc(r.revision)} · ${esc(human(r.state))}</li>`).join("")}</ul>` : ""}${p.evidenceReferences?.length ? `<h4>Exact passage references</h4><ul class="finding-references">${p.evidenceReferences.map((ref) => `<li><button class="text-button" type="button" data-command-passage="${esc(ref.id)}">${esc(ref.reference || "Passage")} · ${esc(idShort(ref.versionId))}</button><span class="hash-text">Passage ${esc(ref.passageHash)}<br>Document ${esc(ref.documentHash)}</span></li>`).join("")}</ul>` : ""}${p.calculation ? `<p><button class="text-button" type="button" data-open-run="${esc(p.calculation.runId)}">Inspect attached saved calculation</button></p><p class="hash-text">${esc(p.calculation.resultHash)}</p>` : '<p class="small">No financial calculation was attached to this note.</p>'}</details>`;
}
function commandFindings() {
  const findings = state.data.findings || [];
  return `<section class="command-section" aria-labelledby="findings-title"><div class="section-head"><h2 id="findings-title">Findings and open questions</h2><span class="small">${findings.length} recorded</span></div><p class="small">Human notes retain their cited source IDs. Passage links open exact source text; record links open current record state. A note does not become evidence or alter the calculation.</p>${
    findings.length
      ? `<ol class="finding-list">${[...findings]
          .reverse()
          .map(
            (f) =>
              `<li><div class="actions">${badge(f.kind)}<time class="small" datetime="${esc(f.createdAt)}">${esc(when(f.createdAt))}</time>${f.provenance?.kind === "deterministic-task-review" ? '<span class="small">Reviewed workflow task</span>' : ""}</div><p>${esc(f.text)}</p><div class="actions">${(f.recordIds || []).map((id) => `<button type="button" class="text-button" data-command-record="${esc(id)}">${esc(state.data.records.find((r) => r.id === id)?.sourceKey || idShort(id))}</button>`).join("")}${(f.passageIds || []).map((id) => `<button type="button" class="text-button" data-command-passage="${esc(id)}">Passage ${esc(idShort(id))}</button>`).join("")}</div>${findingProvenance(f)}</li>`,
          )
          .join("")}</ol>`
      : '<p class="empty-row">Record what the evidence establishes and what still needs a decision.</p>'
  }${can("review") ? `<details class="command-disclosure" id="new-finding"><summary>Record a finding or question</summary><form class="form-grid" data-finding-form><div class="form-errors field full" role="alert"></div><label class="field full">Note type<select name="kind"><option value="observation">Observation</option><option value="question">Unresolved question</option><option value="resolution">Resolution</option></select></label><label class="field full">Analyst note<textarea name="text" required minlength="8" maxlength="3000" rows="4" placeholder="Describe the source-backed finding or the question still to resolve"></textarea></label><p class="small field full" data-finding-citations>${state.inspection.recordIds.length} selected records will be cited${state.sourcePassage && state.sourceFocus?.kind !== "record" ? " with the open source passage" : ""}. Select records in the register to change the basis.</p><div class="actions"><button class="button primary" type="submit">Record note${icon("check", 16)}</button></div></form></details>` : '<p class="small">Your role permits reading findings. A review role is required to record a note.</p>'}</section>`;
}
function workflowCanRecord(job) {
  return (
    job?.status === "completed" &&
    job.currentInputMatches === true &&
    job.outputIntegrityVerified === true &&
    job.reproducedOnCurrentBasis === true
  );
}
function unverifiedWorkflow(job, error) {
  if (!job) return null;
  return {
    ...job,
    currentInputMatches: null,
    outputIntegrityVerified: error?.code === "integrity_failure" ? false : null,
    reproducedOnCurrentBasis: null,
    ...(error ? { error: { message: error.message } } : {}),
    ...(error?.code === "integrity_failure" ? { output: null } : {}),
  };
}
function retainedTaskDraft(job) {
  const draft = state.taskFinding;
  if (
    !draft ||
    draft.jobId !== job.id ||
    job.output?.tasks.some((task) => task.id === draft.taskId)
  )
    return "";
  return `<div class="task-finding-editor"><h4>Retained human draft</h4><p class="small">The saved task could not be verified, so its output and citations are unavailable. Your note is retained for copying. Reopen the workflow to verify its basis, or copy the text and discard this draft before rerunning.</p><label class="field">Your unsaved note<textarea readonly rows="4">${esc(draft.text)}</textarea></label><button class="button quiet" type="button" data-action="discard-task-finding">Discard draft</button></div>`;
}
function workflowBasis(job) {
  if (job.status !== "completed") return "";
  const current = workflowCanRecord(job);
  return `<div class="workflow-basis" data-workflow-basis><strong>${current ? "Current source and review basis" : job.currentInputMatches === false ? "Historical workflow basis" : "Workflow verification unavailable"}</strong><p class="small">${current ? "Stored output integrity and deterministic reproduction match the current authorized inputs. Inspect a task and its sources before recording your own note." : job.currentInputMatches === false ? "Source or review inputs have changed since this execution. The saved output remains historical; source links below inspect current records or exact retained passages. Rerun the workflow before recording a new finding." : "Reopen this execution to check its current source basis before recording a finding."}</p><button class="text-button" type="button" data-open-workflow="${esc(job.id)}">Refresh workflow status${icon("refresh", 15)}</button></div>`;
}
function recordPassageIds(record) {
  return [
    ...new Set(
      [
        record?.evidence?.id,
        record?.sourceEvidence?.id,
        ...(record?.supportingEvidence || []).map((p) => p.id),
      ].filter(Boolean),
    ),
  ];
}
function taskCitationSet(task, recordIds, passageIds) {
  const allowedRecords = new Set(task.recordIds),
    allowedPassages = new Set(task.evidenceIds);
  const records = [...new Set(recordIds)].filter((id) =>
    allowedRecords.has(id),
  );
  const automatic = new Set(
    records.flatMap((id) =>
      recordPassageIds(state.data.records.find((r) => r.id === id)),
    ),
  );
  const explicit = [...new Set(passageIds)].filter((id) =>
    allowedPassages.has(id),
  );
  const passages = [...new Set([...automatic, ...explicit])];
  return {
    records,
    explicit,
    automatic,
    passages,
    complete:
      records.length === allowedRecords.size &&
      [...allowedPassages].every((id) => passages.includes(id)),
  };
}
function taskPassageLabel(id) {
  const p =
    state.data.passages.find((p) => p.id === id) ||
    state.data.records
      .flatMap((r) => [
        r.evidence,
        r.sourceEvidence,
        ...(r.supportingEvidence || []),
      ])
      .find((p) => p?.id === id);
  return p
    ? `${p.reference || "Passage"} · ${idShort(p.versionId || state.data.records.find((r) => r.evidence?.id === id)?.versionId || id)}`
    : `Passage ${idShort(id)}`;
}
function taskFindingSelection(task, fromInspection = false) {
  const all = taskCitationSet(task, task.recordIds, task.evidenceIds),
    large = all.records.length > 50 || all.passages.length > 50;
  const records =
    fromInspection || large ? state.inspection.recordIds : task.recordIds;
  const focused =
    state.sourceFocus?.kind === "record"
      ? []
      : state.sourcePassage?.id
        ? [state.sourcePassage.id]
        : [];
  const selected = taskCitationSet(
    task,
    records,
    fromInspection || large ? focused : task.evidenceIds,
  );
  if (selected.records.length > 50 || selected.passages.length > 50)
    return {
      records: [],
      explicit: [],
      automatic: new Set(),
      passages: [],
      complete: false,
      large: true,
      selectionError:
        "The inspection selection would cite more than 50 passages. Select fewer source records, then use that inspection selection.",
    };
  return { ...selected, large };
}
function taskFindingSummary(task, draft) {
  const c = taskCitationSet(task, draft.recordIds, draft.passageIds);
  return `${c.records.length} of ${task.recordIds.length} task records · ${c.passages.length} of ${task.evidenceIds.length} task passages cited. ${c.complete ? "Complete task-reference coverage." : "Selected subset; other task references are not covered."}${!c.passages.length ? " Select an allowed source before recording a note." : c.passages.length > 50 ? " More than 50 passages would be cited. Select fewer records or passages." : ""}`;
}
function syncTaskFindingSubmit(form) {
  if (!form?.matches("[data-workflow-finding-form]") || !form.isConnected)
    return;
  const draft = state.taskFinding,
    job = state.workflow,
    task = job?.output?.tasks.find((item) => item.id === draft?.taskId),
    button = form.querySelector("[data-record-task-finding]");
  if (!button) return;
  const citations =
    task && draft
      ? taskCitationSet(task, draft.recordIds, draft.passageIds)
      : null;
  button.disabled =
    !draft ||
    draft.saving ||
    draft.jobId !== job?.id ||
    form.dataset.taskFindingJob !== job?.id ||
    !workflowCanRecord(job) ||
    !citations?.passages.length ||
    citations.passages.length > 50 ||
    citations.records.length > 50;
}
function taskFindingEditor(job, task) {
  const draft = state.taskFinding;
  if (!draft || draft.jobId !== job.id || draft.taskId !== task.id) return "";
  const c = taskCitationSet(task, draft.recordIds, draft.passageIds),
    large = draft.large;
  const records = large ? c.records : task.recordIds;
  const passages = large
    ? [...new Set([...c.passages])]
    : [...new Set([...task.evidenceIds, ...c.automatic])];
  const enabled =
    workflowCanRecord(job) &&
    c.records.length <= 50 &&
    c.passages.length > 0 &&
    c.passages.length <= 50;
  return `<div class="task-finding-editor" data-task-finding-container><h4 tabindex="-1">Record your finding from this task</h4><p class="small">Write your own observation, question or resolution after inspecting the source. Saving records a human note and its workflow lineage; it does not accept financial claims or change exposure.</p>${!workflowCanRecord(job) ? '<p class="inline-note" role="status">This task no longer has a verified current basis. Your draft is retained below. Copy anything you need, then discard the draft and rerun the workflow.</p>' : ""}<form class="task-finding-form" data-workflow-finding-form data-task-finding-job="${esc(job.id)}"><div class="form-errors" role="alert"></div><fieldset class="form-grid" data-task-finding-fields${draft.saving ? " disabled" : ""}><label class="field full">Note type<select name="kind">${[
    ["observation", "Observation"],
    ["question", "Unresolved question"],
    ["resolution", "Resolution"],
  ]
    .map(
      ([value, label]) =>
        `<option value="${value}"${draft.kind === value ? " selected" : ""}>${label}</option>`,
    )
    .join(
      "",
    )}</select></label><label class="field full">Your analytical note<textarea name="text" required minlength="8" maxlength="3000" rows="4" placeholder="State the source-backed finding or the question still to resolve">${esc(draft.text)}</textarea></label><div class="field full task-citations"><h5>Review the citations</h5>${draft.selectionError ? `<p class="inline-note">${esc(draft.selectionError)}</p>` : ""}<p class="small">${large ? "This task exceeds the note's citation budget. Select a bounded subset in the source register or inspect an allowed passage, then use that inspection selection below. No references were silently truncated." : "The task's references are selected below. Review the choices before recording the note. A selected record's source passages are always included."}</p><button class="text-button" type="button" data-action="task-finding-inspection">Use current inspection selection</button><p class="small" id="task-finding-coverage" data-task-citation-summary role="status" aria-live="polite">${esc(taskFindingSummary(task, draft))}</p>${
    records.length
      ? `<fieldset class="task-citation-options"><legend>Source records</legend>${records
          .map((id) => {
            const r = state.data.records.find((r) => r.id === id);
            return `<div class="task-citation-row"><label class="checkbox-field"><input type="checkbox" name="recordIds" value="${esc(id)}"${c.records.includes(id) ? " checked" : ""} aria-describedby="task-finding-coverage"><span>${esc(r?.sourceKey || idShort(id))}<small>Revision ${esc(r?.revision ?? "Unavailable")} · ${esc(human(r?.state || "Unavailable"))}</small></span></label><button class="text-button" type="button" data-command-record="${esc(id)}">Inspect current record</button></div>`;
          })
          .join("")}</fieldset>`
      : ""
  }${passages.length ? `<fieldset class="task-citation-options"><legend>Exact source passages</legend>${passages.map((id) => `<div class="task-citation-row"><label class="checkbox-field"><input type="checkbox" name="passageIds" value="${esc(id)}"${c.passages.includes(id) ? " checked" : ""}${c.automatic.has(id) ? " disabled" : ""} aria-describedby="task-finding-coverage"><span>${esc(taskPassageLabel(id))}<small data-task-auto-citation="${esc(id)}">${c.automatic.has(id) ? "Included with selected record" : "Optional task passage"}</small></span></label><button class="text-button" type="button" data-command-passage="${esc(id)}">Inspect exact passage</button></div>`).join("")}</fieldset>` : '<p class="small">No task source is currently selected. Inspect an allowed source, then use the current inspection selection.</p>'}</div>${draft.calculation ? `<label class="checkbox-field field full task-calculation-choice"><input type="checkbox" name="attachCalculation"${draft.attachCalculation ? " checked" : ""}><span>Attach saved calculation ${esc(idShort(draft.calculation.id))}<small>${esc(amount(draft.calculation.countedOnce, draft.calculation.currency))} · ${esc(idShort(draft.calculation.resultHash))}. This is a reference, not financial approval.</small></span></label>` : '<p class="small field full">No current saved calculation was available when this draft opened. Source review can still be recorded without a financial result.</p>'}<div class="actions field full"><button class="button primary" type="submit" data-record-task-finding${enabled ? "" : " disabled"}>Record human finding${icon("check", 16)}</button><button class="button quiet" type="button" data-action="discard-task-finding">Discard draft</button></div></fieldset></form></div>`;
}
function commandWorkflows() {
  const jobs = state.data.workflowJobs || [],
    job = state.workflow,
    output = job?.output;
  return `<section class="command-section"><details class="command-disclosure"${job ? " open" : ""}><summary>Analyst workflows · ${jobs.length} saved executions</summary><p class="small">Run a deterministic source-review workflow. No language model is connected; every task requires human judgment.</p>${
    can("review")
      ? `<form class="workflow-form" data-workflow-form><div class="form-errors" role="alert"></div><label class="field">Workflow role<select name="role">${[
          ["credit", "Credit Analyst"],
          ["document", "Document Analyst"],
          ["risk", "Risk Analyst"],
        ]
          .map(
            ([value, label]) =>
              `<option value="${value}"${job?.role === value ? " selected" : ""}>${label}</option>`,
          )
          .join(
            "",
          )}</select></label><button class="button" type="submit">Run workflow${icon("arrow", 15)}</button></form>`
      : ""
  }${
    jobs.length
      ? `<div class="workflow-history">${[...jobs]
          .reverse()
          .map(
            (j) =>
              `<button class="text-button" type="button" data-open-workflow="${esc(j.id)}">${esc(human(j.role))} · ${esc(when(j.createdAt))} · ${esc(human(j.status))}</button>`,
          )
          .join("")}</div>`
      : '<p class="small">No workflow execution has been saved yet.</p>'
  }${job ? `<div class="workflow-output"><h3 id="workflow-output-title" tabindex="-1">${esc(output?.name || human(job.role) + " workflow")}</h3>${badge(job.status || "complete")}${job.error ? `<p role="alert">${esc(job.error.message || job.error)}</p>` : ""}${job.execution ? `<p class="small">Deterministic execution · ${esc(Number.isFinite(job.execution.durationMs) ? job.execution.durationMs.toFixed(1) : job.execution.durationMs)} ms · ${esc(job.execution.externalRequests)} external requests. Human review is required.</p>` : ""}${workflowBasis(job)}${output ? `<p class="small">${esc(output.totalTasks)} ${output.totalTasks === 1 ? "task" : "tasks"}${output.truncated ? " · bounded output; more tasks exist" : ""}. ${esc(output.boundary)}</p><ol class="workflow-tasks">${output.tasks.map((task) => `<li data-workflow-task="${esc(task.id)}"><strong>${esc(task.title)}</strong><p>${esc(task.detail)}</p><p class="small">Source links inspect current record state or exact retained passages.</p><div class="actions">${task.recordIds.map((id) => `<button class="text-button" type="button" data-command-record="${esc(id)}">${esc(state.data.records.find((r) => r.id === id)?.sourceKey || idShort(id))}</button>`).join("")}${task.evidenceIds.map((id) => `<button class="text-button" type="button" data-command-passage="${esc(id)}">Inspect passage</button>`).join("")}<a class="text-button" data-route href="${esc(link(task.action))}">Open ${esc(human(task.action))}</a>${can("review") && (task.recordIds.length || task.evidenceIds.length) ? `<button class="button small-button" type="button" data-task-finding="${esc(task.id)}" data-task-finding-job="${esc(job.id)}"${workflowCanRecord(job) ? "" : " disabled"}>Record finding${icon("plus", 15)}</button>` : ""}</div>${taskFindingEditor(job, task)}</li>`).join("")}</ol>` : ""}${retainedTaskDraft(job)}</div>` : ""}</details></section>`;
}
function scenarioResult(s) {
  const result = s?.result || s;
  if (!result?.observed || !result?.assumed) return "";
  return `<div class="scenario-output"><h3>Saved hypothetical result</h3>${result.id ? `<p class="small">Scenario ${esc(idShort(result.id))} · ${esc(when(result.createdAt))}. Form edits do not change this saved result.</p>` : ""}${badge("Assumption · not observed")}<p>${esc(result.assumption.reason)}</p><dl class="definition"><dt>Obligation</dt><dd>${esc(result.assumption.obligationId)}</dd><dt>Balance multiplier</dt><dd>${esc(result.assumption.balanceMultiplier)}</dd><dt>Observed counted once</dt><dd class="amount">${esc(amount(result.observed.countedOnce, result.scope.currency))}</dd><dt>Hypothetical counted once</dt><dd class="amount">${esc(amount(result.assumed.countedOnce, result.scope.currency))}</dd><dt>Hypothetical change</dt><dd class="amount">${esc(amount(result.delta.countedOnce, result.scope.currency))}</dd></dl><p class="small">${esc(result.boundary)}</p><details class="command-disclosure"><summary>Assumed records and inherited source basis</summary>${result.changes.map((change) => `<div class="scenario-change"><button class="text-button" type="button" data-command-record="${esc(change.recordId)}">${esc(state.data.records.find((r) => r.id === change.recordId)?.sourceKey || idShort(change.recordId))}</button><p class="small">Observed ${esc(amount(change.observedAmount, result.scope.currency))} → hypothetical ${esc(amount(change.assumedAmount, result.scope.currency))}. Source supports the observed amount only.</p></div>`).join("")}<p class="hash-text">Base result ${esc(result.baseResultHash)}<br>Scenario ${esc(result.scenarioHash)}</p></details></div>`;
}
function commandScenarios() {
  const r = state.result,
    scenarios = state.data.scenarios || [];
  const obligations = [
    ...new Set(
      r.trace
        .filter((t) =>
          ["counted-once", "duplicate-representation"].includes(t.treatment),
        )
        .map((t) => t.obligationId),
    ),
  ];
  return `<section class="command-section"><details class="command-disclosure"${state.scenario ? " open" : ""}><summary>Hypothetical principal scenario · ${scenarios.length} saved</summary><p class="small">Apply an explicit balance multiplier to one reviewed obligation in the selected historical calculation. The observed result above remains the source-based conclusion.</p>${can("review") && obligations.length ? `<form class="form-grid" data-scenario-form><div class="form-errors field full" role="alert"></div><label class="field full">Historical obligation<select name="obligationId">${obligations.map((id) => `<option value="${esc(id)}">${esc(id)}</option>`).join("")}</select></label><label class="field full">Hypothetical principal multiplier<input name="balanceMultiplier" required inputmode="decimal" pattern="(?:[01](?:\\.[0-9]{1,6})?|2(?:\\.0{1,6})?)" value="0.900000"><span class="help">A decimal from 0 to 2, with at most six decimal places. 0.900000 assumes 90% of the observed principal.</span></label><label class="field full">Assumption and purpose<textarea name="reason" required minlength="8" maxlength="2000" rows="3" placeholder="Explain this hypothetical change and what it tests"></textarea></label><p class="small field full">Base ${esc(idShort(r.resultHash))} · ${esc(r.scope.asOf)} · ${esc(r.scope.currency)}. No prediction, probability or loss model.</p><div class="actions"><button class="button" type="submit">Calculate hypothetical${icon("arrow", 15)}</button></div></form>` : ""}${
    scenarios.length
      ? `<div class="workflow-history">${[...scenarios]
          .reverse()
          .map(
            (s) =>
              `<button class="text-button" type="button" data-open-scenario="${esc(s.id)}">Scenario ${esc(idShort(s.id))} · ${esc(when(s.createdAt))}</button>`,
          )
          .join("")}</div>`
      : ""
  }${scenarioResult(state.scenario)}</details></section>`;
}
function commandEntityResolution() {
  const candidates = state.entityCandidates?.candidates || [],
    resolutions = state.data.entityResolutions || [];
  if (!candidates.length && !resolutions.length) return "";
  return `<section class="command-section"><details class="command-disclosure"><summary>Source-identity review · ${candidates.length} candidate groups</summary><p class="small">These are source identifiers, not verified legal identities. Explicit relationship decisions do not merge IDs or change financial counting.</p>${candidates.map((candidate) => `<div class="entity-candidate"><h3>${esc(candidate.sourceKeys.join(" / "))}</h3><p class="small">${esc(candidate.reason)}</p><div class="actions">${candidate.evidenceIds.map((id) => `<button type="button" class="text-button" data-command-passage="${esc(id)}">Inspect source ${esc(idShort(id))}</button>`).join("")}</div>${can("review") ? `<form class="form-grid" data-entity-resolution-form><div class="form-errors field full" role="alert"></div><label class="field">Left source identity<select name="leftEntityId">${candidate.entityIds.map((id, index) => `<option value="${esc(id)}">${esc(candidate.sourceKeys[index])}</option>`).join("")}</select></label><label class="field">Right source identity<select name="rightEntityId">${candidate.entityIds.map((id, index) => `<option value="${esc(id)}"${index === 1 ? " selected" : ""}>${esc(candidate.sourceKeys[index])}</option>`).join("")}</select></label><label class="field full">Relationship decision<select name="decision"><option value="unresolved">Unresolved</option><option value="same-entity">Same source entity</option><option value="distinct">Distinct entities</option></select></label><label class="field full">Source basis and reason<textarea name="reason" required minlength="8" maxlength="2000" rows="3"></textarea></label><div class="actions"><button class="button" type="submit">Record relationship${icon("check", 15)}</button></div></form>` : ""}</div>`).join("")}${resolutions.length ? `<h3>Recorded relationship decisions</h3><ol class="review-history">${resolutions.map((decision) => `<li><strong>${esc(human(decision.decision))}</strong><p>${esc(decision.reason)}</p><p>${esc(when(decision.createdAt))}</p></li>`).join("")}</ol>` : ""}</details></section>`;
}
function commandDocumentComparison() {
  const grouped = [
    ...new Map(
      state.data.documents.map((d) => [
        d.id,
        state.data.documents.filter((doc) => doc.id === d.id),
      ]),
    ).values(),
  ].filter((versions) => versions.length > 1);
  if (!grouped.length) return "";
  const versions = grouped.flat(),
    result = state.comparison;
  return `<section class="command-section"><details class="command-disclosure"${result ? " open" : ""}><summary>Compare document versions</summary><p class="small">Compare the actual extracted text at matching row or page references. Text changes require review; no legal or financial interpretation is inferred.</p><form class="form-grid" data-compare-form><div class="form-errors field full" role="alert"></div><label class="field">Before version<select name="before">${versions.map((d) => `<option value="${esc(d.versionId)}">${esc(d.name)} · v${esc(d.version_no)}</option>`).join("")}</select></label><label class="field">After version<select name="after">${versions
    .filter(
      (d) => d.id === versions[0].id && d.versionId !== versions[0].versionId,
    )
    .map(
      (d) =>
        `<option value="${esc(d.versionId)}">${esc(d.name)} · v${esc(d.version_no)}</option>`,
    )
    .join(
      "",
    )}</select></label><div class="actions"><button class="button" type="submit">Compare extracted text${icon("arrow", 15)}</button></div></form>${
    result
      ? `<div class="comparison-output"><h3>Extracted-text comparison</h3><p class="small">${result.summary.changed} changed · ${result.summary.added} added · ${result.summary.removed} removed · ${result.summary.unchanged} unchanged references.</p>${
          result.changes
            .filter((c) => c.kind !== "unchanged")
            .map(
              (c) =>
                `<div class="comparison-change"><h3>${esc(c.reference)} · ${esc(c.kind)}</h3><div class="comparison-columns"><div><strong class="small">Before</strong><pre class="source-preview">${esc(c.before?.text || "No passage at this reference")}</pre>${c.before ? `<button class="text-button" type="button" data-command-passage="${esc(c.before.id)}">Inspect before source</button>` : ""}</div><div><strong class="small">After</strong><pre class="source-preview">${esc(c.after?.text || "No passage at this reference")}</pre>${c.after ? `<button class="text-button" type="button" data-command-passage="${esc(c.after.id)}">Inspect after source</button>` : ""}</div></div></div>`,
            )
            .join("") ||
          "<p>No extracted-text difference at matching references.</p>"
        }<ul class="limitation-list">${result.limitations.map((line) => `<li>${esc(line)}</li>`).join("")}</ul></div>`
      : ""
  }</details></section>`;
}
function updateSourcePane({ focus = false } = {}) {
  const source = document.querySelector("[data-command-source]");
  if (source) source.innerHTML = commandSource();
  const records = document.querySelector("[data-command-records]");
  if (records) records.innerHTML = commandRecords();
  const citations = document.querySelector("[data-finding-citations]");
  if (citations)
    citations.textContent =
      state.inspection.recordIds.length +
      " selected records will be cited" +
      (state.sourcePassage && state.sourceFocus?.kind !== "record"
        ? " with the open source passage"
        : "") +
      ". Select records in the register to change the basis.";
  if (focus) {
    const heading = document.querySelector("#command-source-title");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    if (matchMedia("(max-width: 900px)").matches)
      heading?.scrollIntoView({ block: "start" });
  }
}
function focusCommandRecord(id, { focus = true, basis = "current" } = {}) {
  if (!state.data.records.some((r) => r.id === id))
    throw new Error(
      "This record is not available in the current authorized investigation.",
    );
  state.sourceToken++;
  state.sourceFocus = { kind: "record", id, basis };
  state.sourcePassage = null;
  state.inspection.focusRecordId = id;
  updateSourcePane({ focus });
}
async function focusCommandPassage(id) {
  const scope = captureScope(),
    token = ++state.sourceToken;
  state.sourceFocus = { kind: "passage", id, loading: true };
  state.sourcePassage = null;
  updateSourcePane();
  try {
    const passage = await api(at() + "/passages/" + encodeURIComponent(id));
    assertScope(scope);
    if (token !== state.sourceToken) return;
    state.sourceFocus = { kind: "passage", id };
    state.sourcePassage = passage;
    updateSourcePane({ focus: true });
  } catch (error) {
    if (!sameScope(scope) || token !== state.sourceToken) return;
    state.sourceFocus = null;
    updateSourcePane();
    throw error;
  }
}
async function focusCommandDocument(versionId) {
  const doc = state.data.documents.find((d) => d.versionId === versionId);
  if (!doc) throw new Error("This document version is unavailable.");
  const scope = captureScope(),
    token = ++state.sourceToken;
  state.sourceFocus = { kind: "document", id: versionId, loading: true };
  state.sourcePassage = null;
  updateSourcePane();
  try {
    const result = await api(
      at() +
        "/documents/" +
        encodeURIComponent(doc.id) +
        "/passages?offset=0&versionId=" +
        encodeURIComponent(versionId),
    );
    assertScope(scope);
    if (token !== state.sourceToken) return;
    const passage = (result.passages || result.items || []).find(
      (p) => p.versionId === versionId,
    );
    state.sourceFocus = passage ? { kind: "passage", id: passage.id } : null;
    state.sourcePassage = passage || null;
    updateSourcePane({ focus: true });
  } catch (error) {
    if (!sameScope(scope) || token !== state.sourceToken) return;
    state.sourceFocus = null;
    updateSourcePane();
    throw error;
  }
}
function openGlobalSearch() {
  const dialog = showDialog(
    "Search authorized records",
    "Search this organization across accessible investigations, sources, records and evidence.",
    `<form class="global-search-form" data-global-search-form><div class="form-errors" role="alert"></div><label class="field">Search phrase<input type="search" name="query" required minlength="2" maxlength="120" placeholder="Source identifier, borrower or passage text" autocomplete="off"></label><button class="button primary" type="submit">Search${icon("search", 16)}</button></form><div data-global-search-results aria-live="polite"><p class="small">Enter at least two characters. Results always follow your current source permissions.</p></div>`,
  );
  dialog.classList.add("search-dialog");
  dialog.querySelector("input")?.focus();
}
async function handleCommandForm(name, data, form, scope) {
  if (name === "workflow-finding") {
    const draft = state.taskFinding,
      job = state.workflow;
    if (
      !draft ||
      !job ||
      draft.jobId !== job.id ||
      form.dataset.taskFindingJob !== job.id
    )
      throw new Error(
        "This finding draft no longer belongs to the open workflow. Reopen the task.",
      );
    if (!workflowCanRecord(job))
      throw new Error(
        "Rerun this workflow against the current source and review basis before recording a finding.",
      );
    const task = job.output.tasks.find((task) => task.id === draft.taskId);
    if (!task)
      throw new Error("The selected task is unavailable. Reopen the workflow.");
    const recordIds = data.getAll("recordIds"),
      passageIds = data.getAll("passageIds");
    const selected = taskCitationSet(task, recordIds, passageIds);
    if (selected.records.length > 50 || selected.passages.length > 50)
      throw new Error(
        "A note can cite at most 50 records and 50 passages. Select fewer source references.",
      );
    if (!selected.passages.length)
      throw new Error(
        "Select an actual task source before recording a finding.",
      );
    const fields = form.querySelector("[data-task-finding-fields]");
    draft.saving = true;
    fields.disabled = true;
    try {
      await api(
        at() + "/workflows/" + encodeURIComponent(job.id) + "/findings",
        {
          method: "POST",
          body: {
            taskId: task.id,
            expectedInputHash: draft.expectedInputHash,
            expectedOutputHash: draft.expectedOutputHash,
            kind: data.get("kind"),
            text: String(data.get("text")).trim(),
            recordIds,
            passageIds,
            ...(data.get("attachCalculation") && draft.calculation
              ? { runId: draft.calculation.id }
              : {}),
          },
        },
      );
      assertScope(scope);
      state.taskFinding = null;
      state.notice = {
        text: "Human finding recorded with its exact task, source revisions and evidence references. Financial claims and exposure were not changed.",
      };
      await load();
      assertScope(scope);
      const heading = document.querySelector("#findings-title");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus();
    } catch (error) {
      assertScope(scope);
      if (
        state.workflow?.id === job.id &&
        (error.code === "stale_snapshot" || error.code === "integrity_failure")
      ) {
        if (error.code === "integrity_failure") {
          state.workflow = unverifiedWorkflow(job, error);
          render();
        } else {
          job.currentInputMatches = false;
          job.reproducedOnCurrentBasis = false;
          state.workflow = job;
          const basis = document.querySelector("[data-workflow-basis]");
          if (basis) basis.outerHTML = workflowBasis(job);
          document.querySelectorAll("[data-task-finding]").forEach((button) => {
            button.disabled = true;
          });
        }
      }
      throw error;
    } finally {
      draft.saving = false;
      if (fields.isConnected) fields.disabled = false;
      syncTaskFindingSubmit(form);
    }
    return true;
  }

  if (name === "global-search") {
    const query = String(data.get("query")).trim(),
      token = ++state.searchToken;
    if (query.length < 2)
      throw new Error("Enter at least two characters to search.");
    const result = await api(
      `/api/tenants/${encodeURIComponent(state.tenantId)}/search?q=${encodeURIComponent(query)}`,
    );
    assertScope(scope);
    if (token !== state.searchToken || !form.isConnected) return true;
    const results = form
      .closest("dialog")
      .querySelector("[data-global-search-results]");
    results.innerHTML = `<p class="small">${result.matches.length} matches${result.hasMore ? " · first 50 results; narrow your search for more" : ""}</p>${result.matches.length ? `<ol class="global-search-results">${result.matches.map((match) => `<li><button class="search-result" type="button" data-search-investigation="${esc(match.investigationId)}" data-search-kind="${esc(match.kind)}" data-search-record="${esc(match.recordId || (match.kind === "record" ? match.id : ""))}" data-search-passage="${esc(match.passageId || (match.kind === "passage" || match.kind === "evidence" ? match.id : ""))}" data-search-document="${esc(match.documentId || (match.kind === "document" ? match.id : ""))}"><span class="small">${esc(human(match.kind))}</span><strong>${esc(match.title)}</strong><span>${esc(match.snippet)}</span></button></li>`).join("")}</ol>` : "<p>No authorized records match. Try a source identifier or a shorter phrase.</p>"}`;
    return true;
  }
  if (name === "finding") {
    const recordIds = [...state.inspection.recordIds],
      focused =
        state.sourceFocus?.kind !== "record" ? state.sourcePassage?.id : null;
    const passageIds = [
      ...new Set([
        ...recordIds
          .map(
            (id) => state.data.records.find((r) => r.id === id)?.evidence?.id,
          )
          .filter(Boolean),
        ...(focused ? [focused] : []),
      ]),
    ];
    if (passageIds.length > 50)
      throw new Error(
        "A finding can cite at most 50 passages. Deselect a record before adding a separate open passage.",
      );
    await api(at() + "/findings", {
      method: "POST",
      body: {
        kind: data.get("kind"),
        text: String(data.get("text")).trim(),
        recordIds,
        passageIds,
      },
    });
    state.notice = {
      text: "Analyst note recorded with its source references. Source facts and calculation inputs are preserved.",
    };
    await load();
    return true;
  }
  if (name === "saved-state") {
    await api(at() + "/saved-states", {
      method: "POST",
      body: {
        name: String(data.get("name")).trim(),
        state: {
          section: "command",
          recordIds: [...state.inspection.recordIds],
          documentIds: [...state.inspection.documentIds],
          ...(state.inspection.focusRecordId
            ? { focusRecordId: state.inspection.focusRecordId }
            : {}),
          ...(state.inspection.query ? { query: state.inspection.query } : {}),
        },
      },
    });
    assertScope(scope);
    form.closest("dialog")?.close();
    state.notice = {
      text: "Personal inspection view saved. Restoring it preserves the investigation's calculation scope.",
    };
    await load();
    return true;
  }
  if (name === "workflow") {
    if (state.taskFinding?.text.trim())
      throw new Error(
        "Record or discard your current finding draft before starting another workflow.",
      );
    const token = ++state.workflowToken;
    const saved = await api(at() + "/workflows", {
      method: "POST",
      body: { role: data.get("role") },
    });
    if (token !== state.workflowToken) return true;
    const job = await api(at() + "/workflows/" + encodeURIComponent(saved.id));
    if (token !== state.workflowToken) return true;
    state.workflow = job;
    state.taskFinding = null;
    state.notice = {
      text: "Deterministic analyst workflow saved. Inspect its cited tasks before taking a human review action.",
    };
    await load();
    return true;
  }
  if (name === "scenario") {
    const r = state.result,
      token = ++state.scenarioToken;
    const scenario = await api(
      at() + "/runs/" + encodeURIComponent(r.id) + "/scenarios",
      {
        method: "POST",
        body: {
          baseHash: r.resultHash,
          asOf: r.scope.asOf,
          currency: r.scope.currency,
          obligationId: data.get("obligationId"),
          balanceMultiplier: String(data.get("balanceMultiplier")).trim(),
          reason: String(data.get("reason")).trim(),
        },
      },
    );
    if (token !== state.scenarioToken) return true;
    state.scenario = scenario;
    state.notice = {
      text: "Hypothetical comparison saved separately from observed financial facts.",
    };
    await load();
    return true;
  }
  if (name === "entity-resolution") {
    const leftEntityId = data.get("leftEntityId"),
      rightEntityId = data.get("rightEntityId");
    if (leftEntityId === rightEntityId)
      throw new Error("Choose two distinct source identities for comparison.");
    const entities = state.data.entities.filter((e) =>
      [leftEntityId, rightEntityId].includes(e.id),
    );
    await api(at() + "/entity-resolutions", {
      method: "POST",
      body: {
        leftEntityId,
        rightEntityId,
        decision: data.get("decision"),
        reason: String(data.get("reason")).trim(),
        passageIds: [...new Set(entities.map((e) => e.source_passage_id))],
      },
    });
    state.notice = {
      text: "Source-identity relationship recorded for human review. Entity IDs and financial counting remain unchanged.",
    };
    await load();
    return true;
  }
  if (name === "compare") {
    const before = state.data.documents.find(
        (d) => d.versionId === data.get("before"),
      ),
      after = state.data.documents.find(
        (d) => d.versionId === data.get("after"),
      );
    if (!before || !after || before.id !== after.id)
      throw new Error("Choose two versions of the same source document.");
    if (before.versionId === after.versionId)
      throw new Error("Choose different source versions to compare.");
    state.comparison = await api(
      at() +
        "/documents/" +
        encodeURIComponent(before.id) +
        "/compare?before=" +
        encodeURIComponent(before.versionId) +
        "&after=" +
        encodeURIComponent(after.versionId),
    );
    render();
    return true;
  }
  return false;
}
async function loadRunPanel(key, path, extra = {}) {
  const r = state.result,
    token = ++state.panelTokens[key];
  state[key] = { runId: r.id, status: "loading", ...extra };
  render();
  try {
    const value = await api(at() + "/runs/" + encodeURIComponent(r.id) + path);
    if (token !== state.panelTokens[key] || state.result?.id !== r.id) return;
    state[key] = { runId: r.id, status: "ready", value, ...extra };
  } catch (error) {
    if (error instanceof StaleScope) throw error;
    if (token !== state.panelTokens[key]) return;
    state[key] = { runId: r.id, status: "error", error: error.message, ...extra };
  }
  render();
  document.querySelector(key === "timeline" ? "#command-timeline-title" : "#command-nexus-title")?.scrollIntoView({ block: "nearest" });
}
async function handleCommandClick(target) {
  if (target.hasAttribute("data-load-timeline")) {
    await loadRunPanel("timeline", "/history");
    return true;
  }
  if (target.hasAttribute("data-load-nexus")) {
    const input = document.querySelector("[data-nexus-asof]"),
      asOf = target.dataset.loadNexus === "all" ? "" : input?.value || "";
    await loadRunPanel("nexus", "/nexus" + (asOf ? "?asOf=" + encodeURIComponent(asOf) : ""), { asOf });
    return true;
  }
  if (target.dataset.taskFinding) {
    const job = state.workflow;
    if (
      !job ||
      target.dataset.taskFindingJob !== job.id ||
      !workflowCanRecord(job)
    )
      throw new Error(
        "Reopen a current verified workflow before recording a task finding.",
      );
    const task = job.output.tasks.find(
      (task) => task.id === target.dataset.taskFinding,
    );
    if (!task)
      throw new Error("This task is unavailable. Refresh the workflow.");
    if (state.taskFinding?.text.trim() && state.taskFinding.taskId !== task.id)
      throw new Error(
        "Record or discard the current draft before reviewing another task.",
      );
    if (!state.taskFinding || state.taskFinding.taskId !== task.id) {
      const selection = taskFindingSelection(task);
      state.taskFinding = {
        jobId: job.id,
        taskId: task.id,
        expectedInputHash: job.inputHash,
        expectedOutputHash: job.outputHash,
        kind: "observation",
        text: "",
        recordIds: selection.records,
        passageIds: selection.explicit,
        large: selection.large,
        selectionError: selection.selectionError || "",
        attachCalculation: false,
        calculation:
          state.result && state.reportCurrent === true
            ? {
                id: state.result.id,
                resultHash: state.result.resultHash,
                countedOnce: state.result.countedOnce,
                currency: state.result.scope.currency,
              }
            : null,
        saving: false,
      };
    }
    render();
    document.querySelector("[data-task-finding-container] h4")?.focus();
    return true;
  }
  if (target.dataset.searchInvestigation) {
    const found = {
      inv: target.dataset.searchInvestigation,
      record: target.dataset.searchRecord,
      passage: target.dataset.searchPassage,
      document: target.dataset.searchDocument,
    };
    await navigate(link("command", found.inv));
    if (!state.data) return true;
    if (found.record) focusCommandRecord(found.record);
    else if (found.passage) await focusCommandPassage(found.passage);
    else if (found.document) {
      const version = state.data.documents.find((d) => d.id === found.document);
      if (version) await focusCommandDocument(version.versionId);
    }
    return true;
  }
  if (target.dataset.commandRecord) {
    focusCommandRecord(target.dataset.commandRecord);
    return true;
  }
  if (target.dataset.commandPassage) {
    await focusCommandPassage(target.dataset.commandPassage);
    return true;
  }
  if (target.dataset.commandDocument) {
    await focusCommandDocument(target.dataset.commandDocument);
    return true;
  }
  if (
    target.hasAttribute("data-command-group") ||
    target.dataset.commandBasis
  ) {
    let ids;
    if (target.hasAttribute("data-command-group")) {
      const group =
        state.analysis?.grouping?.[state.analysisGroup]?.[
          Number(target.dataset.commandGroup)
        ];
      if (!group)
        throw new Error(
          "This grouping is no longer available. Refresh the investigation.",
        );
      ids = group.recordIds;
      state.inspection.documentIds = [...group.documentIds];
    } else {
      ids = state.result.trace
        .filter(
          (t) =>
            target.dataset.commandBasis === "all" ||
            (target.dataset.commandBasis === "included"
              ? t.treatment === "counted-once"
              : t.treatment !== "counted-once"),
        )
        .map((t) => t.recordId);
    }
    state.inspection.recordIds = ids.slice(0, 50);
    state.inspection.query = "";
    state.notice = {
      text: `${Math.min(ids.length, 50)}${ids.length > 50 ? " of " + ids.length : ""} calculation dependencies selected for inspection${ids.length > 50 ? "; personal views support up to 50 records. Inspect the full calculation trace for every dependency" : ""}. Calculation scope is unchanged.`,
    };
    render();
    if (ids[0]) focusCommandRecord(ids[0], { basis: "calculation" });
    return true;
  }
  if (target.dataset.openWorkflow) {
    if (
      state.taskFinding?.text.trim() &&
      state.taskFinding.jobId !== target.dataset.openWorkflow
    )
      throw new Error(
        "Record or discard your current finding draft before opening another workflow.",
      );
    const token = ++state.workflowToken;
    let job;
    try {
      job = await api(
        at() + "/workflows/" + encodeURIComponent(target.dataset.openWorkflow),
      );
    } catch (error) {
      if (token !== state.workflowToken) return true;
      if ([401, 403, 404].includes(error.status)) {
        state.workflow = null;
        state.taskFinding = null;
      } else if (state.workflow?.id === target.dataset.openWorkflow) {
        state.workflow = unverifiedWorkflow(state.workflow, error);
      }
      throw error;
    }
    if (token !== state.workflowToken) return true;
    state.workflow = job;
    if (state.taskFinding && state.taskFinding.jobId !== job.id)
      state.taskFinding = null;
    render();
    document
      .querySelector(".workflow-output")
      ?.closest("details")
      ?.setAttribute("open", "");
    return true;
  }
  if (target.dataset.openScenario) {
    const token = ++state.scenarioToken;
    const scenario = await api(
      at() + "/scenarios/" + encodeURIComponent(target.dataset.openScenario),
    );
    if (token !== state.scenarioToken) return true;
    state.scenario = scenario;
    render();
    return true;
  }
  const action = target.dataset.action;
  if (action === "discard-task-finding") {
    if (state.taskFinding?.saving) return true;
    state.taskFinding = null;
    render();
    document.querySelector("#workflow-output-title")?.focus();
    return true;
  }
  if (action === "task-finding-inspection") {
    const draft = state.taskFinding,
      job = state.workflow;
    if (!draft || !job || draft.saving) return true;
    const task = job.output.tasks.find((task) => task.id === draft.taskId);
    if (!task) throw new Error("The selected task is unavailable.");
    const selected = taskFindingSelection(task, true);
    if (selected.selectionError) throw new Error(selected.selectionError);
    draft.recordIds = selected.records;
    draft.passageIds = selected.explicit;
    draft.large = selected.large;
    draft.selectionError = "";
    render();
    document
      .querySelector("[data-task-citation-summary]")
      ?.scrollIntoView({ block: "center" });
    document
      .querySelector("[data-task-finding-container] h4")
      ?.focus({ preventScroll: true });
    return true;
  }
  if (action === "return-analysis") {
    const heading = document.querySelector("#command-analysis-title");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
    return true;
  }
  if (action === "global-search") {
    openGlobalSearch();
    return true;
  }
  if (action === "save-view") {
    showDialog(
      "Save an inspection view",
      "Only your record selection, document selection, filter and focused record are saved. Calculation scope stays with the investigation.",
      `<form class="form-grid" data-saved-state-form><div class="form-errors field full" role="alert"></div><label class="field full">View name<input name="name" required minlength="3" maxlength="100" placeholder="For example, outstanding borrower questions"></label><p class="small field full">${state.inspection.recordIds.length} selected records · ${state.inspection.documentIds.length} selected documents${state.inspection.query ? " · Filter: " + esc(state.inspection.query) : ""}</p><div class="actions"><button class="button primary" type="submit">Save personal view${icon("check", 16)}</button></div></form>`,
    )
      .querySelector("input")
      ?.focus();
    return true;
  }
  if (action === "clear-inspection") {
    state.inspection.recordIds = [];
    state.inspection.documentIds = [];
    state.inspection.query = "";
    render();
    return true;
  }
  if (action === "cite-focused") {
    if (
      state.sourceFocus?.kind === "record" &&
      !state.inspection.recordIds.includes(state.sourceFocus.id)
    )
      state.inspection.recordIds.push(state.sourceFocus.id);
    render();
    const details = document.querySelector("#new-finding");
    details?.setAttribute("open", "");
    details?.querySelector("textarea")?.focus();
    return true;
  }
  if (action === "create-bundle") {
    const scope = captureScope();
    target.disabled = true;
    try {
      const bundle = await api(at() + "/bundles", {
        method: "POST",
        body: { runId: state.result.id },
      });
      const output = await api(
        at() + "/bundles/" + encodeURIComponent(bundle.id),
      );
      assertScope(scope);
      downloadBlob(
        new Blob([JSON.stringify(output, null, 2) + "\n"], {
          type: "application/json",
        }),
        "atlas-investigation-bundle-" + idShort(bundle.id) + ".json",
      );
      state.notice = {
        text: "Reproducible investigation bundle exported with its stored findings, actual cited passages, workflow lineage and calculation snapshot.",
      };
      await load();
    } finally {
      target.disabled = false;
    }
    return true;
  }
  return false;
}
function handleCommandChange(target) {
  if (target.closest("[data-workflow-finding-form]")) {
    const draft = state.taskFinding,
      job = state.workflow,
      form = target.form;
    if (!draft || !job || draft.saving || !form) return true;
    const task = job.output.tasks.find((task) => task.id === draft.taskId);
    if (!task) return true;
    if (target.name === "kind") draft.kind = target.value;
    if (target.name === "attachCalculation")
      draft.attachCalculation = target.checked;
    if (target.name === "recordIds")
      draft.recordIds = [
        ...form.querySelectorAll('[name="recordIds"]:checked'),
      ].map((input) => input.value);
    if (target.name === "passageIds")
      draft.passageIds = draft.passageIds
        .filter((id) => id !== target.value)
        .concat(target.checked ? [target.value] : []);
    const citations = taskCitationSet(task, draft.recordIds, draft.passageIds);
    for (const input of form.querySelectorAll('[name="passageIds"]')) {
      input.disabled = citations.automatic.has(input.value);
      input.checked = citations.passages.includes(input.value);
      input.closest("label").querySelector("small").textContent = input.disabled
        ? "Included with selected record"
        : "Optional task passage";
    }
    form.querySelector("[data-task-citation-summary]").textContent =
      taskFindingSummary(task, draft);
    syncTaskFindingSubmit(form);
    return true;
  }
  if (target.matches("[data-compare-form] [name=before]")) {
    const before = state.data.documents.find(
      (d) => d.versionId === target.value,
    );
    if (!before) return true;
    target.form.elements.after.innerHTML = state.data.documents
      .filter((d) => d.id === before.id && d.versionId !== before.versionId)
      .map(
        (d) =>
          `<option value="${esc(d.versionId)}">${esc(d.name)} · v${esc(d.version_no)}</option>`,
      )
      .join("");
    target.form.querySelector(".form-errors").textContent = "";
    return true;
  }
  if (target.matches("[data-analysis-group]")) {
    state.analysisGroup = target.value;
    render();
    return true;
  }
  if (target.matches("[data-select-record]")) {
    const id = target.dataset.selectRecord;
    if (target.checked && state.inspection.recordIds.length >= 50)
      throw new Error(
        "Inspection views support up to 50 selected records. Clear a selection before adding another record.",
      );
    state.inspection.recordIds = state.inspection.recordIds.filter(
      (value) => value !== id,
    );
    if (target.checked) state.inspection.recordIds.push(id);
    document.querySelector("[data-selection-count]").textContent =
      state.inspection.recordIds.length + " records selected";
    const citations = document.querySelector("[data-finding-citations]");
    if (citations)
      citations.textContent =
        state.inspection.recordIds.length +
        " selected records will be cited. Select records in the register to change the basis.";
    return true;
  }
  if (target.matches("[data-select-document]")) {
    const id = target.dataset.selectDocument;
    state.inspection.documentIds = state.inspection.documentIds.filter(
      (value) => value !== id,
    );
    if (target.checked) state.inspection.documentIds.push(id);
    document.querySelector("[data-document-selection-count]").textContent =
      state.inspection.documentIds.length;
    return true;
  }
  if (target.matches("[data-saved-view-select]") && target.value) {
    const view = state.data.savedStates.find((s) => s.id === target.value);
    if (!view)
      throw new Error(
        "This saved view is unavailable. Refresh the investigation.",
      );
    state.inspection = {
      recordIds: [...view.state.recordIds],
      documentIds: [...view.state.documentIds],
      focusRecordId: view.state.focusRecordId || null,
      query: view.state.query || "",
    };
    state.sourceFocus = null;
    state.sourcePassage = null;
    state.sourceToken++;
    normalizeInspection();
    state.notice = {
      text: `Restored “${view.name}” for inspection. Calculation scope is unchanged.`,
    };
    render();
    return true;
  }
  return false;
}

function investigations() {
  return `<div class="section-head"><h2>Accessible investigations</h2><span class="small">${state.investigations.length} ${state.investigations.length === 1 ? "investigation" : "investigations"}</span></div>${state.investigations.length ? `<div class="list">${state.investigations.map((i) => `<article class="list-row"><div class="row-body"><a class="row-title" href="${esc(link("overview", i.id))}" data-route>${esc(i.title)}</a><p>${esc(i.currency)} funded principal · As of ${esc(i.as_of)}${i.question ? " · " + esc(i.question) : ""}</p></div><div class="row-end">${state.invId === i.id ? badge("Selected") : ""}<a class="button small-button" href="${esc(link("overview", i.id))}" data-route>Open${icon("arrow", 15)}</a></div></article>`).join("")}</div>` : empty("Begin with one clear question", "Create an investigation, define the counted holder and import a permitted synthetic source. No records or financial results will be invented.")}`;
}
function overview() {
  if (!state.data) return investigations();
  const d = state.data,
    rs = d.records,
    reviewed = rs.filter((r) => r.state === "reviewed").length,
    pending = rs.filter(
      (r) => !["reviewed", "rejected"].includes(r.state),
    ).length;
  return `<h2 class="case-title">${esc(d.investigation.title)}</h2>${d.investigation.question ? `<p class="question">${esc(d.investigation.question)}</p>` : ""}<div class="review-progress">${badge(pending ? "Review required" : "Review current")}<p><strong>${reviewed}</strong> reviewed claims · <strong>${pending}</strong> unresolved · <strong>${d.documents.length}</strong> source versions</p><a class="button small-button" data-route href="${esc(link(pending ? "review" : "exposure"))}">${pending ? "Continue review" : "Inspect exposure"}${icon("arrow", 15)}</a></div>${state.result ? `<div class="financial-total"><strong>${esc(decimal(state.result.countedOnce))}</strong><span class="currency">${esc(d.investigation.currency)}</span><p>Counted-once funded principal · latest saved calculation<br>Inspect its evidence and current-input status in Exposure.</p></div>` : ""}<div class="workflow-row"><a class="workflow-link" href="${esc(link("documents"))}" data-route><strong class="workflow-top">${icon("file")}Document Analyst${icon("arrow", 16)}</strong><span>Inspect imported text, source versions and proposed facts.</span></a><a class="workflow-link" href="${esc(link("review"))}" data-route><strong class="workflow-top">${icon("review")}Credit Analyst${icon("arrow", 16)}</strong><span>Review obligation identity, principal and holder participation.</span></a><a class="workflow-link" href="${esc(link("exposure"))}" data-route><strong class="workflow-top">${icon("chart")}Risk Analyst${icon("arrow", 16)}</strong><span>Inspect counted positions, duplicates and unresolved limits.</span></a></div><p class="inline-note">These are deterministic workflow lenses over your actual investigation. No language model, autonomous analyst or risk estimate is running.</p><div class="content-grid section-gap"><section><div class="section-head"><h2>Source records</h2><a class="text-button" href="${esc(link("evidence"))}" data-route>View evidence</a></div>${rs.length ? recordTable(rs.slice(0, 6)) : empty("The evidence starts here", "Import a synthetic CSV register or ordinary text-bearing PDF. New source claims require explicit human review.", can("import") ? "Import a document" : null, "upload")}</section><aside class="aside-note"><h2>Investigation basis</h2><dl class="definition"><dt>Entities</dt><dd>${d.entities.length} supplied identifiers</dd><dt>Obligations</dt><dd>${d.obligations.length} reviewed identities</dd><dt>Positions</dt><dd>${d.positions.length} holder participations</dd><dt>Calculations</dt><dd>${d.runs.length} saved runs</dd><dt>Review policy</dt><dd>Explicit classification and source-backed corrections</dd></dl><p class="inline-note">A supplied identifier is not a verified legal identity. Reviewed inputs are not independently verified financial truth.</p></aside></div>`;
}
function recordTable(rs) {
  return `<div class="table-wrap"><table class="data-table record-table"><thead><tr><th>Source representation</th><th>Borrower</th><th class="numeric">Principal</th><th class="numeric">Participation</th><th>Review state</th><th>Evidence</th></tr></thead><tbody>${rs.map((r) => `<tr><td><button class="text-button source-name" data-inspect-record="${esc(r.id)}">${esc(r.sourceKey)}</button><span class="small">${esc(r.effectiveDate)} · ${esc(r.currency)}</span></td><td class="id-cell">${esc(r.borrowerId)}</td><td class="numeric amount">${esc(decimal(r.amount))}</td><td class="numeric amount">${esc(r.share ?? "Not supplied")}</td><td>${badge(r.state)}</td><td><button class="text-button" data-inspect-record="${esc(r.id)}">${esc(r.evidence.reference)}</button></td></tr>`).join("")}</tbody></table></div>`;
}
function documents() {
  const ds = state.data.documents;
  return `${ds.length ? `<div class="section-head"><h2>Imported source versions</h2><span class="small">Original bytes and extracted text are preserved</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Document</th><th>Format / size</th><th>Version</th><th>Status</th><th>Source access</th><th>Inspect</th></tr></thead><tbody>${ds.map((d) => `<tr><td><strong class="source-name">${esc(d.name)}</strong><span class="small mono">${esc(idShort(d.sha256))}…</span></td><td>${esc(d.mime === "application/pdf" ? "PDF" : "CSV")}<span class="small">${esc(decimal(d.bytes))} bytes</span></td><td>v${esc(d.version_no)}</td><td>${badge("Extracted")}</td><td>${d.restricted ? "Restricted" : "Investigation access"}</td><td class="table-actions"><button class="button small-button" data-document="${esc(d.versionId)}">Inspect text</button><button class="text-button" data-download-document="${esc(d.versionId)}">Download original</button></td></tr>`).join("")}</tbody></table></div>` : empty("No source documents yet", "Import a permitted synthetic CSV or an ordinary selectable-text PDF. A PDF import extracts text; financial facts must be proposed and reviewed.", can("import") ? "Import document" : null, "upload")}<div class="section-gap panel"><h2>Source handling</h2><p>CSV records are extracted against a fixed schema. PDF text preserves its page locator and extraction method. Extraction never automatically confirms a financial fact or classifies a duplicate.</p><p class="inline-note">Maximum 4 MiB per file. Synthetic data only. No OCR, external document service or language model is connected.</p></div>`;
}
function entities() {
  const es = state.data.entities;
  return es.length
    ? `<div class="notice">${icon("info")}<p>These are source-supplied identifiers, not independently verified legal entities. Roles are observations within this investigation.</p></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Source identifier</th><th>Observed roles</th><th>Legal name</th><th>Identity status</th><th>Primary evidence</th></tr></thead><tbody>${es
        .map((e) => {
          let roles = [];
          try {
            roles = JSON.parse(e.roles_json);
          } catch {}
          return `<tr><td class="id-cell">${esc(e.source_key)}</td><td>${roles.map((r) => esc(human(r))).join(", ")}</td><td>${esc(e.legal_name || "Not supplied")}</td><td>${badge("Unverified")}</td><td><button class="text-button" data-passage="${esc(e.source_passage_id)}">Inspect source${icon("arrow", 14)}</button></td></tr>`;
        })
        .join("")}</tbody></table></div>`
    : empty(
        "No source identities yet",
        "Imported records will expose supplied borrower and lender identifiers. Atlas does not invent missing entity identities.",
        can("import") ? "Import a document" : null,
        "upload",
      );
}
function obligations() {
  const os = state.data.obligations,
    positions = state.data.positions;
  return `${
    os.length
      ? `<div class="notice">${icon("info")}<p>Obligation and position identities were assigned explicitly during human review. Equal names or amounts never establish that two claims are the same economic obligation.</p></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Economic obligation</th><th>Supplied borrower</th><th>Holder positions</th><th>Reviewed source representations</th><th>Inspect</th></tr></thead><tbody>${os
          .map((o) => {
            const rs = state.data.records.filter(
                (r) => r.obligationId === o.id,
              ),
              ps = positions.filter((p) => p.obligation_id === o.id);
            return `<tr><td class="id-cell">${esc(o.id)}</td><td class="id-cell">${esc(o.borrower_source_key)}</td><td>${ps.length}<span class="small">${ps.map((p) => esc(p.id)).join(", ")}</span></td><td>${rs.length}</td><td>${rs.length ? `<button class="text-button" data-inspect-record="${esc(rs[0].id)}">Inspect basis</button>` : "No current claim"}</td></tr>`;
          })
          .join("")}</tbody></table></div>`
      : empty(
          "Identity requires a decision",
          "Review an imported source claim and explicitly assign the economic obligation and holder position. No identity will be inferred from matching amounts.",
          "Open review queue",
          "review",
        )
  }<div class="section-head"><h2>Holder participations</h2></div>${
    positions.length
      ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Position identity</th><th>Obligation</th><th>Holder identifier</th><th>Source participation</th></tr></thead><tbody>${positions
          .map((p) => {
            const rs = state.data.records.filter((r) => r.positionId === p.id);
            return `<tr><td class="id-cell">${esc(p.id)}</td><td class="id-cell">${esc(p.obligation_id)}</td><td class="id-cell">${esc(p.lender_source_key)}</td><td>${[...new Set(rs.map((r) => r.share))].map((s) => esc(s ?? "Not supplied")).join(" / ")}</td></tr>`;
          })
          .join("")}</tbody></table></div>`
      : "<p>No reviewed participation identities yet.</p>"
  }`;
}
function chart(result) {
  let g = 0n,
    n = 0n;
  try {
    const minor = (x) => BigInt(String(x).replace(".", ""));
    g = minor(result.gross);
    n = minor(result.countedOnce);
  } catch {}
  const net = g > 0n ? Number((n * 1000n) / g) / 1000 : 0;
  return `<svg viewBox="0 0 620 190" role="img" aria-label="Gross represented principal ${esc(result.gross)}, duplicate exclusions ${esc(result.duplicateExclusions)}, counted-once principal ${esc(result.countedOnce)} ${esc(result.scope.currency)}"><text x="0" y="20" class="bar-label">All source representations</text><rect x="0" y="34" width="620" height="26" fill="#282828"/><rect x="0" y="34" width="620" height="26" fill="#aaa"/><text x="0" y="89" class="bar-label">Counted once</text><rect x="0" y="103" width="620" height="26" fill="#282828"/><rect x="0" y="103" width="${Math.max(0, Math.min(620, net * 620))}" height="26" fill="#e4e4e4"/><text x="0" y="166" class="bar-label">Bar proportions are visual only. Exact amounts and treatment appear in the trace.</text></svg>`;
}
function exposure() {
  const r = state.result,
    records = state.data.records,
    pending = records.filter(
      (x) => !["reviewed", "rejected"].includes(x.state),
    );
  return `${pending.length ? `<div class="notice">${icon("review")}<p><strong>${pending.length} unresolved ${pending.length === 1 ? "claim" : "claims"}.</strong> Calculation uses only authoritative stored data and blocks on relevant unresolved inputs. <a data-route href="${esc(link("review"))}">Open review queue</a>.</p></div>` : ""}${r ? `<div class="financial-total"><strong>${esc(decimal(r.countedOnce))}</strong><span class="currency">${esc(r.scope.currency)}</span><p>Counted-once funded principal · saved historical calculation<br>Holder ${esc(r.scope.lenderId)} · As of ${esc(r.scope.asOf)}</p></div><div class="run-meta"><span>${esc(r.engineVersion)}</span><span>${r.obligations} obligations · ${r.positions} positions</span><span class="mono">Result ${esc(r.resultHash.slice(0, 16))}…</span></div><div class="reconciliation"><div>${chart(r)}</div><dl class="definition"><dt>Gross represented</dt><dd><button class="amount-link" data-action="trace">${esc(amount(r.gross, r.scope.currency))}</button></dd><dt>Duplicate exclusions</dt><dd><button class="amount-link" data-action="trace">${esc(amount(r.duplicateExclusions, r.scope.currency))}</button></dd><dt>Counted once</dt><dd><button class="amount-link" data-action="trace">${esc(amount(r.countedOnce, r.scope.currency))}</button></dd></dl></div>${state.reportCurrent === false ? `<div class="notice">${icon("info")}<p>Current source or review inputs differ from this saved calculation. The historical result remains reproducible. Run a new calculation to evaluate today's accepted inputs.</p></div>` : ""}<div class="section-head" id="calculation-trace"><h2>Counting trace</h2><span class="small">Every included and excluded representation</span></div>${traceTable(r.trace)}<p class="inline-note">${esc(r.rounding)}. No FX conversion, netting, guarantees, collateral valuation or expected-loss estimate is included.</p>` : empty("No calculated conclusion yet", "Import source material, review each relevant classification and run the deterministic funded-principal engine. Missing values remain missing.", can("review") ? "Run calculation" : null, "calculate")}<div class="section-head"><h2>Calculation history</h2><a class="text-button" data-route href="${esc(link("reports"))}">Open reports</a></div>${runList()}`;
}
function traceTable(trace) {
  return `<div class="table-wrap"><table class="data-table trace-table"><thead><tr><th>Source representation</th><th>Treatment</th><th>Obligation / position</th><th class="numeric">Principal</th><th class="numeric">Participation</th><th class="numeric">Contribution</th><th>Evidence</th></tr></thead><tbody>${trace
    .map((t) => {
      const record = state.data.records.find((r) => r.id === t.recordId);
      return `<tr><td><button class="text-button" data-inspect-record="${esc(t.recordId)}">${esc(record?.sourceKey || idShort(t.recordId))}</button>${t.basisRecordId && t.basisRecordId !== t.recordId ? `<span class="small">Same position as ${esc(state.data.records.find((x) => x.id === t.basisRecordId)?.sourceKey || idShort(t.basisRecordId))}</span>` : ""}</td><td>${badge(t.treatment)}${t.supersededBy ? `<span class="small">Replaced by ${esc(idShort(t.supersededBy))}</span>` : ""}</td><td class="id-cell">${esc(t.obligationId || "—")}<span class="small">${esc(t.positionId || "—")}</span></td><td class="numeric amount">${esc(decimal(t.principal))}</td><td class="numeric amount">${esc(t.participation ?? "—")}</td><td class="numeric amount">${esc(decimal(t.contribution))}</td><td>${record ? `<button class="text-button" data-inspect-record="${esc(t.recordId)}">${esc(t.sourceReference || record.evidence.reference)}</button>` : "Not applicable"}</td></tr>`;
    })
    .join("")}</tbody></table></div>`;
}
function passages() {
  const all = state.data.passages || [];
  if (all.length) return all;
  return [
    ...new Map(
      state.data.records
        .flatMap((r) => [
          r.sourceEvidence || {
            ...r.evidence,
            documentId: r.documentId,
            versionId: r.versionId,
          },
        ])
        .map((p) => [p.id, p]),
    ).values(),
  ];
}
function evidence() {
  const ps = passages();
  return `${state.data.passageTotal > ps.length ? `<div class="notice">${icon("info")}<p>Showing the first ${ps.length} of ${esc(state.data.passageTotal)} extracted passages. This search covers only the loaded passages. <a href="${esc(link("documents"))}" data-route>Inspect all source pages in Documents</a>.</p></div>` : ""}${ps.length ? `<div class="toolbar"><label for="evidence-search">Search source text</label><input id="evidence-search" type="search" data-search="evidence" value="${esc(state.filter)}" placeholder="Find a source passage"></div><div data-filter-body>${evidenceRows(ps)}</div>` : empty("No extracted passages", "Actual CSV rows or PDF pages will appear after a successful source import. Atlas will not generate missing evidence.", can("import") ? "Import a document" : null, "upload")}`;
}
function evidenceRows(ps) {
  const filtered = ps.filter((p) =>
    String(p.text).toLowerCase().includes(state.filter.toLowerCase()),
  );
  return `${
    filtered.length
      ? filtered
          .map((p) => {
            const doc = state.data.documents.find(
              (d) => d.versionId === p.versionId,
            );
            return `<article class="passage-row"><div class="actions"><strong class="source-name">${esc(doc?.name || "Source document")}</strong>${badge("Extracted")}<span class="small">${esc(p.reference)} · ${esc(p.extractionMethod || p.method)}</span></div><p class="passage-excerpt">${esc(String(p.text).slice(0, 320))}${String(p.text).length > 320 ? "…" : ""}</p><div class="actions"><button class="button small-button" data-passage="${esc(p.id)}">Inspect full passage${icon("evidence", 15)}</button>${can("import") ? `<button class="text-button" data-propose-passage="${esc(p.id)}">Propose a financial fact</button>` : ""}</div></article>`;
          })
          .join("")
      : '<p class="empty-row">No source passages match this search.</p>'
  }`;
}
function review() {
  if (state.selectedRecord) {
    const r = state.data.records.find((x) => x.id === state.selectedRecord);
    if (r) return reviewForm(r);
    state.selectedRecord = null;
  }
  const rs = state.data.records;
  return `${rs.length ? `<div class="toolbar"><input type="search" data-search="review" aria-label="Search source records" placeholder="Search source or borrower" value="${esc(state.filter)}"><label>Review state<select data-status-filter><option value="all"${state.statusFilter === "all" ? " selected" : ""}>All states</option>${["unverified", "reviewed", "rejected", "missing", "conflicting"].map((s) => `<option value="${s}"${state.statusFilter === s ? " selected" : ""}>${esc(human(s))}</option>`).join("")}</select></label></div><div data-filter-body>${reviewRows(rs)}</div><p class="inline-note">Matching source hints are candidates for human inspection only. Principal, dates and borrower identifiers never establish duplicate identity by themselves.</p>` : empty("No claims to review", "Import a structured register, or extract a PDF and propose a quoted financial fact. All new claims start unverified.", can("import") ? "Import a document" : null, "upload")}`;
}
function reviewRows(rs) {
  const filtered = rs.filter(
    (r) =>
      (state.statusFilter === "all" || r.state === state.statusFilter) &&
      (r.sourceKey + " " + r.borrowerId)
        .toLowerCase()
        .includes(state.filter.toLowerCase()),
  );
  return `<p class="filter-summary">${filtered.length} of ${rs.length} source records</p>${filtered.length ? `<div class="table-wrap"><table class="data-table record-table"><thead><tr><th>Source / candidate hint</th><th>Borrower</th><th class="numeric">Principal</th><th class="numeric">Share</th><th>State</th><th>Decision</th></tr></thead><tbody>${filtered.map((r) => `<tr><td>${esc(r.sourceKey)}<span class="small">Hint: ${esc(r.obligationHint || "Not supplied")}</span></td><td class="id-cell">${esc(r.borrowerId)}</td><td class="numeric amount">${esc(amount(r.amount, r.currency))}</td><td class="numeric amount">${esc(r.share ?? "Not supplied")}</td><td>${badge(r.state)}<span class="small">Revision ${r.revision}</span></td><td><button class="button small-button" data-review-record="${esc(r.id)}">${can("review") ? "Review claim" : "Inspect claim"}${icon("arrow", 14)}</button></td></tr>`).join("")}</tbody></table></div>` : '<div class="empty-state"><h2>No matching claims</h2><p>Change the source search or review-state filter.</p></div>'}`;
}
function reviewForm(r) {
  const doc = state.data.documents.find((d) => d.versionId === r.versionId);
  return `<div class="actions"><button type="button" class="text-button" data-action="back-review">${icon("arrow", 15)}Back to review queue</button><span class="spacer"></span>${badge(r.state)}<span class="small">Revision ${r.revision}</span></div><div class="section-head"><h2>${esc(r.sourceKey)}</h2></div><div class="review-layout"><section class="review-source"><h3>Source basis</h3><p class="small">${esc(doc?.name || "Source document")} · ${esc(r.evidence.reference)} · ${esc(r.evidence.method)}</p><pre class="source-preview">${esc(r.evidence.text)}</pre><dl class="definition"><dt>Borrower</dt><dd>${esc(r.borrowerId)}</dd><dt>Holder</dt><dd>${esc(r.lenderId)}</dd><dt>Principal</dt><dd class="amount">${esc(amount(r.amount, r.currency))}</dd><dt>Participation</dt><dd>${esc(r.share ?? "Not supplied")}</dd><dt>Effective date</dt><dd>${esc(r.effectiveDate)}</dd><dt>Obligation hint</dt><dd>${esc(r.obligationHint || "Not supplied")}<br><span class="small">A hint is not a reviewed identity.</span></dd></dl><h3>Decision history</h3>${reviewHistory(r)}</section><section>${
    can("review")
      ? `<form class="form-grid" data-review-form data-record-id="${esc(r.id)}"><div class="form-errors field full" role="alert"></div><label class="field full">Decision<select name="decision" required><option value="">Select an explicit decision</option><option value="accept">Accept with reviewed identities</option><option value="conflicting">Mark conflicting</option><option value="missing">Mark missing information</option><option value="reject">Reject this representation</option></select></label><label class="field full">Economic obligation identity<input name="obligationId" maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" list="obligation-identities" value="${esc(r.obligationId || "")}" placeholder="Assign an obligation ID"><span class="help">Choose the same identity only when your source review establishes the same economic obligation.</span></label><datalist id="obligation-identities">${state.data.obligations.map((o) => `<option value="${esc(o.id)}"></option>`).join("")}</datalist><label class="field full">Holder position identity<input name="positionId" maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" list="position-identities" value="${esc(r.positionId || "")}" placeholder="Assign a participation position ID"><span class="help">The same obligation can have distinct holder positions. Do not collapse independent participations.</span></label><datalist id="position-identities">${state.data.positions.map((p) => `<option value="${esc(p.id)}"></option>`).join("")}</datalist><label class="field full">Facility identifier (optional)<input name="facilityId" maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" value="${esc(r.review?.facilityId || r.facilityId || "")}" placeholder="Exact identifier present in this source quote"><span class="help">Assign only when this exact identifier appears in the source passage. Every active representation must support the same reviewed facility before it can be grouped.</span></label><label class="field full">Review reason<textarea name="reason" required minlength="8" maxlength="2000" rows="3" placeholder="Describe the source basis and your classification decision"></textarea></label><details><summary>Source-backed correction or amendment</summary><div class="form-grid"><label class="field">Corrected principal<input name="correctAmount" inputmode="decimal" placeholder="Leave unchanged"></label><label class="field">Corrected participation<input name="correctShare" inputmode="decimal" placeholder="Leave unchanged"></label><label class="field full">Corrected effective date<input name="correctDate" type="date"></label><label class="field full">Correction source passage<select name="correctionPassage"><option value="">Select an actual passage</option>${passages()
          .map(
            (p) =>
              `<option value="${esc(p.id)}">${esc(state.data.documents.find((d) => d.versionId === p.versionId)?.name || "Source")} · ${esc(p.reference)}</option>`,
          )
          .join(
            "",
          )}</select></label><label class="field full">Exact supporting quote<textarea name="correctionQuote" maxlength="20000" rows="4" placeholder="Quote the actual passage containing all corrected numeric and date literals"></textarea></label><label class="field full">Supersedes an older claim<select name="supersedes"><option value="">No amendment relationship</option>${state.data.records
          .filter((x) => x.id !== r.id)
          .map(
            (x) =>
              `<option value="${esc(x.id)}">${esc(x.sourceKey)} · ${esc(x.effectiveDate)}</option>`,
          )
          .join(
            "",
          )}</select><span class="help">Use only for an explicitly reviewed amendment of the same position with a later effective date.</span></label></div></details><div class="actions"><button type="submit" class="button primary">Save review decision${icon("check", 16)}</button><button type="button" class="button quiet" data-action="back-review">Cancel</button></div><p class="inline-note field full">Decisions record your authenticated identity, revision, reason and time. Review is an analytical judgment, not independent legal verification or financial approval.</p></form>`
      : '<div class="notice">Your current role permits inspection, but not review decisions.</div>'
  }</section></div>`;
}
function reviewHistory(r) {
  return r.reviewHistory?.length
    ? `<ol class="review-history">${r.reviewHistory.map((h) => `<li><strong>Revision ${esc(h.revision)} · ${esc(human(h.decision?.decision))}</strong><p>${esc(h.decision?.reason)}</p><p>${esc(when(h.created_at))} · Reviewer ${esc(h.actor_id === state.user.id ? state.user.name : idShort(h.actor_id))}</p>${h.decision?.correction ? "<p>Includes a source-backed correction. Original facts remain preserved.</p>" : ""}</li>`).join("")}</ol>`
    : '<p class="small">No reviewer decision has been recorded.</p>';
}
function runList() {
  const runs = state.data.runs;
  return runs.length
    ? `<div class="table-wrap"><table class="data-table run-table"><thead><tr><th>Saved calculation</th><th>Created</th><th>Result fingerprint</th><th>Actions</th></tr></thead><tbody>${[
        ...runs,
      ]
        .reverse()
        .map(
          (r) =>
            `<tr><td class="mono">${esc(idShort(r.id))}</td><td>${esc(when(r.created_at))}</td><td class="mono">${esc(r.result_hash.slice(0, 16))}…</td><td><div class="table-actions"><button class="text-button" data-open-run="${esc(r.id)}">Inspect</button><button class="text-button" data-replay="${esc(r.id)}">Replay</button><button class="text-button" data-export="${esc(r.id)}">Export JSON</button></div></td></tr>`,
        )
        .join("")}</tbody></table></div>`
    : "<p>No calculations have been saved. A successful server calculation creates an immutable run automatically.</p>";
}
function reports() {
  const reviews = state.data.runReviews || [];
  return `${runList()}${state.result ? `<div class="section-head"><h2>Analytical review</h2><span class="small">Current selected calculation</span></div><div class="content-grid"><section class="panel"><h3>${esc(amount(state.result.countedOnce, state.result.scope.currency))} counted once</h3><p>Review the saved counting trace and its evidence before recording your assessment. This decision applies to the exact immutable result fingerprint.</p><p class="hash-text">${esc(state.result.resultHash)}</p>${can("review") ? `<form class="form-grid" data-run-review-form><div class="form-errors field full" role="alert"></div><label class="field full">Assessment<select name="decision" required><option value="">Choose an assessment</option><option value="reviewed">Reviewed analytical result</option><option value="hold">Hold — unresolved questions</option><option value="further-review">Further review required</option></select></label><label class="field full">Reason<textarea name="reason" required minlength="8" maxlength="2000" rows="3" placeholder="Record your assessment of the calculation and its limitations"></textarea></label><div class="actions"><button class="button primary" type="submit">Record assessment${icon("check", 16)}</button><a class="button quiet" href="${esc(link("exposure"))}" data-route>Inspect calculation</a></div></form>` : '<p class="small">Your current role does not permit analytical review decisions.</p>'}</section><aside class="aside-note"><h3>Recorded assessments</h3>${reviews.length ? `<ol class="review-history">${reviews.map((r) => `<li><strong>${esc(human(r.decision))}</strong><p>${esc(r.reason)}</p><p>${esc(when(r.created_at))} · Run ${esc(idShort(r.run_id))}</p></li>`).join("")}</ol>` : '<p class="small">No assessment has been recorded. A calculation existing does not mean a human accepted its conclusion.</p>'}<p class="inline-note">An analytical assessment is not a financial approval, regulated opinion or instruction to transact.</p></aside></div>` : ""}`;
}
function activity() {
  const rows = state.data.activity || [];
  return rows.length
    ? `<p class="small">Showing the latest ${rows.length} of ${esc(state.data.activityTotal ?? rows.length)} investigation events. Source, review and calculation history is persisted locally.</p><ol class="activity-list">${rows.map((a) => `<li><span class="activity-icon">${icon(a.action?.includes("review") ? "review" : a.action?.includes("calculation") ? "chart" : "file", 13)}</span><div><strong>${esc(human(a.action))}</strong><p>Actor ${esc(a.actor_id === state.user.id ? state.user.name : idShort(a.actor_id))} · Resource <span class="mono">${esc(idShort(a.resource_id))}</span></p></div><time datetime="${esc(a.created_at)}">${esc(when(a.created_at))}</time></li>`).join("")}</ol>`
    : empty(
        "No accessible activity yet",
        "Investigation creation, imports, review decisions, calculations and exports are recorded by the server.",
        "Refresh history",
        "refresh",
      );
}
function settings() {
  const tenant = state.tenants.find((t) => t.id === state.tenantId),
    inv = state.data?.investigation,
    canShare =
      tenant &&
      (["owner", "admin"].includes(tenant.role) ||
        (tenant.role === "analyst" && inv?.created_by === state.user.id));
  return `<div class="content-grid"><section><div class="section-head"><h2>Identity and access</h2></div><dl class="definition"><dt>Name</dt><dd>${esc(state.user.name)}</dd><dt>Email</dt><dd>${esc(state.user.email)}</dd><dt>Organization</dt><dd>${esc(tenant?.name || "No active membership")}</dd><dt>Current role</dt><dd>${esc(human(tenant?.role || "None"))}</dd><dt>Session expires</dt><dd>${esc(when(state.session?.expiresAt))}</dd><dt>Session policy</dt><dd>One-hour maximum · HttpOnly · SameSite Strict</dd></dl><div class="actions section-gap"><button type="button" class="button" data-action="signout">Sign out${icon("signout", 16)}</button></div>${canShare && inv ? `<div class="section-head"><h2>Share this investigation</h2></div><p class="small">The recipient must already be an active member of this organization. Sharing a restricted document requires a separate document grant.</p><form class="form-grid" data-grant-form><div class="form-errors field full" role="alert"></div><label class="field full">Existing organization member ID<input name="userId" required maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" placeholder="Enter the exact user ID"></label><label class="field full">Source permission<select name="documentId"><option value="">Investigation only</option>${[...new Map(state.data.documents.map((d) => [d.id, d])).values()].map((d) => `<option value="${esc(d.id)}">Also grant ${esc(d.name)}</option>`).join("")}</select></label><div class="actions"><button class="button primary" type="submit">Grant access${icon("arrow", 16)}</button></div></form>` : ""}</section><aside class="aside-note"><h2>Local development boundary</h2><p>This application is for authorized synthetic source material. Data and credentials are stored privately on this computer.</p><p>No external model is connected. No source material is sent to an AI provider.</p><p>Local HTTP, plaintext SQLite and application audit controls are not production security. Hosted identity, TLS, encrypted recovery and independent security review remain required.</p><p class="small">Accounts and membership are managed through the interactive local operator tooling. There is no public signup or password recovery.</p></aside></div>`;
}
function createForm() {
  return `<div class="form-frame"><h2>Create an investigation</h2><p class="small">Define one holder, one currency and a precise as-of date. Source material and all review decisions will belong to this question.</p><form class="form-grid" data-create-form><div class="form-errors field full" role="alert"></div><label class="field full">Investigation title<input name="title" required minlength="3" maxlength="160" placeholder="For example, synthetic loan participation review"></label><label class="field full">Financial question<textarea name="question" maxlength="2000" rows="3" placeholder="What funded-principal question should this investigation resolve?"></textarea></label><label class="field full">Holder source identifier<input name="lenderId" required maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" placeholder="The exact lender ID used in your source records"><span class="help">This identifier defines whose participation is counted. It is not inferred from a name.</span></label><label class="field">Currency<select name="currency"><option value="USD">USD — US dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — Sterling</option></select></label><label class="field">As-of date<input name="asOf" type="date" required></label><div class="actions"><button class="button primary" type="submit">Create investigation${icon("arrow", 16)}</button><button class="button quiet" type="button" data-action="cancel-form">Cancel</button></div></form></div>`;
}
function uploadForm() {
  return `<div class="upload-layout"><section><h2>Import a source document</h2><p class="small">Import authorized synthetic material into ${esc(state.data.investigation.title)}.</p><form class="form-grid" data-upload-form><div class="form-errors field full" role="alert"></div><label class="field full">CSV or PDF file<input type="file" name="file" accept=".csv,.pdf,text/csv,application/pdf" required><span class="help">Maximum 4 MiB. Ordinary selectable-text PDF or a UTF-8 source-register CSV.</span></label><label class="field full">Source version<select name="documentId"><option value="">Create a new source document</option>${[...new Map(state.data.documents.map((d) => [d.id, d])).values()].map((d) => `<option value="${esc(d.id)}">New version of ${esc(d.name)}</option>`).join("")}</select><span class="help">Earlier versions and their passages are preserved.</span></label><label class="checkbox-field field full"><input type="checkbox" name="restricted" checked><span>Restrict this document to its creator and explicitly granted members.</span></label><div class="actions"><button class="button primary" type="submit">Import and extract${icon("arrow", 16)}</button><button class="button quiet" type="button" data-action="cancel-form">Cancel</button></div></form></section><aside class="upload-info"><h3>Extraction is not confirmation.</h3><p>Structured CSV rows become unverified financial claims. PDF imports produce actual source passages; a human must propose and review financial facts.</p><p>Ambiguous classifications, missing balances and conflicting sources block a financial result.</p><details><summary class="small">Required CSV header</summary><pre class="source-preview">source_key,borrower_id,lender_id,amount_kind,amount,share,currency,effective_date,obligation_hint</pre><p class="small">amount_kind must be outstanding_principal. Participation is a decimal fraction, such as 0.250000. Do not upload confidential or real institutional material.</p></details></aside></div>`;
}
function proposeForm(p) {
  return `<div class="form-frame"><h2>Propose a source-backed fact</h2><p class="small">A proposal remains unverified until a human reviewer makes an explicit decision. Exact amounts, participation and dates must appear in the source quote.</p><pre class="source-preview">${esc(p.text)}</pre><form class="form-grid" data-claim-form data-passage-id="${esc(p.id)}"><div class="form-errors field full" role="alert"></div><label class="field full">Source claim identifier<input name="sourceKey" required maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}" placeholder="A unique supplied claim ID"></label><label class="field">Borrower source ID<input name="borrowerId" required maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}"></label><label class="field">Holder source ID<input name="lenderId" required maxlength="120" pattern="[A-Za-z0-9](?:[A-Za-z0-9_.:]|-){0,119}"></label><label class="field">Outstanding principal<input name="amount" required inputmode="decimal" placeholder="Exact source literal"></label><label class="field">Holder participation<input name="share" required inputmode="decimal" placeholder="Exact source fraction"></label><label class="field">Currency<select name="currency"><option>USD</option><option>EUR</option><option>GBP</option></select></label><label class="field">Effective date<input name="effectiveDate" type="date" required></label><label class="field full">Source obligation hint (optional)<input name="obligationHint" maxlength="120"><span class="help">A hint does not assign an economic identity.</span></label><label class="field full">Exact source quote<textarea name="quote" required maxlength="20000" rows="5">${esc(p.text)}</textarea></label><div class="actions"><button class="button primary" type="submit">Save unverified claim${icon("arrow", 16)}</button><button class="button quiet" type="button" data-action="cancel-form">Cancel</button></div></form></div>`;
}
let formPanel = null;
const ordinaryView = view;
view = function () {
  if (formPanel?.kind === "create") return createForm();
  if (formPanel?.kind === "upload" && state.data) return uploadForm();
  if (formPanel?.kind === "claim" && state.data)
    return proposeForm(formPanel.passage);
  return ordinaryView();
};
async function load({ preserveNotice = true } = {}) {
  const token = ++state.loadToken;
  state.loading = true;
  state.data = null;
  state.result = null;
  state.reportRecords = null;
  state.reportCurrent = null;
  state.analysis = null;
  state.entityCandidates = null;
  state.workflow = unverifiedWorkflow(state.workflow);
  state.sourceToken++;
  state.sourcePassage = null;
  if (state.sourceFocus?.kind !== "record") state.sourceFocus = null;
  if (!preserveNotice) state.notice = null;
  render();
  try {
    const list = await api(base());
    if (token !== state.loadToken) return;
    state.investigations = list.investigations || [];
    if (
      state.invId &&
      !state.investigations.some((i) => i.id === state.invId)
    ) {
      state.invId = null;
      state.notice = {
        text: "The requested investigation is unavailable with your current organization access.",
        error: true,
      };
    }
    if (
      !state.invId &&
      state.investigations.length &&
      state.section !== "investigations"
    )
      state.invId = state.investigations[0].id;
    if (state.invId) {
      const data = await api(
        at() + (state.section === "command" ? "/command" : ""),
      );
      if (token !== state.loadToken) return;
      state.data = data;
      const latest = data.runs.at(-1);
      if (data.analysis && state.section === "command")
        state.analysis = data.analysis;
      if (latest) {
        try {
          const report = await api(
            at() + "/runs/" + encodeURIComponent(latest.id) + "/report",
          );
          if (token !== state.loadToken) return;
          setReport(report);
          // Command already includes this verified analysis; retain one authoritative
          // report fetch for historical source records without replaying it twice.
          if (state.section === "command" && !state.analysis) {
            state.analysis = await api(
              at() + "/runs/" + encodeURIComponent(latest.id) + "/analysis",
            );
            if (token !== state.loadToken) return;
          }
        } catch (e) {
          state.notice = { text: e.message, error: true };
        }
      }
    }
    if (state.section === "command" && state.data) {
      state.entityCandidates = await api(at() + "/entity-candidates");
      if (token !== state.loadToken) return;
      normalizeInspection();
      if (state.workflow?.id) {
        const id = state.workflow.id;
        try {
          const verified = await api(
            at() + "/workflows/" + encodeURIComponent(id),
          );
          if (token !== state.loadToken) return;
          if (state.workflow?.id === id) state.workflow = verified;
        } catch (error) {
          if (
            error instanceof StaleScope ||
            error.status === 401 ||
            error.status === 403 ||
            error.status === 404
          )
            throw error;
          if (state.workflow?.id === id) {
            state.workflow = unverifiedWorkflow(state.workflow, error);
          }
        }
      }
    }
    if (token !== state.loadToken) return;
    state.loading = false;
    history.replaceState(null, "", link(state.section));
    render();
  } catch (e) {
    if (token !== state.loadToken) return;
    if ([401, 403, 404].includes(e.status)) {
      state.workflow = null;
      state.taskFinding = null;
    }
    state.loading = false;
    state.data = null;
    state.notice = { text: e.message, error: true, details: e.details };
    render();
  }
}
function setReport(report) {
  state.result = { ...report.result, id: report.runId };
  state.reportRecords = report.input?.records || null;
  state.reportCurrent = report.currentInputMatches;
}
async function navigate(url, { replace = false } = {}) {
  changeScope();
  const u = new URL(url, location.origin),
    part = u.pathname.split("/")[2] || "overview";
  state.section = sections.some((s) => s[0] === part) ? part : "overview";
  const tenant = u.searchParams.get("tenant");
  if (tenant && state.tenants.some((t) => t.id === tenant))
    state.tenantId = tenant;
  state.invId = u.searchParams.get("inv");
  state.selectedRecord = null;
  state.filter = "";
  state.statusFilter = "all";
  state.notice = null;
  formPanel = null;
  document.querySelectorAll("dialog").forEach((d) => d.remove());
  history[replace ? "replaceState" : "pushState"](
    null,
    "",
    link(state.section),
  );
  await load({ preserveNotice: false });
  document.querySelector("#workspace-main")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
async function start() {
  const epoch = state.scopeEpoch;
  try {
    const session = await api("/api/auth/get-session");
    if (epoch !== state.scopeEpoch) throw new StaleScope();
    if (!session?.user) {
      login();
      return;
    }
    state.user = session.user;
    state.session = session.session;
    const memberships = await api("/api/tenants");
    if (epoch !== state.scopeEpoch) throw new StaleScope();
    state.tenants = memberships.tenants || [];
    const u = new URL(location.href);
    state.tenantId =
      state.tenants.find((t) => t.id === u.searchParams.get("tenant"))?.id ||
      state.tenants[0]?.id ||
      null;
    state.section = sections.some((s) => s[0] === u.pathname.split("/")[2])
      ? u.pathname.split("/")[2]
      : "overview";
    state.invId = u.searchParams.get("inv");
    if (location.pathname === "/login")
      history.replaceState(null, "", link("overview"));
    if (state.tenantId) await load();
    else render();
  } catch (e) {
    if (e instanceof StaleScope) return;
    login();
    const el = root.querySelector(".form-errors");
    if (el) el.textContent = e.message;
  }
}
async function runForm(form, fn) {
  const operationScope = captureScope();
  const error = form.querySelector(".form-errors");
  if (error) error.textContent = "";
  const submits = [...form.querySelectorAll("[type=submit]")];
  submits.forEach((b) => {
    b.disabled = true;
    b.setAttribute("aria-busy", "true");
  });
  try {
    await fn(new FormData(form), operationScope);
  } catch (e) {
    if (e instanceof StaleScope) return;
    if (error && form.isConnected) {
      error.textContent = e.message;
      if (e.details?.length)
        error.textContent +=
          " " +
          e.details
            .map((d) =>
              d.recordId
                ? "Source record " + idShort(d.recordId)
                : JSON.stringify(d),
            )
            .join("; ");
      error.setAttribute("tabindex", "-1");
      error.focus?.();
    } else if (state.user) showNotice(e.message, true, e.details);
  } finally {
    submits.forEach((b) => {
      b.disabled = false;
      b.removeAttribute("aria-busy");
    });
    syncTaskFindingSubmit(form);
  }
}
function showDialog(title, subtitle, body) {
  document.querySelectorAll("dialog").forEach((d) => d.remove());
  const dialog = document.createElement("dialog");
  dialog.className = "drawer";
  dialog.setAttribute("aria-labelledby", "source-dialog-title");
  dialog.innerHTML = `<div class="drawer-head"><div><h2 id="source-dialog-title">${esc(title)}</h2><p>${esc(subtitle)}</p></div><button type="button" class="icon-button" data-close-dialog aria-label="Close inspector">${icon("close")}</button></div><div class="drawer-body">${body}</div>`;
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
function inspectRecord(id) {
  const r =
    (state.section === "exposure"
      ? state.reportRecords?.find((r) => r.id === id)
      : null) || state.data.records.find((r) => r.id === id);
  if (!r) {
    showNotice(
      "This source record is not available in the current snapshot. Export the saved report to inspect its historical input.",
      true,
    );
    return;
  }
  const doc = state.data.documents.find((d) => d.versionId === r.versionId),
    t = state.result?.trace.find((t) => t.recordId === id);
  showDialog(
    r.sourceKey,
    `${doc?.name || "Source document"} · ${r.evidence.reference}`,
    `<div class="actions">${badge(r.state)}<span class="small">${esc(state.section === "exposure" ? "Saved calculation source snapshot" : "Current source record")}</span></div><dl class="definition"><dt>Principal</dt><dd class="amount">${esc(amount(r.amount, r.currency))}</dd><dt>Participation</dt><dd>${esc(r.share ?? "Not supplied")}</dd><dt>Borrower / holder</dt><dd>${esc(r.borrowerId)} / ${esc(r.lenderId)}</dd><dt>Effective date</dt><dd>${esc(r.effectiveDate)}</dd><dt>Obligation</dt><dd>${esc(r.obligationId || "Unresolved")}</dd><dt>Position</dt><dd>${esc(r.positionId || "Unresolved")}</dd>${t ? `<dt>Calculation treatment</dt><dd>${esc(human(t.treatment))}</dd><dt>Contribution</dt><dd class="amount">${esc(amount(t.contribution, r.currency))}</dd>` : ""}</dl><h3>Actual source passage</h3><pre class="source-preview">${esc(r.evidence.text)}</pre><p class="small">${esc(r.evidence.method)} · ${esc(r.evidence.reference)}</p><p class="hash-text">Document ${esc(r.evidence.documentHash)}<br>Passage ${esc(r.evidence.passageHash)}</p><h3>Review basis</h3>${reviewHistory(r)}${r.originalFact ? `<details><summary>Original extracted fact</summary><pre class="source-preview">${esc(JSON.stringify(r.originalFact, null, 2))}</pre></details>` : ""}`,
  );
}
async function inspectPassage(id) {
  const p = await api(at() + "/passages/" + encodeURIComponent(id)),
    doc = state.data.documents.find((d) => d.versionId === p.versionId);
  showDialog(
    doc?.name || "Source evidence",
    `${p.reference} · ${p.extractionMethod}`,
    `${badge("Extracted")}<pre class="source-preview">${esc(p.text)}</pre><p class="hash-text">Document ${esc(p.documentHash)}<br>Passage ${esc(p.hash)}</p>${can("import") ? `<button class="button primary" data-propose-passage="${esc(p.id)}">Propose a financial fact${icon("arrow", 16)}</button>` : ""}`,
  );
}
async function inspectDocument(versionId, offset = 0) {
  const d = state.data.documents.find((d) => d.versionId === versionId);
  if (!d)
    throw new Error("Source version unavailable. Refresh the investigation.");
  const all = await api(
      at() +
        "/documents/" +
        encodeURIComponent(d.id) +
        "/passages?offset=" +
        offset +
        "&versionId=" +
        encodeURIComponent(versionId),
    ),
    ps = (all.passages || all.items || []).filter(
      (p) => p.versionId === versionId,
    ),
    total = all.total ?? ps.length;
  showDialog(
    d.name,
    `Source version ${d.version_no} · ${decimal(d.bytes)} bytes`,
    `${badge("Extracted")}<dl class="definition"><dt>Format</dt><dd>${esc(d.mime)}</dd><dt>Parser</dt><dd>${esc(d.parser)}</dd><dt>Access</dt><dd>${d.restricted ? "Restricted source" : "Investigation access"}</dd></dl><p class="hash-text">SHA-256 ${esc(d.sha256)}</p>${ps.length ? ps.map((p) => `<h3>${esc(p.reference)}</h3><pre class="source-preview">${esc(p.text)}</pre><div class="actions">${can("import") ? `<button class="text-button" data-propose-passage="${esc(p.id)}">Propose a financial fact</button>` : ""}</div>`).join("") : "<p>No passages on this page for this version.</p>"}<div class="actions section-gap">${offset > 0 ? `<button class="button" data-document="${esc(versionId)}" data-offset="${Math.max(0, offset - 100)}">Previous passages</button>` : ""}${offset + 100 < total ? `<button class="button" data-document="${esc(versionId)}" data-offset="${offset + 100}">More passages</button>` : ""}<button class="button" data-download-document="${esc(versionId)}">Download original${icon("down", 15)}</button></div><p class="small">Passage preview is extracted text, not a visual PDF rendering. Original source bytes remain available as an attachment.</p>`,
  );
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function calculate() {
  const operationScope = captureScope();
  const result = await api(at() + "/calculations", {
    method: "POST",
    body: {},
  });
  state.notice = {
    text: "Calculation saved. Every contribution and exclusion is linked to its source and review basis.",
  };
  await load();
  assertScope(operationScope);
  state.section = state.section === "command" ? "command" : "exposure";
  history.pushState(null, "", link(state.section));
  state.result = result;
  render();
}
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const supported = [
    "login",
    "create",
    "upload",
    "review",
    "claim",
    "run-review",
    "grant",
    "global-search",
    "finding",
    "workflow-finding",
    "saved-state",
    "workflow",
    "scenario",
    "entity-resolution",
    "compare",
  ].find((name) => form.hasAttribute("data-" + name + "-form"));
  if (!supported) return;
  event.preventDefault();
  runForm(form, async (data, operationScope) => {
    if (await handleCommandForm(supported, data, form, operationScope)) return;
    if (supported === "login") {
      await api("/api/auth/sign-in/email", {
        method: "POST",
        body: {
          email: String(data.get("email")).trim(),
          password: String(data.get("password")),
        },
      });
      form.querySelector("[name=password]").value = "";
      await start();
      return;
    }
    if (supported === "create") {
      const created = await api(base(), {
        method: "POST",
        body: {
          title: String(data.get("title")).trim(),
          question: String(data.get("question")).trim(),
          lenderId: String(data.get("lenderId")).trim(),
          currency: data.get("currency"),
          asOf: data.get("asOf"),
        },
      });
      state.invId = created.id;
      state.section = "documents";
      formPanel = null;
      state.notice = {
        text: "Investigation created. Import a permitted synthetic source to begin.",
      };
      history.pushState(null, "", link("documents"));
      await load();
      return;
    }
    if (supported === "upload") {
      const file = data.get("file");
      if (!(file instanceof File) || !file.size)
        throw new Error("Choose a nonempty CSV or PDF to import.");
      if (file.size > 4 * 1024 * 1024)
        throw new Error(
          "The file exceeds 4 MiB. Choose a smaller source document.",
        );
      const ext = file.name.toLowerCase().split(".").at(-1);
      if (!["csv", "pdf"].includes(ext))
        throw new Error("Choose a CSV or PDF file.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      assertScope(operationScope);
      let raw = "";
      for (let i = 0; i < bytes.length; i += 16384)
        raw += String.fromCharCode(...bytes.subarray(i, i + 16384));
      const payload = {
        name: file.name,
        mime: ext === "pdf" ? "application/pdf" : "text/csv",
        contentBase64: btoa(raw),
        restricted: data.get("restricted") === "on",
      };
      if (data.get("documentId")) payload.documentId = data.get("documentId");
      const result = await api(at() + "/documents", {
        method: "POST",
        body: payload,
      });
      formPanel = null;
      state.notice = {
        text: `Source imported and extracted. ${result.recordIds?.length || 0} unverified financial claims; human review is required before calculation.`,
      };
      await load();
      return;
    }
    if (supported === "review") {
      const r = state.data.records.find((r) => r.id === form.dataset.recordId);
      if (!r)
        throw new Error(
          "This record is no longer available. Reload the investigation.",
        );
      const payload = {
        expectedRevision: r.revision,
        decision: data.get("decision"),
        reason: String(data.get("reason")).trim(),
      };
      if (
        payload.decision === "accept" &&
        (!String(data.get("obligationId")).trim() ||
          !String(data.get("positionId")).trim())
      )
        throw new Error(
          "Acceptance requires both an economic obligation identity and a holder position identity.",
        );
      for (const k of ["obligationId", "positionId", "supersedes"])
        if (String(data.get(k) || "").trim())
          payload[k] = String(data.get(k)).trim();
      if (payload.decision === "accept")
        payload.facilityId =
          String(data.get("facilityId") || "").trim() || null;
      const correction = {};
      for (const [field, key] of [
        ["correctAmount", "amount"],
        ["correctShare", "share"],
        ["correctDate", "effectiveDate"],
      ])
        if (String(data.get(field) || "").trim())
          correction[key] = String(data.get(field)).trim();
      if (Object.keys(correction).length) {
        if (
          !data.get("correctionPassage") ||
          !String(data.get("correctionQuote")).trim()
        )
          throw new Error(
            "A correction requires an actual source passage and its exact supporting quote.",
          );
        payload.correction = {
          ...correction,
          passageId: data.get("correctionPassage"),
          quote: String(data.get("correctionQuote")),
        };
      }
      await api(at() + "/records/" + encodeURIComponent(r.id) + "/review", {
        method: "POST",
        body: payload,
      });
      state.selectedRecord = null;
      state.notice = {
        text: "Review decision saved with your identity, reason and revision. Original source facts are preserved.",
      };
      await load();
      return;
    }
    if (supported === "claim") {
      const fact = { amountKind: "outstanding_principal" };
      for (const k of [
        "sourceKey",
        "borrowerId",
        "lenderId",
        "amount",
        "share",
        "currency",
        "effectiveDate",
        "obligationHint",
      ])
        fact[k] = String(data.get(k) || "").trim();
      await api(at() + "/claims", {
        method: "POST",
        body: {
          passageId: form.dataset.passageId,
          quote: String(data.get("quote")),
          fact,
        },
      });
      formPanel = null;
      state.section = "review";
      state.notice = {
        text: "Unverified financial claim saved against the actual source passage. Explicit classification and review are required.",
      };
      history.pushState(null, "", link("review"));
      await load();
      return;
    }
    if (supported === "run-review") {
      await api(
        at() + "/runs/" + encodeURIComponent(state.result.id) + "/review",
        {
          method: "POST",
          body: {
            resultHash: state.result.resultHash,
            decision: data.get("decision"),
            reason: String(data.get("reason")).trim(),
          },
        },
      );
      state.notice = {
        text: "Analytical assessment saved against the exact result fingerprint. This is not a financial approval.",
      };
      await load();
      return;
    }
    if (supported === "grant") {
      const payload = { userId: String(data.get("userId")).trim() };
      if (data.get("documentId")) payload.documentId = data.get("documentId");
      await api(at() + "/grants", { method: "POST", body: payload });
      state.notice = {
        text: "Access grant saved for the existing organization member. Other restricted documents retain their own permissions.",
      };
      await load();
    }
  });
});
document.addEventListener("click", async (event) => {
  const target = event.target.closest("button,a");
  if (!target) return;
  if (target.matches("[data-route]")) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button
    )
      return;
    event.preventDefault();
    await navigate(target.href);
    return;
  }
  if (target.hasAttribute("data-close-dialog")) {
    target.closest("dialog")?.close();
    return;
  }
  try {
    if (await handleCommandClick(target)) return;
    if (target.dataset.inspectRecord) {
      inspectRecord(target.dataset.inspectRecord);
      return;
    }
    if (target.dataset.passage) {
      await inspectPassage(target.dataset.passage);
      return;
    }
    if (target.dataset.document) {
      await inspectDocument(
        target.dataset.document,
        Number(target.dataset.offset || 0),
      );
      return;
    }
    if (target.dataset.downloadDocument) {
      const d = state.data.documents.find(
        (d) => d.versionId === target.dataset.downloadDocument,
      );
      if (!d) throw new Error("Source version unavailable.");
      const blob = await api(
        at() +
          "/documents/" +
          encodeURIComponent(d.id) +
          "/versions/" +
          encodeURIComponent(d.versionId) +
          "/download",
        { download: true },
      );
      downloadBlob(blob, d.name);
      return;
    }
    if (target.dataset.proposePassage) {
      const p = await api(
        at() + "/passages/" + encodeURIComponent(target.dataset.proposePassage),
      );
      document.querySelectorAll("dialog").forEach((d) => d.close());
      formPanel = { kind: "claim", passage: p };
      state.section = "evidence";
      history.pushState(null, "", link("evidence"));
      render();
      document.querySelector("[data-claim-form] input")?.focus();
      window.scrollTo(0, 0);
      return;
    }
    if (target.dataset.reviewRecord) {
      state.selectedRecord = target.dataset.reviewRecord;
      state.section = "review";
      formPanel = null;
      history.replaceState(null, "", link("review"));
      render();
      document.querySelector("[data-review-form] select")?.focus();
      window.scrollTo(0, 0);
      return;
    }
    if (target.hasAttribute("data-run-calculation")) {
      target.disabled = true;
      target.setAttribute("aria-busy", "true");
      try {
        await calculate();
      } finally {
        target.disabled = false;
        target.removeAttribute("aria-busy");
      }
      return;
    }
    if (target.dataset.export) {
      const report = await api(
        at() + "/runs/" + encodeURIComponent(target.dataset.export) + "/report",
      );
      downloadBlob(
        new Blob([JSON.stringify(report, null, 2) + "\n"], {
          type: "application/json",
        }),
        "atlas-investigation-" + idShort(target.dataset.export) + ".json",
      );
      state.notice = {
        text: "The evidence-backed calculation report was exported locally.",
      };
      render();
      return;
    }
    if (target.dataset.openRun) {
      const report = await api(
        at() +
          "/runs/" +
          encodeURIComponent(target.dataset.openRun) +
          "/report",
      );
      setReport(report);
      state.section = "exposure";
      history.pushState(null, "", link("exposure"));
      formPanel = null;
      render();
      document.querySelector("#workspace-main")?.focus({ preventScroll: true });
      return;
    }
    if (target.dataset.replay) {
      target.disabled = true;
      try {
        const replay = await api(
          at() +
            "/runs/" +
            encodeURIComponent(target.dataset.replay) +
            "/replay",
        );
        const body = `<dl class="definition"><dt>Replay status</dt><dd>${replay.reproduced ? "Reproduced from saved input" : "Not reproduced"}</dd><dt>Counted once</dt><dd class="amount">${esc(amount(replay.result.countedOnce, replay.result.scope.currency))}</dd><dt>Current input</dt><dd>${replay.currentInputMatches ? "Matches the saved calculation" : "Differs from the historical snapshot"}</dd><dt>Financial rule</dt><dd>${esc(replay.result.engineVersion)}</dd></dl><h3>Result fingerprint</h3><p class="hash-text">${esc(replay.result.resultHash)}</p><p class="small">${esc(replay.boundary)}</p>`;
        showDialog(
          "Historical calculation replay",
          "Saved run " + idShort(target.dataset.replay),
          body,
        );
      } finally {
        target.disabled = false;
      }
      return;
    }
    const action = target.dataset.action;
    if (!action) return;
    if (action === "show-password") {
      const input = document.querySelector("[data-login-form] [name=password]");
      if (input) {
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        target.setAttribute("aria-pressed", String(visible));
        target.setAttribute(
          "aria-label",
          visible ? "Hide password" : "Show password",
        );
      }
      return;
    }
    if (action === "menu") {
      const open = document
        .querySelector(".app-shell")
        .classList.toggle("menu-open");
      target.setAttribute("aria-expanded", String(open));
      if (open) document.querySelector(".sidebar [aria-current=page]")?.focus();
      return;
    }
    if (action === "close-menu") {
      document.querySelector(".app-shell")?.classList.remove("menu-open");
      document
        .querySelector("[data-action=menu]")
        ?.setAttribute("aria-expanded", "false");
      document.querySelector("[data-action=menu]")?.focus();
      return;
    }
    if (action === "dismiss") {
      state.notice = null;
      render();
      return;
    }
    if (action === "create") {
      formPanel = { kind: "create" };
      state.selectedRecord = null;
      state.section = "investigations";
      history.pushState(null, "", link("investigations"));
      render();
      document.querySelector("[data-create-form] input")?.focus();
      window.scrollTo(0, 0);
      return;
    }
    if (action === "upload") {
      if (!state.invId || !state.data) {
        showNotice(
          "Select or create an investigation before importing source material.",
          true,
        );
        return;
      }
      formPanel = { kind: "upload" };
      state.section = "documents";
      history.pushState(null, "", link("documents"));
      render();
      document.querySelector("[type=file]")?.focus();
      window.scrollTo(0, 0);
      return;
    }
    if (action === "cancel-form") {
      formPanel = null;
      render();
      return;
    }
    if (action === "back-review") {
      state.selectedRecord = null;
      render();
      return;
    }
    if (action === "review") {
      await navigate(link("review"));
      return;
    }
    if (action === "calculate") {
      target.disabled = true;
      try {
        await calculate();
      } finally {
        target.disabled = false;
      }
      return;
    }
    if (action === "trace") {
      document.querySelector("#calculation-trace")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
      return;
    }
    if (action === "refresh") {
      await load();
      return;
    }
    if (action === "signout") {
      target.disabled = true;
      try {
        await api("/api/auth/sign-out", { method: "POST", body: {} });
        clearPrivate();
        location.assign("/login");
      } catch (e) {
        target.disabled = false;
        throw e;
      }
      return;
    }
  } catch (e) {
    if (e instanceof StaleScope) return;
    if (state.user) showNotice(e.message, true, e.details);
    else {
      const err = document.querySelector(".form-errors");
      if (err) err.textContent = e.message;
    }
  }
});
document.addEventListener("change", async (event) => {
  const target = event.target;
  try {
    if (target.matches("[data-case-select]")) {
      changeScope();
      formPanel = null;
      state.selectedRecord = null;
      state.invId = target.value || null;
      state.filter = "";
      state.statusFilter = "all";
      history.pushState(null, "", link(state.section));
      await load();
    }
    if (target.matches("[data-tenant-select]")) {
      changeScope();
      state.tenantId = target.value;
      state.invId = null;
      await navigate(link("overview", null));
    }
    if (handleCommandChange(target)) return;
    if (target.matches("[data-status-filter]")) {
      state.statusFilter = target.value;
      document.querySelector("[data-filter-body]").innerHTML = reviewRows(
        state.data.records,
      );
    }
    if (target.matches("[data-review-form] [name=decision]")) {
      const form = target.form,
        accept = target.value === "accept";
      form.querySelector("[name=obligationId]").required = accept;
      form.querySelector("[name=positionId]").required = accept;
    }
  } catch (e) {
    showNotice(e.message, true, e.details);
  }
});
document.addEventListener("input", (event) => {
  const target = event.target;
  if (
    target.matches('[data-workflow-finding-form] [name="text"]') &&
    state.taskFinding &&
    !state.taskFinding.saving
  ) {
    state.taskFinding.text = target.value;
    return;
  }
  if (target.matches("[data-command-query]")) {
    state.inspection.query = target.value;
    const body = document.querySelector("[data-command-records]");
    if (body) body.innerHTML = commandRecords();
    return;
  }
  if (!target.matches("[data-search]")) return;
  state.filter = target.value;
  const body = document.querySelector("[data-filter-body]");
  if (body)
    body.innerHTML =
      target.dataset.search === "review"
        ? reviewRows(state.data.records)
        : evidenceRows(passages());
});
// WebKit's touch viewport does not consistently scroll focused overflow regions
// with arrow keys. Keep table navigation available without intercepting cell controls.
document.addEventListener("keydown", (event) => {
  const region = event.target;
  if (
    !region.matches?.('.table-wrap[tabindex="0"]') ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  if (
    !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) ||
    region.scrollWidth <= region.clientWidth
  )
    return;
  event.preventDefault();
  const step = Math.max(80, region.clientWidth * 0.6);
  region.scrollLeft =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? region.scrollWidth
        : region.scrollLeft + (event.key === "ArrowRight" ? step : -step);
});
document.addEventListener("keydown", (event) => {
  if (
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === "k" &&
    state.user
  ) {
    event.preventDefault();
    openGlobalSearch();
  }
  if (event.key === "Tab" && document.querySelector(".app-shell.menu-open")) {
    const items = [
      ...document.querySelectorAll(".sidebar a,.sidebar button"),
    ].filter((x) => x.getClientRects().length);
    const first = items[0],
      last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if (
    event.key === "Escape" &&
    document.querySelector(".app-shell.menu-open")
  ) {
    document.querySelector(".app-shell").classList.remove("menu-open");
    document
      .querySelector("[data-action=menu]")
      ?.setAttribute("aria-expanded", "false");
    document.querySelector("[data-action=menu]")?.focus();
  }
});
window.addEventListener("popstate", () =>
  navigate(location.href, { replace: true }),
);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    changeScope();
    state.loadToken++;
    state.data = null;
    state.result = null;
    start();
  }
});
start();

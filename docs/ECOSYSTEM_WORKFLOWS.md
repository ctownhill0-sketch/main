# AI Workforce, Relay and Signet public concepts

These are functioning browser-local workspaces within the existing Asset-based public website. They do not invoke AI, authenticate identity, route real approvals or operate financial infrastructure. The source `site/` directory, server, private routes and retained backups were not changed by this work.

## Direction contract

THESIS: make a visitor operate a small, accountable workflow, with a visible question, permitted evidence and a bounded human-review outcome. These are Operate surfaces inside Persuade product pages.

OWN-WORLD: retain the pinned Asset Host Grotesk, #090b09 ground, #131517 surfaces, quiet neutral text, restrained green-neutral selection and 12–16px outer radii. Use intrinsic detail rows and clear divisions to make a coherent workspace.

STORY: choose the role or entity, inspect authored sample notes, retain a missing-information state, record a local human decision and inspect or reverse its history.

FIRST VIEWPORT: product-specific centered headline, development disclosure and a three-part conceptual composition. Each demonstration follows with a full-width workspace. AI uses a role rail and evidence/proposal split; Relay uses instruction context beside its review; Signet uses entity context beside document provenance. Mobile stacks those actual working regions.

FORM: seed: none (pinned). The owner specifies “The existing Asset design is APPROVED. Do not replace it.” The subagent used that supplied direction without a separate user interview; root owns the overall page composition and review.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

This contract is development documentation only. No generated bitmap is shipped by these three workspaces. All visual marks and relationship geometry are native SVG/CSS authored for the page; they are not raster illustrations or exported product screenshots.

## Files and integration contract

| File | Responsibility |
| --- | --- |
| `content/workflow-samples.mjs` | Authored fictional notes, five roles and ten task records; pure deterministic reducers for all three workspaces |
| `lib/workflow-experiences.mjs` | Escaped server-rendered markup; exports `renderAIWorkforce()`, `renderRelayExperience()`, `renderSignetExperience()` and optional `renderWorkflowHero(kind)` |
| `runtime/workflow-experiences.js` | Self-binding native DOM behavior, text-only updates, keyboard focus recovery and local in-memory state |
| `runtime/workflow-experiences.css` | Scoped Asset adaptation plus explicitly identified actual Verity declaration transplants |
| `tests/workflow-experiences.test.mjs` | Meaningful state-boundary and disclosure tests |

Root owns the route/server integration. Current destination paths are `/products/ai-workforce` (with existing `/products/ai-analysts` retained as an alias), `/products/relay` and `/products/signet`. `renderWorkflowHero('ai')` and `'ai-workforce'` both select the AI introduction; `'relay'` and `'signet'` select their own introductions. Renderers return page sections rather than a header/footer or document shell.

The browser module imports the explicitly served `/content/workflow-samples.mjs`. It binds elements matching `[data-workflow="ai"]`, `[data-workflow="relay"]` or `[data-workflow="signet"]` and records `data-workflow-bound="true"`. A WeakSet prevents duplicate event binding when the inherited Framer runtime changes the DOM. A child-list observer handles late native content; no attribute observer or repeating loop is used.

## Actual source reuse and reconstruction

The original extracted source was inspected directly, including its compiled behavior and exact stylesheet declarations. The retained evidence is `artifacts/ecosystem-workflows/verity-request-source.json`. The source is a compiled Framer component, not an editable standalone React component. Its native source dependencies include the original React, Motion and Framer bundles plus its generated providers/components.

Source file:

`artifacts/buildout/sources/verity/assets/framerusercontent.com/sites/7lub3nG3yElnEd1hN8WT7n/-9N_4_F-puUpwdEKjiFSEw22CYB2svt1phzdQKwgL0s.01Ao-_bw.mjs`

SHA-256: `7c1d4285ef5027cd34a7fe0f925b0eefd666af94060da23e332da5f64c1b2b01`.

| Original implementation | Destination | What was reused | What was adapted or rebuilt |
| --- | --- | --- | --- |
| Verity `framer-s58YK`, Request component `Xo`, Detail 1/2/3 `.framer-3gu3m7`, `.framer-1q0ryvr`, `.framer-qebjvc` | `.sw-wf-source-row` in Relay instruction context | Actual row declarations: centered flex row, no wrapping, 40px height, space-between, zero padding, relative position and full width; scoped selector remap | A separate override changes height to a minimum, restores intrinsic long text and adds Asset dividers. Mobile uses stacked label/value rows. Semantics become `dl`/`dt`/`dd`. Original commercial/requester text is omitted. |
| Verity Request Actions → Buttons → Choices `.framer-1czc6uu` | `.sw-wf-choices` across the three workspaces | Actual centered row declarations, flex-none, horizontal flow, 10px gap, start justification and zero padding | Source absolute insets are replaced by relative intrinsic positioning; wrapping and 44px minimum targets are added. Original visual divs become real buttons. Source pill buttons are adapted to existing Asset control geometry. |
| Verity Request `zo={delay:0,duration:.3,ease:[.22,1,.36,1],type:'tween'}` at byte offset 151898; Choices at offset 167870 | Human-review control entry in `.sw-wf-workspace[data-phase="review"] .sw-wf-choices` | Actual 300ms duration and cubic easing values | Native CSS reconstruction adds a 4px entry and opacity .65→1. The source used its tween for Choices opacity variants; this is not a byte-identical motion effect. Reduced motion disables it. |
| Verity Request named variants Waiting, Idle, Start, Cursor, Press, Approved, Notified | AI proposal review / Relay review-only handoff / Signet incomplete outcome | The specific details → choices → recorded-outcome presentation pattern | The state logic is entirely authored native JavaScript. Inspection found the source automatically advances via delayed variant callbacks (1150/1000/300/600ms) and displays a fictional notification. None of those automatic approvals, cursor theatre, delivery claims or timers is imported. Every consequential state here requires a visitor action. |

The existing Saro product-navigation and Verity flow-tour fragments remain root-owned and documented in `docs/BUILDOUT_SOURCE_COMPONENTS.md`; this file does not claim to have ported them again. No entire template runtime, external code package, photograph, requester portrait, person, customer claim, fake notification, price or third-party integration is imported by these workspaces.

The first static-source capture (`verity-request-original.png`) is blank: the original scroll-linked ancestor and inactive Decision stage have opacity zero before their runtime runs. That attempt is retained, rather than represented as a successful visual comparison. Isolating the unchanged static component also leaves its initial internal state invisible.

The follow-up `inspect-verity.mjs` executes the **actual original compiled Verity runtime** through Playwright request interception backed only by the extracted local files. No reference server or public transport change was needed. It fulfills original resources from disk, blocks account/editor/telemetry/worker/mutation requests and aborts every uncaptured request. It opens the original “You make the call” tour control and captures the actual source Choices and Approved/Notified states in `verity-request-runtime-choices.png` and `verity-request-runtime-approved.png`. The final report records 63 fulfilled local resource requests, no page errors, and a list of uncaptured image requests that were aborted; no external traffic was sent. Those image limitations apply to the complete source page and are not hidden by the captures.

The actual rendered source was inspected beside destination screenshots. Its three concise detail rows, side-by-side choices and changed outcome provide the specific source pattern reused here. Asset replaces Verity’s warm palette, serif title and pill controls. STONEWARD’s deliberate manual actions replace the source’s observed automatic cursor/approval/notification sequence. The original source’s named people, portrait and Slack claim appear only in offline evidence and never in the delivered renderers. The original source runtime is used for this comparison only; it is not imported into the STONEWARD site.

## Authored sample-data inventory

The latest user brief explicitly authorizes fictional data for working public product concepts. These records were newly authored for that workshop, not recovered from the old application or presented as institutional source documents. They are separate from Bramvox and Splendrel: neither canonical name, figure, ownership claim, financial facility nor denominator is used in these modules.

| Dataset | Contents | Explicit absences |
| --- | --- | --- |
| Workforce workshop | Packet index, draft terms note and review-routing note; a quarterly review cadence; a referenced but absent amendment | No executed agreement, loan amount, borrower, real institution, real person, private file or external research |
| Workforce tasks | Two predefined tasks for each of Credit, Risk, Research, Document and Operations; each names source ids, a prewritten evidence statement, a suggested human-review question and missing information | No model-generated output, live AI employee, real analysis or credit/risk/legal decision |
| Relay workshop | A non-executable packet-routing review instruction, preparer/reviewer categories and an absent supporting schedule | No amount, account, beneficiary, payment date, bank, actual recipient, settlement instruction, real approval or transmission |
| Signet workshop | Alderpoint Workshop Entity and Workshop Holding Entity; a synthetic parent relationship; representative categories; source-note and missing-evidence categories | No ownership percentage, actual beneficial owner, real person, identifier, jurisdiction, registry extract, official identity document or verification result |

All sample notes are available in the page for direct inspection. They deliberately describe their own fictional status and limits. Missing records do not silently appear after a state change.

## Meaningful state and permission boundaries

AI has five selectable analyst roles and two tasks per role. A task must have every required sample source permitted before it can start. Permissions lock once it starts. The visitor manually advances Check scope → Inspect evidence → Human review, can interrupt/resume without background work, and can approve, reject or request changes. A requested change reopens the **same prewritten** proposal with the reviewer’s note; it does not imply generation. Approved/rejected local decisions can be reversed. Role/task changes open a new draft while retaining local action history. Reset clears everything.

Relay requires opening each record before its review acknowledgement is available. All three acknowledgements are required before the check stage can advance. The visitor then reviews the missing schedule and chooses to carry the exception into a review-only handoff or return the packet to preparation. A local review record retains the unresolved exception; a reviewer can return/reopen it. There is no execution state. The stage strip explicitly says the gap remains open after exception review.

Signet requires opening and acknowledging each document category, including the category with missing evidence. It can only record an **incomplete** review, never a verified/certified identity. Switching profiles clears per-entity acknowledgements because their evidence gaps differ. Reopening and reset are available. The holding profile does not draw an unknown parent as a fabricated entity node.

Notes are limited to 800 characters. Server-authored plain strings are escaped. Browser updates use `textContent`, `createElement` and text nodes, including user notes and history: no user string is inserted through `innerHTML`. State, notes and event history exist only in page memory, with an 80-event cap. No local/session storage, cookie, URL serialization, database, clipboard, upload, model, fetch, timer, payment, message or mutation endpoint is used. Reload/reset clears page state. No contact delivery is configured by this work.

## Interaction test hooks

All buttons are scoped beneath the relevant `data-workflow` root and use `data-wf-action`. Selection values are in `data-value`.

| Workspace | Main action sequence | Expected outcomes |
| --- | --- | --- |
| AI | `ROLE` values credit/risk/research/document/operations; select `[data-wf-task]`; `START`; `NEXT`; `NEXT`; `DECISION` value approved/rejected/changes | Root `data-phase`: ready → working → review → selected decision; `INTERRUPT`/`RESUME`; `REOPEN` reverses approved/rejected; `REVISE` reopens changes |
| Relay | `RECORD` + `CHECK` for instruction/authority/exception; `ADVANCE` twice; `DISPOSITION` carry; `ADVANCE`; `DECISION` record | prepared → checked → exception → review → recorded. The ADVANCE button is disabled when records/disposition are missing. Return decisions reopen prepared; REOPEN reopens review. |
| Signet | `DOCUMENT` + `CHECK` for structure/mandate/beneficial; `REVIEW` | open → incomplete, with evidence outstanding. `PROFILE` values alder/holding resets that profile’s checks. `REOPEN` opens review. |

Common hooks: `[data-wf-note]`, `[data-wf-notice]`, `[data-wf-history-count]`, `[data-wf-history-list]`, `[data-wf-saved-note-text]`, and `RESET`. Keyboard activation uses native buttons/selects/inputs. Controls hidden by a transition return focus to the next available workflow action. History uses native disclosure semantics; source selectors expose `aria-pressed`; workflow steps use `aria-current="step"`; action notices use a polite live region. No screen-reader certification is implied.

## Verification record

- `node --test tests/workflow-experiences.test.mjs`: **11 tests passed**. Coverage includes all ten task/role combinations, source permission denial, interruption, reversible decisions, unknown-action boundaries, Relay no-skip checks/open-exception retention and Signet incomplete-only review.
- `node --check` passed for the data module, server renderer and browser module.
- Actual integrated Chromium run: `WORKFLOW_QA_BASE=http://127.0.0.1:3205 node artifacts/ecosystem-workflows/verify.mjs`: **22 checks passed**, including all three routes at 1440/1024/768/390/320, complete interactive workflows at 1440 and 320, and reduced-motion/keyboard continuation at 390. The final stable-preview run recorded no page/console errors, offsite/mutation requests or viewport overflow. Notes containing an HTML/script payload remained literal text without execution.
- First visual review caught a global-selector conflict: primary text inherited white against the light button surface. Explicitly scoped button foregrounds corrected it. Follow-up computed style confirms #090b09 on #e4e4e4 for the hero anchor; primary actions and secondary actions are covered by scoped counterparts. Initial captures precede this correction; the corrected recapture/report is recorded in the same ignored directory.
- A subsequent run during root integration hit one development-watcher restart and two narrow Relay hero overflows introduced by the root-owned industry-page styling. Its actual failures remain in `report-postfix-restart-failures.json`. Inspection traced the Relay problem to a mobile flex layout lacking `flex-direction:column`; root added that declaration in `runtime/industry-pages.css`. The final 22-check stable-preview run passes after that correction. Neither failed attempt is silently relabeled a pass.
- Real screenshots were inspected for desktop workspace structure, narrow stacked reading order, incomplete/recorded outcomes and retained exception notes. Tall locator screenshots contain the real sticky website header at the browser’s capture scroll position. Full-page screenshots supplement them so that artifact behavior is not mistaken for workspace chrome.

Evidence is retained under ignored `artifacts/ecosystem-workflows/`. This focused workstream does not substitute for root’s final build, HTTP, whole-site browser run and visual review. Chromium emulation is not physical-device, Safari/Firefox, native screen-reader or legal/regulated-service verification.

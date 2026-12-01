# 03: Live preview research

Recorded 19 November 2026 with `node scripts/capture-live-previews.mjs`.
- Each source's published URL comes from the `og:url` / canonical tag in its own export. The archive hostname was only a clue.
- Each site was opened in Chromium at 1440 and 390 px. The script recorded HTTP status, title, rendered text and internal links, and captured scrolled slices (up to 8 desktop and 6 mobile).
- Screenshots: `artifacts/27-framer-library-20261119/live/`. Raw data: `live/report.json`.

**All 25 distinct sources rendered live at both widths**, and every title matched its export. No archived capture had to stand in for a missing preview.

**Scope note.** I reviewed each homepage visually (opening view plus scrolled slices) and recorded each site's internal pages. I did **not** open every internal page of every source live, test every hover state, or watch every animation. The marketplace listings were not opened separately: the published previews themselves were inspected.

| Source | Verified preview | Rendered 1440 / 390 | Title | Internal pages found | Design and behaviour observed | Assessment |
| --- | --- | --- | --- | ---: | --- | --- |
| accrue | https://accrue.framer.ai/ | ✔ / ✔ | Accrue | AI SaaS Platform for Finance Analytic | 14 | Light finance-AI SaaS: Ask/answer panels, document-format chips, research blocks. | Already integrated (Ask Atlas, document story). Preserve existing. |
| agentlab | https://agentlab.framer.ai/ | ✔ / ✔ | Amani — AI Workflow & Automation Platform | 13 | Actually "Amani": light blue-gradient agent-builder SaaS, metric charts, logo walls. | Generic; no public footprint. Reject: AI Workforce already exceeds it. |
| alphaos | https://alphaos.framer.website/ | ✔ / ✔ | AlphaOS - AI Developer Tools Saas Template | 26 | Pastel AI developer-tools SaaS: coding workspace, gradients. | Company V2 / Contact V1 / directory already integrated. Preserve existing. |
| augment | https://augment.framer.media/ | ✔ / ✔ | Augment — SaaS / Fintech Framer Template | 10 | Dark fintech: architectural photography, dark dashboard screenshots. | STONEWARD photographic root. Unused architecture remains (documented). Preserve. |
| autonoma | https://autonoma-ai.framer.website/ | ✔ / ✔ | Autonoma | 23 | Light AI-agent SaaS: stock people, node diagrams, statistics. | Reject (generic, node diagrams). |
| avra | https://avra.framer.website/ | ✔ / ✔ | AVRA — The AI agent that shows its work | 9 | Dark/lime agent site: "Running. Logged. Reversible." The Ledger: every action has a timestamp, a status and an owner. Draft / Route / Flag / Follow Up / Report. | Adapt the ledger concept for the analyst workspace record. Lime palette and claims rejected. |
| axon | https://axon-template.framer.website/ | ✔ / ✔ | Axon | 19 | Dark dev-agent site with nature photography, agent execution panel. | Axon execution scene already integrated on Atlas/AI Workforce. Preserve existing. |
| ballance | https://ballance.framer.website/ | ✔ / ✔ | Ballance - Move payments without friction | 15 | Colourful payments site: classical architecture photos, line illustrations. | Selected photos already used. Palette rejected. |
| crewmate | https://crewmate-ai.framer.website/ | ✔ / ✔ | Crewmate — The work gets done. You just approv | 19 | Light/dark agent site: crew cards with 3D emblems (the retired AI Workforce emblems), day timeline, "Anything that sends, pays or deletes waits for you" asks-first toggles + approval card, "Every click is on the record" audit table. | Adapt asks-first + on-the-record for the analyst workspace. Emblems rejected (already removed). |
| fantom | https://fantom.framer.website/ | ✔ / ✔ | Fantom AI - Agentic AI Platform Framer Templat | 0 | Single-page light AI SaaS, blue gradients, node graphics. | Reject. |
| flowpath | https://flowpath.framer.ai/ | ✔ / ✔ | Flowpath - AI Automation Framer template | 32 | Light AI automation SaaS: metrics, stock people. | Reject. |
| fluxo | https://fluxo-fintech.framer.website/ | ✔ / ✔ | Fluxo — Payments infrastructure for modern com | 18 | Lime/white payments infrastructure: big numbers, card visuals, marquee. | Reject (consumer fintech identity). |
| focusbrand | https://focusbrand.framer.website/ | ✔ / ✔ | Focus Brand Studio: brand identity and digital | 15 | Dark cinematic brand studio: mountain, stone, candle photography, editorial pacing. | Journal already integrated. Adapt: unused mountain/doorway photographs for Strata and the evidence article. |
| fuse | https://fuse-fintech.framer.website/ | ✔ / ✔ | Fuse — Financial Operating System for Modern T | 19 | Light financial-OS SaaS dashboard, integration logos. | Reject (light SaaS). |
| sluice | https://getsluice.framer.website/ | ✔ / ✔ | Sluice: real time pipelines with exactly once  | 12 | Dark/amber data pipelines: "Sent three times. Landed once.", exactly-once delivery, dotted streams. | Reference only: the dedup concept echoes counted once, but the visual is the dotted node/stream style the owner rejects. NOTE: the archive is a data-pipeline product, not a consent/permissions product. |
| labrina | https://labrina.framer.website/ | ✔ / ✔ | Labrina — AI Consulting & Automation Framer Te | 12 | Light AI consulting with pink/purple geometry. | Suitability section already integrated. Preserve existing. |
| lateral | https://lateral.framer.media/ | ✔ / ✔ | Lateral — SaaS Framer Template | 10 | Finance assistant SaaS, phone hero, architectural cards. | Atlas exposure story already integrated. Preserve existing. |
| kassa | https://minimum-elements-843475.framer.app/ | ✔ / ✔ | Kassa · Finance operations for small businesse | 22 | Small-business finance: lifestyle portraits (falconer, makers), pricing. | Reject (lifestyle imagery). |
| nerdstack | https://nerdstack.framer.website/ | ✔ / ✔ | Nerdstack | 29 | Light dev-tool SaaS, orange gradients, docs UI. | Reject. |
| platform | https://plat-form.framer.ai/ | ✔ / ✔ | Platform® — Modular Landing Page | 12 | Dark/orange modular landing: metallic renders, glowing objects. | Reject (metallic objects already removed). Structural process already used. |
| salix | https://salix.framer.website/ | ✔ / ✔ | Salix -Multi-layout SaaS & Startup Framer Temp | 11 | Light sales SaaS: dashboards, multiple layouts. | Reject (duplicate across batches; sales-ROI claims). |
| slate | https://slate-template.framer.website/ | ✔ / ✔ | Slate - Premium SaaS Website Template | 20 | Dark product SaaS with mega-menu. | Mega-menu already integrated. Preserve existing. |
| strand | https://strand.framer.website/ | ✔ / ✔ | Strand - AI Data Intelligence Platform | 14 | Dark data-intelligence: particle shader, Pulse risk. | Atmosphere + risk story already integrated (atmosphere repaired). Preserve existing. |
| vectura | https://vectura.framer.website/ | ✔ / ✔ | Vectura – Smarter Financial Operations for Mod | 15 | Light/dark financial operations: Smart Approvals, Role Management, expense table with approval states. | Review moment already integrated. Preserve existing; its approval table is a reference. |
| verkas | https://verkas.framer.website/ | ✔ / ✔ | Home | 7 | Dark VC firm: dusk city-skyline photography, serif type, team portraits. | Adapt: unused skyline photographs for articles/Nexus. Portraits rejected. |

## Identity corrections

- `agentlab.framer.ai` is **Amani** (its live and archived titles agree).
- `minimum-elements-843475.framer.app` is **Kassa**.
- `getsluice.framer.website` is **real-time data pipelines** ("Every event, from every source, delivered exactly once"). It is **not** a financial data permissions or consent product, so the directive's Sluice ideas (consent, grants, access boundaries) are not present in this source.

## Benchmark note

External sites such as Stripe were **not** studied in this session. Your directive lists them as inspiration only, and no external code, artwork or branding was used.

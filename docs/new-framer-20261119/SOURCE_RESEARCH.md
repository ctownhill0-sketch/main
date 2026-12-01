# Ten new Framer sources: component research

Recorded 19 November 2026. Each source was opened in Chromium through a loopback-only preview, with every external request blocked, and captured as viewport slices at 1440 px. The captures are in `artifacts/new-framer-20261119/originals/`. Computed geometry and behaviour were measured where they mattered. Decisions and scores are in [COMPONENT_SCORECARD.json](COMPONENT_SCORECARD.json).

**What was not inspected.** The scope was every archive's homepage, plus the specific high-priority files named below. I did **not** individually open all 244 captured pages. All 244 are inventoried in SOURCE_MANIFEST.json (paths and hashes), but the remaining pages were not reviewed visually.

## Orchid (priority 1)

Inspected `index.html` (11 slices) and the text of `journal/{meridia-contract-audit,citations-you-can-click,why-orchid-reads-before-it-answers}`. Captured with 0 page errors.

- **"Connections found" card (Documents section).** Typed verdict rows (CONFLICTS WITH / MATCHES / NOT SUPPORTED BY), each pairing two reference chips, over a stack of PDF/DOC/CSV cards. It is a *list*, not a node graph. **Adapted** for Atlas.
- **Hero cited-answer card.** Question, a "Three clauses…" heading, findings with § chips, and a source-chip footer. **Reference only**: Ask Atlas already does this, and the "Thought for 6 s" framing implies a live model.
- **Reasoning trace.** A proportional four-colour bar for Read / Reason / Verify / Answer. **Adapted** as Relay's phase strip, without timings.
- **Journal pages.** Plain article text. Rejected: their content is fictional customer stories and model claims (a million tokens, three times fewer errors).
- Business claims (model, context size, SOC 2, 40+ languages, benchmarks, pricing) and the flower imagery were **not used**.

## Pixkit (priority 2)

Inspected `components/{call-to-action,image-card,photo-box,feature-accordion,tabs,project-accordion,menu}` and `homepages/original`.

- **Call To Action.** Measured geometry: 1170×440 px, 15 px radius, 80 px padding (40 px at 390), 48 px heading at −0.04em. **Adapted** as the shared product closing panel.
- **Features Accordion** (horizontally expanding photo panels) is the strongest pattern. **Reference only**: it would replace the established Solutions list and needs new per-industry photography.
- **Image Card and Photo Box** (product-in-hand shots, icon tiles): **rejected** as generic.
- **Tabs, Project Accordion, Dynamic Card, Sliding Text, Menu:** **reference only**. STONEWARD's existing controls and the Slate mega-menu are stronger, and sliding text would keep financial content moving.
- The three files over 5 MB (including the 24 MB JPEG) were not imported.

## Sightline (priority 3)

Inspected `/` and `/customers`. **Behaviour actually tested in the capture:**

| Control | Result |
| --- | --- |
| Search | Works (11 → 2 rows for "ethan") |
| Status filters | Work |
| CSV export | Works (`customers.csv` download) |
| ⌘K command palette | Opens a dialog |
| Row navigation | Rows link to customer pages |
| Column sort | **Not confirmed**: a click on MRR did not change my first-row reading |
| Pagination | Control present; capture shows "Page 1 of 1" |

**Decision:** reference only for public pages. STONEWARD has no genuine record set large enough for a searchable table, and populating one would invent data. Only the **export mechanic** is adapted, on the three genuine Bramvox figures.

## Ordina (priority 4)

`index.html`: "Workflows are scattered." followed by a scroll-revealed "Ordina brings everything together…" sentence. **Adapted** for Relay's problem/resolution narrative. Its smartphone hero, logo wall, statistics and pricing were rejected.

## AI Supply (priority 5)

`use-cases/index.html`: a sticky category index (Finance ops / E-commerce / …) with structured entries (Outcome, Stack, Workflow steps). **Adapted** as the AI Workforce analyst index. Automation outcomes, tool stacks, ROI figures and the autonomous-agent framing were rejected.

## Ayro (priority 6)

`/` and `features/inbox`: a light CRM on colourful gradients. The **record field / status pill pattern** was adapted for Relay's exception record. Everything else (CRM records, people, pricing) was rejected. It did not replace any Vectura layout.

## Uneo (priority 7)

`/`: a white AI-SaaS homepage with a shader backdrop ("Explore Adaptive Visuals"). **Reference only.** It would introduce a second WebGL system next to the Strand atmosphere, which you asked me to avoid.

## Basis (priority 8) and Agent Kit (priority 9)

Inspected `documentation/components` and `agent-kit/components`: dark component documentation covering button variants, link styles and form button states (default / loading / disabled / success / error). **Used as audit yardsticks.** Their "skills" pages document Framer Agent skills; no skill files are present in either export.

## Salix (priority 10)

A **duplicate** of the retained export (see SOURCE_INVENTORY.md). Not re-extracted, and no new component was found.

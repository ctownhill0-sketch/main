# STONEWARD GENESIS — GLOBAL MONOCHROME DESIGN AUDIT & ANIMATION UPGRADE

## IMPORTANT: PRESERVE THE WEBSITE, FIX THE VISUAL INCONSISTENCIES

The full STONEWARD website is progressing well. I like the design, layouts, branding, and source-derived components.

However, I have noticed a significant visual consistency problem.

Some sections use green accent colors, others use bright white backgrounds, and some use orange, blue, or multicolored graphics that do not fit the STONEWARD brand.

I want a **complete site-wide color consistency audit** and substantial improvements to the motion and animations.

**STONEWARD should be a BLACK-FIRST, predominantly black-and-white institutional technology website.**

Do not redesign or restart the website.

Do not remove existing blocks, pages, components, or working interactions.

Improve their appearance and animation while preserving the approved Asset-based foundation.

---

# 1. ESTABLISH THE DEFINITIVE COLOR SYSTEM

Use this as the primary interface design direction.

### Backgrounds

Primary background:
`#050505` to `#0B0B0B`

Secondary surfaces:
`#111111` to `#151515`

Raised cards:
`#171717` to `#1C1C1C`

Subtle borders:
`#262626` to `#303030`

### Typography

Primary headings:
`#FFFFFF`

Primary body text:
`#F1F1F1`

Secondary text:
`#A8A8A8`

Muted labels:
`#777777`

### Interactive components

Primary buttons:
White background with black text.

Secondary buttons:
Black or charcoal backgrounds with white text and subtle borders.

Hover states:
Use neutral surface elevation, subtle border brightness, opacity, or restrained motion.

Selected states:
White or silver emphasis, not a bright green fill.

Focus states:
High-contrast accessible outlines consistent with the monochrome design.

### Important rule

**BLACK MUST DOMINATE.**

The website should feel like premium institutional technology with a restrained architectural identity.

Avoid making half the website bright white.

Do not replace every dark section with a white dashboard.

Use light backgrounds only when a deliberate, exceptional contrast moment is truly necessary.

---

# 2. REMOVE INCONSISTENT GREEN BRAND ACCENTS

I have seen green accents appearing across some sections.

I do not want bright green to become STONEWARD's primary brand color.

Inspect the entire website for:

- Green section indicators
- Green pills
- Green buttons
- Green decorative dots
- Green icons
- Green borders
- Green gradients
- Green backgrounds
- Green active states
- Inconsistent green hover effects

Convert decorative and brand-related green to white, silver, or muted gray.

Also audit unrelated orange, blue, purple, and multicolored interface accents.

Do not simply run a global grayscale CSS filter over the website.

Use proper design tokens and update the actual component styles.

Retain semantic meaning through labels, symbols, and contrast. If a status indicator genuinely needs color for accessibility or safety, document that exception rather than silently stripping its meaning.

**The default appearance must be monochrome.**

---

# 3. PRESERVE THE ORIGINAL ASSET ARTWORK

This requirement is important.

I love the original Asset template's:

- Golden landscapes
- Architectural imagery
- Background photographs
- Layered illustrations
- Premium visual compositions
- Image-based product storytelling

Keep those original photographic assets.

They provide beautiful cinematic contrast against the dark website.

Do not apply grayscale filters to Asset's original photos just because the UI is monochrome.

The monochrome design system applies primarily to interface surfaces, typography, controls, decorative UI elements, and custom dashboards.

The photographs are intentional artwork and should retain their original appearance.

---

# 4. COMPLETELY IMPROVE THE "SCATTERED CONTEXT" ANIMATION

On the Company page, there is a section titled:

**From scattered context to a bounded review.**

It currently features a large bright white panel containing scattered floating cards.

Examples include:

- Unscoped calculation
- Repeated obligation
- Assumed relationship
- Unresolved identity
- Missing agreement
- Which date applies?
- Who reviewed this?
- Unclear boundary

I like the conceptual idea and want to KEEP IT.

However:

**The panel is too white for the rest of the website, and the visual experience does not appear animated.**

Rebuild its presentation as a beautiful, dark, interactive demonstration.

### New visual design

Replace the large white background with a deep black or charcoal panel.

Use:

- Black background
- Very subtle dotted or grid texture
- Gentle gray radial illumination
- Thin silver lines
- Off-white floating cards
- Charcoal card interiors
- White typography
- Monochrome icon treatments
- Subtle elevation and depth
- Thin connecting lines where meaningful

The cards should not become generic dark rectangles.

Preserve the sophisticated layering, angled positions, spacing, and visual personality.

Make the entire composition look like an expensive, custom-engineered interface.

### Actual animation sequence

When the section enters the viewport:

**Stage 1 — Scattered information**

Individual cards appear in staggered order.

They enter from slightly different positions with subtle rotation and opacity changes.

Use spring-like movement or carefully tuned easing.

**Stage 2 — Active uncertainty**

The scattered cards should have gentle individual motion, communicating that the information is disconnected.

The movement must be restrained.

No excessive bouncing or distracting continuous movement.

**Stage 3 — Organizing context**

Animate the cards toward a structured arrangement.

Where the existing component supports it, show how disconnected observations become organized into a bounded analytical review.

**Stage 4 — Bounded review**

Reveal a clear analytical boundary or structured review panel.

Illustrate the distinction between information included in the review and information still unresolved.

Show a meaningful visual transition, not merely a fade.

**Stage 5 — Inspection**

Allow the visitor to select or hover over an item and see a short relevant explanation.

Provide a replay button or simple state progression control so the demonstration can be explored again.

The interaction should not pretend to analyze real institutional financial data.

It is an illustrative conceptual demonstration.

### Motion requirements

Use actual JavaScript or framework-driven transitions where appropriate.

Do not implement the experience as a static screenshot.

Do not rely solely on a CSS animation that runs once before the visitor reaches the section.

Ensure animation activates when visible.

Use IntersectionObserver or the appropriate existing motion architecture.

Support reduced-motion preferences with a readable static alternative.

Keep animation smooth and performant.

---

# 5. MAKE THE ENTIRE WEBSITE FEEL ALIVE

Audit all existing public pages.

Identify important sections that are visually static but clearly suited to meaningful animation.

Apply motion thoughtfully throughout the website.

Examples:

### Hero sections

Elegant headline entrance.

Staggered supporting-text appearance.

Subtle artwork reveal.

Premium product interface transitions.

### Product demonstration sections

Animated diagram transitions.

Smooth state changes.

Selected panel reveals.

Meaningful chart updates.

Subtle layered interface motion.

### Feature sections

Scroll-triggered reveals.

Hover-responsive details.

Interactive accordions.

Animated icon emphasis.

### Financial relationship diagrams

Nodes and lines entering progressively.

Selected relationships highlighted.

Smooth transitions between analytical states.

No meaningless endlessly moving graph.

### AI Workforce

Task trace progression.

Animated activity timeline.

Selection transitions.

Human-review state changes.

### Financial dashboards

Chart transitions.

Animated values when supported.

Dashboard tab switching.

Inspection panels.

### Methodology

Interactive cards.

Meaningful mini-visualizations.

Progressive evidence or review states.

Every animation should communicate something.

Avoid excessive parallax, scroll-jacking, constant movement, or decorative effects that distract from the content.

---

# 6. APPLY MONOCHROME TO ALL SIX TEMPLATE INTEGRATIONS

The STONEWARD website now uses source material from:

1. Asset
2. Saro
3. Verity
4. Cairn Assistant
5. Corelith
6. Ovalux

Some components retain the original template's accent colors.

This must be fixed systematically.

Inspect every imported component.

Identify:

- Original color variables
- Hardcoded colors
- Background treatments
- Icons
- SVG fills and strokes
- Chart palettes
- Hover colors
- Gradient layers
- Button colors
- Active states
- Focus states

Adapt them to the global STONEWARD monochrome interface design system.

Preserve useful layout, animation, and functionality from the original templates.

Do not replace premium source components with generic homemade approximations simply to change their colors.

Do not damage original photographic artwork.

---

# 7. AUDIT THE WHOLE WEBSITE, NOT ONLY THE HOMEPAGE

Inspect every current route.

Include:

Home.

Platform.

Atlas.

Solutions.

Company.

Insights.

Contact.

Meridian.

Aegis.

Strata.

Signet.

Relay.

Nexus.

AI Workforce.

Industry-specific pages.

Security and governance pages.

Any supporting article, documentation, or product routes currently implemented.

Find every section with an inconsistent interface palette.

Fix the actual source code rather than placing temporary overrides on one route.

Eliminate accidentally bright backgrounds, green decorative elements, mismatched button styles, inconsistent icons, and off-brand charts.

But preserve intentionally designed product diagrams and illustrations, adapting them intelligently rather than flattening them.

---

# 8. IMPROVE THE PRINCIPLES AND METHODOLOGY ICONS

Also verify these previously identified sections:

**Principles built to endure**

The six principle cards should use deliberate, premium iconography representing:

- Structure
- Evidence
- Reconciliation
- Human Judgment
- Boundaries
- Endurance

Do not use tiny cropped screenshots as decorative icons.

**Clarity by design**

Five methodology concepts:

- Scope
- Evidence
- Assumptions
- Review
- Limitations

Do not repeat the same large gray STONEWARD logo across all five cards.

Give each its own relevant illustration or miniature interface.

Use the new black-first design system.

Include appropriate interactive behavior.

---

# 9. MAINTAIN STRONG VISUAL HIERARCHY

A black website still needs depth.

Do not turn everything into one flat black rectangle.

Use:

- Layered charcoal surfaces
- Delicate borders
- Subtle lighting
- Tonal gradients in black/gray
- Typography hierarchy
- White focal elements
- Varied spacing
- Strong composition
- Refined image reveals
- Thoughtful hover states

The result should feel premium and dimensional.

The design should not become visually monotonous.

Use the original Asset photography to create occasional dramatic contrast.

---

# 10. RESPONSIVE BEHAVIOR

Test at:

1440px.

1024px.

768px.

390px.

320px.

The scattered-context animation must work on mobile.

Do not merely scale a complex desktop animation down until the content becomes unreadable.

Build a deliberate mobile sequence with fewer simultaneous elements or an appropriate vertical progression.

Ensure touch controls work.

No horizontal overflow.

No clipped text.

No content obscured by fixed navigation.

---

# 11. PERFORMANCE AND ACCESSIBILITY

Check:

- Reduced-motion support
- Color contrast
- Focus indicators
- Keyboard navigation
- Touch interactions
- Animation frame rate
- Layout shift
- Asset loading
- Memory usage
- Browser console errors
- IntersectionObserver cleanup
- Animation lifecycle

Prefer transform and opacity animations.

Avoid expensive layout animation where unnecessary.

Pause or reduce continuous motion when its section is not visible.

If animation is disabled, all information must remain understandable.

---

# 12. RUN A TRUE VISUAL AUDIT

Capture screenshots before and after the changes.

Inspect the current website at:

http://127.0.0.1:3000/

If the server is already running, reuse it.

Do not kill unrelated processes or start conflicting development servers.

Capture:

- Homepage hero
- Company page
- Scattered context animation
- Atlas demonstration
- Principles section
- Clarity by design
- AI Workforce
- Financial dashboards
- Any remaining off-brand colored sections
- Desktop and mobile layouts

For animation, capture multiple states or video/trace evidence.

A static screenshot alone is not proof the animation works.

Verify it triggers through normal user scrolling and can be inspected or replayed as intended.

---

# 13. DO NOT DAMAGE EXISTING WORK

Preserve:

- All current pages
- Working navigation
- Atlas calculations
- Existing interactions
- Original Asset sections
- All six source-reference libraries
- Current uncommitted work
- Previous Sprint/Linear Atlas application backup
- Databases
- Existing approved content

Do not reset Git.

Do not commit or push.

Do not deploy.

Do not overwrite unrelated files.

Do not claim functionality is complete before testing it.

If another coding agent is actively modifying the same area, coordinate or avoid simultaneous edits that could overwrite its work.

---

# 14. FINAL ACCEPTANCE CRITERIA

I want to open STONEWARD and immediately feel a coherent premium identity.

The website should be:

**Primarily black.**

**White typography.**

**Charcoal surfaces.**

**Silver details.**

**Beautiful original Asset photography.**

**Sophisticated real motion.**

**Meaningful interactions.**

No random green sections.

No giant bright-white panels dominating the dark design.

No generic repeated icons.

No motionless illustrations that should be interactive.

No flat black-on-black sections lacking depth.

Provide:

1. List of routes audited.
2. Global color tokens implemented.
3. Components whose colors changed.
4. The Company-page animation implementation.
5. Other animations added or repaired.
6. Before-and-after screenshots.
7. Motion verification evidence.
8. Responsive verification.
9. Tests actually executed.
10. Any remaining limitations.

**DO NOT STOP AFTER THE AUDIT. IMPLEMENT THE ACTUAL CHANGES.**

FINAL DESIGN DIRECTION:

STONEWARD should look like a premium, institutional, cinematic, black-first financial intelligence company.

Keep Asset's beautiful design.

Make the entire website visually consistent.

Make the scattered-context demonstration black and animated.

Make the most important product interfaces feel alive.

**BLACK FIRST. WHITE SECOND. SILVER FOR DEPTH.**
# Private preview mapper and integrated Strand verification

Verified on 18 November 2026 against the current Desktop repository. This supplements [INSPECTION_STRAND.md](INSPECTION_STRAND.md); original source files were not changed. No commit, push, deployment, reset or backup operation occurred.

## Accrue private preview

The fresh isolated 3262 probe rendered original Home and Solutions at 1440 and 390 pixels. All four views passed with no page, console or resource errors, horizontal overflow, external requests, mutating requests or malformed `/__four-source/assets/` requests. Every image with a visible box decoded. The seven previously missing assets returned 200 with nonempty bodies.

Evidence: [probe](../../artifacts/four-template-20261117/private-adapter/probe.mjs), [report](../../artifacts/four-template-20261117/private-adapter/report.json) and its Home/Solutions opening/full captures. Mobile Home and desktop Solutions captures were opened for visual review. The probe's temporary server closed after completion.

`node --test tests/source-relative-assets.test.mjs tests/strand-source-port.test.mjs` passed 7/7 tests. These cover source-scoped relative assets with and without a trailing slash; exact local allowlists; avoiding another source's or an external host's basename; all Solutions srcset candidates and encoded CSS masks; exact Strand shader/grid authority; exact source image hashes; and the existing separate fictional Aegis sample.

The main server's private Accrue response was also checked. Only private image policy permits `blob:`. Public image policy remains `self` plus `data:`. The private policy retains local script/connect/media/font delivery, `form-action 'none'`, `worker-src 'none'`, `frame-src 'none'`, no external origin allowance and no `unsafe-eval`. A POST returned 405. Synthetic form submission and an external link click were both prevented by the preview bootstrap. Evidence: [main policy report](../../artifacts/four-template-20261117/private-adapter/main-policy-report.json).

This verifies the reported Accrue asset defect and bounded private policy. It does not certify every state of every donor source. Platform's two uncaptured Phosphor Arrow modules and Focusbrand's uncaptured Pexels video remain documented private-source limitations.

## Strand on the actual public routes

The main `http://127.0.0.1:3000` probe passed **23/23** lifecycle groups with zero page, console or resource errors, external requests or mutations. It exercised Home and Meridian at 1440/390, plus targeted reduced-motion startup, WebGL context loss and unavailable-WebGL startup.

The checks observed:

- Reachable hero controls, accessible running names and pause icons; minimum 44×44 targets with center and inset-corner hit tests.
- Pointer pause freezing draw submission, keyboard resume, offscreen suspension and return-to-view resume.
- Each actual 12-second cycle reaching completion, remaining frozen, then replaying with a fresh cycle counter.
- Runtime reduced-motion changes releasing the canvas; returning to normal creating an explicitly paused scene.
- Reduced-motion startup allocating no scene canvas and decoding the original poster.
- Actual `WEBGL_lose_context` and unavailable-WebGL startup releasing/avoiding the scene and showing the original poster with the fallback message.

Evidence: [executable integrated probe](../../artifacts/four-template-20261117/strand/integrated-main/probe.mjs) and [structured results](../../artifacts/four-template-20261117/strand/integrated-main/report.json). The existing isolated 13/13 and earlier integrated Pulse checks remain separate evidence in the Strand inspection; this focused run did not repeat the whole public route survey.

Actual completed-cycle diagnostics were 27,648 points / 774,144 geometry bytes on desktop and 8,192 points / 229,376 bytes on mobile. Drawing buffers stayed within 1600×900; the maximum observed JavaScript draw-submission sample was approximately 0.2ms. This excludes GPU work and is diagnostic, not physical-device, energy, frame-stability, cross-browser or release-performance certification.

## Homepage control layer correction

The first main-server visual check found a real integration issue: the homepage shade was a higher sibling stacking context than the atmosphere container. The button remained a working hit target, but its icon/text was visibly dimmed. The owning hero agent moved the same shade gradient into the atmosphere figure below its control.

The focused retest at 1440 and 390 passed pointer/keyboard and actual mobile tap pause/resume, the running pause-icon check, and the same three hit tests. Controls measured about 168×44 and 44×44 pixels. The default mobile pause strokes now render in the expected silver rather than through the shade. Both corrected captures were opened and inspected.

Evidence: [fixed-layer results](../../artifacts/four-template-20261117/strand/integrated-main/control-layer-fixed-report.json), [mobile corrected control](../../artifacts/four-template-20261117/strand/integrated-main/home-390-default-control-fixed.png), [desktop corrected control](../../artifacts/four-template-20261117/strand/integrated-main/home-1440-default-control-fixed.png). The raw dimmed captures and [original visual diagnostics](../../artifacts/four-template-20261117/strand/integrated-main/control-visual-report.json) remain alongside them. No mapper or Strand runtime change was needed during this finish pass.

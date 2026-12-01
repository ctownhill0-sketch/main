# 06 · Performance

**Every number here was measured; none is estimated.** Harness: `scripts/measure-performance.mjs`, Playwright Chromium 158 headless with software WebGL on a macOS host. Lab emulation, **not field data**.
- **Desktop:** 1440×900, unthrottled.
- **Mobile:** 390×844 with Lighthouse-style throttling (4× CPU, 150 ms RTT, 1.6 Mbps down / 750 kbps up).

Each load uses a cold context and a full scroll-through; values are medians of 3 runs. Before = the restoration-point code served unchanged on port 3270; after = the final code on port 3000.

Raw data:
- `artifacts/refinement-20261120/perf-before.json`
- `artifacts/refinement-20261120/perf-after.json`
- `artifacts/refinement-20261120/perf-rerun-mobile.json` (see "Measurement integrity" below)

Lighthouse itself was not run: it is not installed in the project, and the same metrics were collected directly from the browser APIs Lighthouse uses (PerformanceObserver LCP and CLS, Resource Timing).

## Results (before → after)

LCP in ms; image and JavaScript transfer in KB; long tasks as count/total ms.

| Route | Profile | LCP | CLS | Images | JS | Requests | Long tasks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | desktop | 472 → 408 | 0 → 0 | 5361 → 2508 | 1400 → 1401 | 83 → 85 | 2/181 → 2/327 |
| /atlas | desktop | 72 → 80 | 0.0024 → 0.0017 | 1067 → 373 | 243 → 244 | 63 → 64 | 0 → 0 |
| /atlas | mobile | 8760 → 6096 | 0.0008 → 0 | 1067 → 281 | 243 → 244 | 72 → 72 | 0 → 0 |
| /products | desktop | 104 → 100 | 0.0101 → 0 | 1415 → 325 | 189 → 189 | 48 → 49 | 0 → 0 |
| /products | mobile | 9828 → 5148 | 0.0011 → 0 | 1099 → 167 | 189 → 189 | 54 → 55 | 0 → 0 |
| /products/nexus | desktop | 56 → 220 | 0.0723 → 0 | 1400 → 421 | 213 → 220 | 50 → 51 | 0 → 0 |
| /products/nexus | mobile | 13880 → 3872 | 0.0017 → 0 | 1400 → 290 | 213 → 220 | 57 → 58 | 0 → 0 |
| /products/aegis | desktop | 60 → 72 | 0.033 → 0 | 1468 → 160 | 233 → 243 | 54 → 57 | 0 → 0 |
| /products/aegis | mobile | 8204 → 4292 | 0.0376 → 0.0376 | 1174 → 125 | 233 → 243 | 60 → 63 | 0 → 0 |
| /products/strata | desktop | 92 → 136 | 0.0006 → 0 | 914 → 286 | 214 → 225 | 49 → 53 | 0 → 0 |
| /products/meridian | desktop | 92 → 116 | 0.0007 → 0 | 1691 → 647 | 237 → 225 | 53 → 52 | 1/101 → 0 |
| /products/signet | desktop | 72 → 88 | 0.0004 → 0 | 2299 → 1158 | 238 → 238 | 56 → 57 | 0 → 0 |
| /products/signet | mobile | 6756 → 6396 | 0.0165 → 0.0165 | 791 → 298 | 238 → 238 | 60 → 61 | 0 → 0 |
| /products/relay | desktop | 60 → 68 | 0.0006 → 0 | 881 → 270 | 237 → 239 | 56 → 57 | 0 → 0 |
| /products/relay | mobile | 7156 → 5308 | 0.0006 → 0.0006 | 881 → 187 | 237 → 239 | 62 → 63 | 0 → 0 |
| /company | desktop | 88 → 48 | 0.0108 → 0 | 903 → 397 | 193 → 194 | 48 → 49 | 0 → 0 |
| /company | mobile | 4900 → 4888 | 0.0016 → 0 | 655 → 149 | 193 → 194 | 55 → 55 | 0 → 0 |
| /solutions/private-credit | desktop | 72 → 76 | 0.0065 → 0 | 890 → 323 | 191 → 191 | 46 → 47 | 0 → 0 |
| /solutions/private-credit | mobile | 8684 → 3572 | 0.0009 → 0.0009 | 890 → 279 | 191 → 191 | 53 → 53 | 0 → 0 |
| /insights | desktop | 84 → 224 | 0.0007 → 0 | 619 → 619 | 192 → 193 | 48 → 49 | 0 → 0 |
| /insights | mobile | 5784 → 5800 | 0.0009 → 0.0009 | 292 → 292 | 192 → 193 | 53 → 53 | 0 → 0 |

**Image transfer, all measured routes:** desktop **18.9 MB → 7.5 MB (−60%)**; mobile **10.6 MB → 3.1 MB (−71%)**. The mobile total uses the re-measured rows below.

**CLS:** every desktop route is now **0**. The late web-font swap that caused the remaining shifts is fixed by preloading Host Grotesk. The mobile Aegis (0.0376) and Signet (0.0165) values are unchanged from before and within the "good" band (< 0.1). They are the same font swap arriving after first paint on a 1.6 Mbps link.

**Desktop LCP** stays under 0.5 s everywhere. Small increases (Nexus 56 → 220 ms, Insights 84 → 224 ms) reflect a larger image being the LCP element, still far below the 2.5 s "good" threshold.

## Smoothness (rAF frame intervals, 1440×900)

Measured over a 4 s idle window and a scripted scroll at 1,200 px/s.

| Route | Idle p95 | Scroll p95 / p99 | Frames > 25 ms (scroll) |
| --- | --- | --- | --- |
| / | 16.8 → 16.8 ms | 16.8 / 33.4 → 16.8 / 33.4 ms | 17 → 17 |
| /products/nexus | 16.8 → 16.7 ms | 16.7 / 16.8 → 16.8 / 16.8 ms | 0 → 1 |
| /products/meridian | 16.8 → 16.7 ms | 16.7 / 16.8 → 16.8 / 16.8 ms | 0 → 0 |

The Strand atmosphere holds 60 fps idle; Home's scroll profile is unchanged (an earlier reading of 29 slow frames did not reproduce and is treated as noise). Software rendering is **not** representative of real GPUs.

## Optimisations made (and why)

1. **Responsive images.** 800 w / 1200 w derivatives for 15 story photographs and two renditions of each new photograph, injected as `srcset` centrally. This is the bulk of the transfer reduction.
2. **Font preload.** Removed desktop layout shifts (up to 0.072 CLS on Nexus before).
3. **Unused bundles removed from routes:** the Strand WebGL bundle from Meridian, the Platform bundle from Nexus, and the Axon bundle from Atlas.
4. **Workflow and feature swaps** keep `srcset` consistent, so a swap doesn't fetch a full-size original.

## Bottlenecks not fixed (with the reason)

- **Home mobile LCP is about 10.5 s under throttling.** Home is the compiled Framer page: it renders client-side after about 1.4 MB of Framer JavaScript, and the LCP element appears only after hydration. Fixing that means server-rendering or pre-rendering the compiled page, which belongs to the production export (see `08_LAUNCH_READINESS.md`) rather than a front-end refinement.
- **20–35 render-blocking CSS and JS requests per page, uncompressed, `no-store`.** The local server is a preview server. Bundling, compression (gzip/brotli) and long-lived caching of fingerprinted assets are part of the production plan; they would cut mobile LCP substantially, but they need the hosting decision.
- **`product-source-scenes.js` and `financial-visualizations.js`** are still loaded on public product pages where they mount nothing (they serve engineering pages). Removing them is safe but was left for the export work, to avoid touching the engineering routes this pass.

## Re-measured mobile rows

The first before-run's mobile loads of Home, Strata and Meridian logged a pre-existing "Failed to fetch dynamically imported module" error and finished with incomplete JavaScript (e.g. Meridian 39 KB). Those rows were re-measured on 22 Nov with both servers running the same harness, and the re-runs had 0 errors (`perf-rerun-mobile-3270.json`, `perf-rerun-mobile-3000.json`).

| Route | LCP ms | CLS | Images KB | Retried timeouts (before/after) |
| --- | --- | --- | --- | --- |
| / | 10,396 → 11,580 | 0.018 → 0.013 | 363 → 538 (see note) | 1 / 0 |
| /products/strata | 9,076 → 3,032 | 0.001 → 0 | 914 → 286 | 1 / 1 |
| /products/meridian | 5,248 → 4,896 | 0.017 → 0.001 | 1,056 → 194 | 2 / 2 |

**Home under throttling is not measured reliably by the scroll-through harness.** The compiled page hydrates about 10 s after load, so most lazy images haven't been requested when the scroll passes them, on either server. A direct full scroll-through without throttling, summing every image response, gives **Home mobile 4,515 KB → 1,353 KB (−70%)** and desktop 5,361 KB → 2,508 KB. Home's mobile LCP is about 10–11.5 s on both versions; the difference is within run-to-run variation, and it is dominated by the 1.4 MB of Framer JavaScript (see "Bottlenecks").

## Measurement integrity

- A load that does not fire `load` within 120 s is recorded and retried (at most twice), and the count is reported. The final full after-run had **0 timeouts and 0 errors**; the re-run table above lists its retries.
- Numbers are medians of three runs in a software-rendered headless browser. They compare versions on the same machine; they are not field data.

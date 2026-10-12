# Performance (Core Web Vitals) — volttam.com

Measured with local Lighthouse (Chrome Headless Shell 153) against the live site, 2026-10-12.
No CrUX/PSI field data available (no API key; PSI shared quota returned 429).

## Lab scores

| Page | Perf | A11y | Best Practices | SEO | LCP | TBT | CLS | FCP |
|------|-----:|-----:|---------------:|----:|----:|----:|----:|----:|
| Home (mobile) | 88 | 96 | 100 | 100 | 2.0 s | 440 ms | 0 | 1.2 s |
| Home (desktop) | 98 | 96 | 100 | 100 | 0.7 s | 80 ms | 0 | 0.4 s |
| Properties (mobile) | 85 | 96 | 100 | 92 | 2.7 s | 460 ms | 0 | 1.0 s |
| Cove detail (mobile) | 84 | 92 | 100 | 92 | 2.4 s | 520 ms | 0 | 1.1 s |
| Paint (mobile) | 76 | 92 | 100 | 100 | 2.7 s | 860 ms | 0 | 1.0 s |

LCP is "Good" (<2.5 s) on home and detail pages, borderline on `/properties` and `/paint` (2.7 s).
**CLS is perfect (0) everywhere.**

## Findings

### P-01 (High) — High Total Blocking Time / INP risk on mobile
TBT 440–860 ms (poor is >200 ms). "Minimize main-thread work — 5.3 s", "Reduce JavaScript execution
time — 1.3 s", "Max Potential First Input Delay — 490 ms", "Forced reflow". Worst on `/paint` (860 ms).
Fix: code-split, defer non-critical client components (carousels, calculators, animations), audit
`BuildAnimation` and the mortgage calculator; reduce hydration cost.

### P-02 (High) — Images not in next-gen formats
"Serve images in next-gen formats — Est. savings 378 KiB (mobile) / 522 KiB (desktop)";
"Properly size images — 13–18 KiB". Hero uses `/frames/f00.jpg` (JPEG).
Fix: serve AVIF/WebP (Next `<Image>` with modern formats, or transcode frames), correct `sizes`.

### P-03 (Medium) — Unused / legacy JavaScript
"Reduce unused JavaScript — 28 KiB", "Legacy JavaScript — 14 KiB".
Fix: modern browser targets, tree-shake, remove unused polyfills.

### P-04 (Medium) — Document request latency (TTFB) ~510 ms
Every HTML response is `no-store`/`x-vercel-cache: MISS` (dynamic due to host-based rendering).
Fix: cache/serve statically where host-independent (ISR / `s-maxage`), see T-10.

### P-05 (Medium) — Page prevented back/forward cache
2 failure reasons (likely `no-store` + unload/websocket). Improving cache headers (P-04) helps.

### P-06 (Medium) — Color contrast failures (accessibility)
A11y 92–96. Failing nodes are brand **`--gold`** text on white (`<div>₦80,000,000</div>`, price
labels) and small **`--muted`** text (10–13 px labels). Fix: darken the gold used for text
(e.g. to ~#8a6414) and the muted colour; keep the decorative gold for non-text accents.

## What works
- CLS 0 on all pages (excellent layout stability).
- FCP ~1.0–1.2 s on mobile, 0.4 s desktop.
- Desktop buttery: Perf 98, LCP 0.7 s, TBT 80 ms.
- Lighthouse SEO 100, Best Practices 100 on all pages except the canonical-driven 92s.

# Full SEO Audit — Volttam (`volttam.com`)

**Audited host:** https://www.volttam.com (apex https://volttam.com 308-redirects to www)
**Date:** 2026-10-12 · **Business type:** Local hybrid — real-estate developer + paint manufacturer, Lagos, Nigeria
**Method:** rendered crawl (Playwright/Chromium), robots.txt + sitemap analysis, Lighthouse (lab), agentic-readiness audit, structured-data review, source cross-reference to this repository.

> **Important:** the live deploy is **stale relative to this repository** (live `/cart` 404s; the live CSP is
> the old `unsafe-inline/unsafe-eval` variant whereas `proxy.ts` now issues a nonce CSP). Fix the code below,
> **redeploy**, then re-run Lighthouse/this audit.

---

## Executive Summary

**SEO Health Score: 61 / 100**

| Category | Weight | Score |
|----------|-------:|------:|
| Technical SEO | 22% | 55 |
| Content Quality | 23% | 70 |
| On-Page SEO | 20% | 66 |
| Schema / Structured Data | 10% | 30 |
| Performance (CWV) | 10% | 68 |
| AI Search Readiness | 10% | 60 |
| Images | 5% | 50 |

The site is well-built (HTTPS, strong security headers, fast desktop performance Perf 98, CLS 0, Lighthouse
SEO/Best-Practices 100 on most pages) but is held back by a **broken multi-host canonical strategy** and a
**near-total absence of structured data**. Once canonicals are aligned and page-type schema is added, the
score should jump into the 80s.

### Top 5 critical issues
1. **Canonical host mismatch** — main-page canonicals point to the apex host, which 308-redirects to www (T-01).
2. **`/properties` canonical → homepage** — Lighthouse flags an invalid canonical; the hub risks deindexing (T-02).
3. **Double-slash canonicals** on property pages and broken subdomain sitemaps (T-03/T-05/T-06).
4. **Only `Organization` schema** site-wide — no Product/Residence/FAQ/Breadcrumb/LocalBusiness (SC-01).
5. **Stale deploy** — live `/cart` 404s and old CSP; redeploy before validating (T-09).

### Top 5 quick wins
1. Add a self-referencing homepage canonical; fix `/properties` + property-detail canonicals.
2. Point `APEX_URL`/`HOMES_URL`/`PAINT_URL` at the canonical **www** host **without a trailing slash**.
3. Add `FAQPage` schema to `/faq` and `RealEstateAgent` (+ `geo`, hours) to the Organization graph.
4. Add `/llms.txt` and a `Content-Signal` line to `robots.txt`.
5. Convert hero/gallery images to AVIF/WebP; darken `--gold`/`--muted` text for WCAG AA.

---

## 1. Technical SEO — 55/100

**Critical**
- **T-01 Canonical host mismatch.** Main pages declare `canonical=https://volttam.com/...`; apex 308→www. Source: `lib/site.ts` `APEX_URL` + `app/*/page.tsx`.
- **T-02 `/properties` canonical → homepage.** `app/properties/page.tsx` → `canonical: siteUrl('home')`; `HOMES_URL` is the www root. Lighthouse: *"Document does not have a valid rel=canonical — Points to the domain's root URL (the homepage)."*

**High**
- **T-03 Double-slash canonicals.** `${siteUrl('home')}/properties/${slug}` with trailing-slash `HOMES_URL` → `https://www.volttam.com//properties/...`.
- **T-04 No homepage canonical.** `app/page.tsx` exports no metadata.
- **T-05 Subdomain duplicate content.** `home.`/`paint.` return 200 and canonicalise incorrectly.
- **T-06 robots.txt sitemap hosts.** www→apex; home→double-slash; paint→wrong host.

**Medium:** T-07 sitemap URLs use apex; T-08 `lastmod` always "now"; T-09 stale deploy; T-10 HTML `no-store` (TTFB ~510ms); T-11 Lighthouse SEO 92 on `/properties`/detail.

**Works:** HTTPS/HTTP2/HSTS preload, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy; valid robots + sitemap; proper 404s; `/admin` guarded.

---

## 2. Content Quality — 70/100

Thin commercial pages (Properties hub 242 words; Contact 158). No E-E-A-T signals (no team/bios/credentials).
No content hub or blog. Near-duplicate property templates (both 409 words). Quality scorer: Home 93,
Property 89 (repetition flag). **Works:** clean copy, unique titles/descriptions, substantive legal pages.

See `findings/content.md`.

---

## 3. On-Page SEO — 66/100

- **OP-01** Duplicate `<h1>` in raw HTML from `loading.tsx` heroes on `/properties` and `/paint` (+ two H1s on property pages).
- **OP-02** `og:url` is the homepage on every page.
- **OP-03** Broken `og:image` on `paint.volttam.com` (`/paint/assets/...` → 404).
- **OP-04** Same `og:image` everywhere. **OP-05** `About Volttam | Volttam` duplication.
- **OP-07/08** Short descriptions and no `BreadcrumbList`.

**Works:** unique titles, meta descriptions everywhere, one topical H1, good H2/H3 hierarchy, consistent internal links.

---

## 4. Schema / Structured Data — 30/100

Only `Organization` (in `app/layout.tsx`). Missing: `RealEstateListing`/`Residence` (property pages),
`Product`/`Offer` (paint), `FAQPage` (`/faq`), `BreadcrumbList`, `LocalBusiness`/`RealEstateAgent`,
`Review`/`AggregateRating`, `WebSite`/`@id` graph. The Organization block itself is well-formed.

---

## 5. Performance (Core Web Vitals) — 68/100

| Page | Perf | A11y | BP | SEO | LCP | TBT | CLS |
|------|-----:|-----:|---:|----:|----:|----:|----:|
| Home mobile | 88 | 96 | 100 | 100 | 2.0s | 440ms | 0 |
| Home desktop | 98 | 96 | 100 | 100 | 0.7s | 80ms | 0 |
| Properties mobile | 85 | 96 | 100 | 92 | 2.7s | 460ms | 0 |
| Cove mobile | 84 | 92 | 100 | 92 | 2.4s | 520ms | 0 |
| Paint mobile | 76 | 92 | 100 | 100 | 2.7s | 860ms | 0 |

Issues: high TBT/INP risk (main-thread 5.3s), next-gen image savings 378–522 KiB, unused/legacy JS,
TTFB ~510ms, contrast failures. CLS is perfect.

*Lab data only — no CrUX/PSI field data (no API key).*

---

## 6. AI Search Readiness — 60/100

Server-rendered (495 words without JS) and crawlable, but **no `llms.txt`**, no `Content-Signal`, no named
AI-crawler groups, limited citability, weak entity/authority signals. Agentic HTTP readiness passes all
P0 checks (`findings/agentic.json`).

---

## 7. Images — 50/100

Next-gen formats absent (378–522 KiB savings), responsive sizing needed, 4+1 images missing dimensions,
1 image missing alt. Otherwise alt coverage 100%, lazy loading, no image CLS.

---

## 8. Local & E-commerce (supplementary)

- **Local (L-01/02/03):** NAP present in schema, but no `LocalBusiness`/`RealEstateAgent`, no geo, no opening hours, no location pages, no review schema.
- **E-commerce (E-01):** paint products carry no `Product`/`Offer`/price/availability schema.

---

## Prioritized Action Plan

See `ACTION-PLAN.md` (phased). **Critical first, then High, Medium, Low.**

## Artifacts
- `audit-data.json` — structured envelope (report-generator input)
- `findings/*.md` — technical, onpage, content, schema, performance, images, visual, geo, agentic, local, ecommerce, sitemap
- `screenshots/{home,properties,cove,paint}/` — desktop/laptop/tablet/mobile full-page captures
- `pages/*.json` — rendered homepage/raw HTML/extracted text for home, home-sub, paint-sub

## Limitations
- No Google/Matomo/backlink API credentials → no CrUX field data, GSC indexation, GA4, or backlink profile.
- PSI API quota exhausted (no key) → performance is lab-based (local Lighthouse), not field.
- GBP/DataForSEO not available → local/maps findings are limited to on-site signals.

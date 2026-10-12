# On-Page SEO — volttam.com

## Critical / High

### OP-01 — Duplicate `<h1>` in server HTML on `/properties`, `/paint`, and property detail pages
Raw (no-JS) HTML contains two `<h1>` elements per page:
- `/properties` → `Homes built to last.` **×2**
- `/paint` → `The paint that protects the build.` **×2**
- `/properties/cove-terraces` → `Homes built to last.` + `Cove Terraces`
Cause: the route-level `loading.tsx` hero renders the same `<h1>` as the page itself
(`app/properties/loading.tsx`, `app/paint/loading.tsx`), and both remain in the streamed HTML.
Fix: make the loading skeleton use a non-heading placeholder (`<div>`/`aria-hidden`), or omit the heading.

### OP-02 — `og:url` is the homepage on every page
All main-site pages emit `og:url = https://volttam.com` (apex, and always the root) instead of their own URL.
Source: `app/layout.tsx` `generateMetadata` → `openGraph.url: thisSiteUrl` (mode-based, not path-based).
Fix: set `openGraph.url` to the absolute canonical of the current page (or omit so Next derives it).

### OP-03 — Broken `og:image` on `paint.volttam.com`
`https://paint.volttam.com/` emits `og:image = https://www.volttam.com/paint/assets/building-hero.jpg`
(404 — the asset lives at `/assets/building-hero.jpg`). `metadataBase` on the paint host is
`https://www.volttam.com/paint`, so the relative `/assets/...` resolves wrongly.
Fix: use an absolute og:image (e.g. `https://www.volttam.com/assets/building-hero.jpg`).

## Medium

### OP-04 — Same `og:image` for every page
Every URL shares `og:image = /assets/building-hero.jpg`. Social shares never reflect the page
(no property hero, no paint product). Add per-page OG images (property photo, paint range).

### OP-05 — Title duplication: `About Volttam | Volttam`
`/about` → `About Volttam | Volttam`; 404 → `Page Not Found — Volttam | Volttam` (brand repeated by the
`%s | Volttam` template). Shorten the page-level titles that already contain "Volttam".

### OP-06 — `og:image` sits behind the apex→www redirect
`og:image = https://volttam.com/assets/building-hero.jpg` 308-redirects; some scrapers don't follow
redirects for images. Serve from the canonical host directly.

## Low / Info

### OP-07 — Short meta descriptions
`/faq` description 61 chars, `/contact` 92 chars — below the ~110–160 char sweet spot. Expand.

### OP-08 — No breadcrumb structured data
A visible breadcrumb exists on property pages (`Home › Properties › {name}`) but no `BreadcrumbList` JSON-LD.

### OP-09 — Missing site-search / WebSite schema
No `WebSite` entity and no `SearchAction` (there is no on-site search, so acceptable — note only).

## What works
- Unique, descriptive `<title>` on every page (home default 46 chars; product pages 20–41 chars).
- Meta description present on all indexable pages (home 175, properties 138, paint 160).
- Exactly one primary topical `<h1>` per page (aside from the loading-skeleton duplicate above).
- Sensible H2/H3 hierarchy on home (8 H2 / 6 H3), about (3 H2 / 4 H3), legal pages.
- Footer + header provide consistent sitewide internal linking (all top pages reachable in ≤1 hop).
- `lang="en"` set on `<html>`.

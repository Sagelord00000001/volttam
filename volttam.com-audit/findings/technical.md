# Technical SEO — volttam.com

Audited host: `https://www.volttam.com` (apex `https://volttam.com` 308-redirects to www).
Crawl date: 2026-10-12. Live deploy appears **stale** (see T-09).

## Critical / High

### T-01 — Canonical host mismatch: canonicals point to a redirecting host
Main content pages (`/about`, `/contact`, `/faq`, `/cookies`, `/privacy`, `/terms`, `/properties`) declare
`<link rel="canonical" href="https://volttam.com/...">` (apex, no `www`), but `volttam.com` returns
`308 -> https://www.volttam.com/`. Every declared canonical is a redirect, not the served URL.
Source: `app/layout.tsx` `metadataBase` + `app/*/page.tsx` `alternates.canonical` use `APEX_URL`
(`lib/site.ts` = `https://volttam.com`).
Fix: pick one primary host. Since Vercel redirects apex→www, set `APEX_URL = 'https://www.volttam.com'`
(or remove the apex→www redirect if apex is intended). Then regenerate canonicals, og:url and sitemap.

### T-02 — `/properties` canonical points to the homepage (deindexes the hub)
`https://www.volttam.com/properties` renders `canonical=https://www.volttam.com` (the homepage).
Lighthouse: **"Document does not have a valid rel=canonical — Points to the domain's root URL (the
homepage), instead of an equivalent page of content."** SEO category score drops to 92 on this page.
Source: `app/properties/page.tsx` — `alternates: { canonical: siteUrl('home') }`; `HOMES_URL` is set to
the www root in the deploy environment.
Fix: canonical must be the page's own URL, e.g. `${APEX_URL}/properties`.

### T-03 — Malformed canonical: double slash on property detail pages
`/properties/cove-terraces` and `/properties/voltte-residence` render
`canonical=https://www.volttam.com//properties/cove-terraces` (**two slashes**).
Source: `app/properties/[slug]/page.tsx` — `${siteUrl('home')}/properties/${slug}` where
`siteUrl('home')`/`HOMES_URL` ends in a trailing slash (`https://www.volttam.com/`).
Fix: strip trailing slash / use a canonical-URL helper. Same root cause breaks the subdomain sitemaps (T-05).

### T-04 — Homepage has no canonical tag
`https://www.volttam.com/` emits **no** `<link rel="canonical">`.
Source: `app/page.tsx` exports no `metadata` and the root layout sets no `alternates.canonical`.
Fix: add `alternates: { canonical: 'https://www.volttam.com/' }`.

### T-05 — Subdomains serve duplicate content and canonicalise incorrectly
- `home.volttam.com/` serves the properties listing but canonicalises to `https://www.volttam.com` (root),
  whose equivalent content is `/properties`, not `/`.
- `home.volttam.com/properties/*` canonicalises to `https://www.volttam.com//properties/*` (double slash).
- `paint.volttam.com/` canonicalises to `https://www.volttam.com/paint` (correct equivalent).
These hosts return 200 (not 301), so they are duplicate hosts relying on cross-domain canonicals.
Fix: either 301-redirect `home.`/`paint.` to the canonical www paths, or (if they are intended standalone
sites) give each a self-referencing canonical and fix `HOMES_URL`/`PAINT_URL` to the subdomains.

### T-06 — robots.txt declares the wrong sitemap host per host
- www: `Sitemap: https://volttam.com/sitemap.xml` (apex → redirect).
- home: `Sitemap: https://www.volttam.com//sitemap.xml` (**double slash**).
- paint: `Sitemap: https://www.volttam.com/paint/sitemap.xml` (wrong host; should be paint.volttam.com).
Source: `app/robots.ts` — `${base}/sitemap.xml` with the same trailing-slash/`*_URL` problem.
Fix: build from the canonical host and normalise slashes.

## Medium

### T-07 — Sitemap URLs all use the redirecting apex host
`https://www.volttam.com/sitemap.xml` lists 8 URLs, all `https://volttam.com/...` (apex). Every URL 308s
to www. Valid XML `urlset`, but host-inconsistent with the serving host.

### T-08 — Sitemap `lastmod` is "now" on every request for static routes
`app/sitemap.ts` is `force-dynamic` and sets `lastModified: now` for static routes, so `lastmod` changes on
every crawl. Search engines may discount `lastmod`. Use real content-change timestamps.

### T-09 — Live deploy is stale vs the repository
Evidence: live `/cart` returns 404 (the repo has `app/cart/page.tsx`, `noindex`), and the live CSP is the
old `script-src 'self' 'unsafe-inline' 'unsafe-eval'` whereas `proxy.ts` now issues a **nonce-based** CSP.
The live site is an older build; redeploy before re-validating.

### T-10 — HTML is `no-store`; TTFB ~510 ms
Every HTML response is `cache-control: private, no-cache, no-store, max-age=0, must-revalidate`
(`x-vercel-cache: MISS`) because `headers()`/host-based rendering forces dynamic. Lighthouse
"Document request latency — Est. savings 510 ms." Consider ISR / `s-maxage` for host-independent pages.

### T-11 — Lighthouse SEO 92 on `/properties` and `/properties/[slug]`
Only because of T-02/T-03 (invalid canonical). All other pages score SEO 100.

## What works
- HTTPS everywhere, HTTP/2, HSTS `max-age=63072000; includeSubDomains; preload`.
- Security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- `robots.txt` reachable (200), valid groups, `/api/` and `/admin/` disallowed.
- Sitemap is valid XML (`urlset`), property URLs included.
- Proper 404 status for unknown routes; `/admin` guarded.
- Agentic HTTP checks all pass (server-rendered, robots reachable, proper 404) — see `agentic.md`.
- Mobile: `viewport` meta present, no horizontal scroll, touch targets OK, CLS 0.

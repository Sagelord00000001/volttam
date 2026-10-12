# Action Plan — volttam.com SEO

Priorities: **Critical** (blocks indexing/penalties) > **High** (rankings, fix ≤1 week) > **Medium** (≤1 month) > **Low** (backlog).
Each item lists the source location in this repository.

---

## Phase 1 — Critical Fixes (Week 1)

| # | Action | Severity | Where |
|---|--------|----------|-------|
| 1 | **Choose the primary host** (www, since apex→www is live) and set `APEX_URL = 'https://www.volttam.com'` | Critical | `lib/site.ts` |
| 2 | **Fix `/properties` canonical** to its own URL (not the homepage) | Critical | `app/properties/page.tsx` |
| 3 | **Fix property-detail double-slash canonical** (normalise/strip trailing slash on `HOMES_URL`) | Critical | `app/properties/[slug]/page.tsx`, `lib/site.ts` |
| 4 | **Add a homepage canonical** | Critical | `app/page.tsx` / `app/layout.tsx` |
| 5 | **Redeploy the current build** (live is stale: `/cart` 404, old CSP) | High | Vercel |
| 6 | Re-run Lighthouse — confirm SEO 100 on `/properties` and `/properties/[slug]` | — | — |

## Phase 2 — High-Impact (Weeks 2–3)

| # | Action | Severity | Where |
|---|--------|----------|-------|
| 7 | **Subdomains:** 301 `home.`/`paint.` to canonical www paths — or make them self-canonical with fixed `HOMES_URL`/`PAINT_URL` | High | Vercel domains, `lib/site.ts` |
| 8 | **Fix robots.txt sitemap hosts** per host (no double slash, correct host) | High | `app/robots.ts` |
| 9 | **Add `FAQPage` schema** to the FAQ | High | `app/faq/page.tsx` |
| 10 | **Add `RealEstateListing`/`Residence` schema** to property pages (offers NGN, address, floorSize, image[]) | High | `app/properties/[slug]/page.tsx` |
| 11 | **Add `Product`/`Offer` schema** to paint products | High | `app/paint/page.tsx`, `components/PaintSection.tsx` |
| 12 | **Add `LocalBusiness`/`RealEstateAgent`** (geo, openingHours, areaServed) | High | `app/layout.tsx` |
| 13 | **Fix duplicate `<h1>`** — use non-heading placeholders in loading skeletons | High | `app/properties/loading.tsx`, `app/paint/loading.tsx` |
| 14 | **Fix `og:url`** (per-page absolute) and **paint `og:image`** (absolute) | High | `app/layout.tsx` |
| 15 | **Convert images to AVIF/WebP** (hero frames, property/paint) + correct `sizes` | High | `next.config.ts`, image components |
| 16 | **Darken `--gold`/`--muted` used for text** to pass WCAG AA | Medium | `app/globals.css` |
| 17 | **Reduce mobile TBT** — code-split/defer non-critical client components | High | components (animations, calculator, galleries) |

## Phase 3 — Content & Authority (Month 2)

| # | Action | Severity | Where |
|---|--------|----------|-------|
| 18 | Expand thin pages (Properties hub, Contact) + unique property copy | High | `app/properties/page.tsx`, `app/contact/page.tsx` |
| 19 | Add E-E-A-T: team/founder page, credentials, projects delivered, attributed testimonials | High | new `/team` or `/about` sections |
| 20 | Build a content hub (area guides for Lekki/Ikoyi/VI; paint knowledge) | Medium | new `/blog` or `/guides` |
| 21 | Add local landing pages (e.g. `/properties/lekki`, `/paint/victoria-island`) | Medium | new routes |
| 22 | Add `/llms.txt` (+ `/llms-full.txt`), `Content-Signal` in robots.txt | Medium | `app/llms.txt/route.ts`, `app/robots.ts` |
| 23 | Add per-page Open Graph images | Medium | per-route metadata |
| 24 | Add `Review`/`AggregateRating` (respecting Google's self-serving policy) | Medium | testimonials section |

## Phase 4 — Monitoring & Iteration (Ongoing)

| # | Action | Severity |
|---|--------|----------|
| 25 | Connect Google Search Console + CrUX/PSI API (field CWV, indexation, queries) | High |
| 26 | Use **real `lastmod`** values in the sitemap (never `now`) | Medium |
| 27 | Enable HTML caching/ISR where host-independent (reduce TTFB) | Medium |
| 28 | Monitor INP/LCP after JS + image changes; track canonical/indexation reports | Medium |
| 29 | Verify GBP with exact NAP + canonical URL; pursue local citations | Medium |

---

### Source map (quick reference)
- Canonical/host logic: `lib/site.ts`, `app/layout.tsx`, `app/page.tsx`, `app/properties/page.tsx`, `app/properties/[slug]/page.tsx`
- Sitemap/robots: `app/sitemap.ts`, `app/robots.ts`
- Schema: `app/layout.tsx` (only JSON-LD today)
- Headings: `app/properties/loading.tsx`, `app/paint/loading.tsx`, `app/components/PropertiesSection.tsx`
- Images/perf: `next.config.ts`, hero/gallery components, `app/globals.css`
- Stale deploy: rebuild + redeploy (see `proxy.ts` nonce CSP vs live CSP)

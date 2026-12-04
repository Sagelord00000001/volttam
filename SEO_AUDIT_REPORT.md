# Volttam — Google Search SEO Audit

**Audit date:** 4 December 2026  
**Audit type:** Pre-implementation baseline audit  
**Primary reference:** Google Search Central documentation, plus PageSpeed Insights / web.dev for Core Web Vitals  
**Codebase:** Next.js `16.2.9`, App Router, Drizzle ORM + Neon PostgreSQL  
**Canonical host:** `https://www.volttam.com`  
**Test environment:** Local production build (`next build` + `next start`) on port 3001, using the configured Neon database.

> **Scope note:** This audit covers the public codebase, rendered metadata, HTTP behaviour, sitemap/robots, structured data, internal linking, content quality, and known performance risks. It does **not** claim access to Google Search Console, PageSpeed field data, Rich Results Test, Manual Actions, Security Issues, or Google Business Profile. Those items are listed under **Needs external verification** and must not be treated as passed.
>
> **Production note:** During the audit, `https://www.volttam.com` was serving an older deployment. `/journal` and its published article URLs returned 404 in production while the local build served them correctly. The findings below describe the codebase and local production build, not the stale live deployment.

---

## 1. Executive summary

Volttam has a solid SEO foundation: one canonical host, clear per-page titles and descriptions, canonical tags, a working sitemap, a valid robots policy, Organization/WebSite structured data, BlogPosting/FAQ/Breadcrumb schema on Journal articles, proper noindex on cart/search/thin tag pages, and scoped Google Tag Manager.

The most serious problems are not broad metadata failures. They are **indexation-control and data-integrity failures**:

1. **Soft 404s:** missing property and Journal detail URLs return HTTP `200`, not `404`.
2. **Unpublished properties are publicly retrievable** by direct URL because the detail query does not filter `published`.
3. **Live property data conflicts with the repository seed data** (notably Cove Terraces’ location and price), so public listings may be inaccurate or duplicated.
4. **Admin login is indexable** and renders a duplicated brand suffix.
5. **Structured-data references on `/paint-projects` do not match the root `@id` values.**
6. **Several public claims and statistics are unverified** and should not be treated as substantiated SEO content.

No numeric “SEO score” is assigned. Google does not provide one, and this audit has no verified ranking, search-volume, backlink, or field-performance data.

### Status summary

| Area | Status | Notes |
|---|---|---|
| Canonical host and canonical tags | **PASS** | Canonical host is consistently `https://www.volttam.com`; subdomain rewrites canonicalise to the main host. |
| Titles and descriptions | **PARTIAL** | Public pages are generally unique and accurate. Admin login and legal pages are incomplete. |
| HTTP status handling | **FAIL** | Missing dynamic detail records return `200` soft 404s. |
| Indexation controls | **PARTIAL** | Cart/search/thin tags are noindexed; unpublished property URLs and admin login are not adequately controlled. |
| XML sitemap | **PARTIAL** | Includes static, published property, and published Journal URLs. Indexable Journal taxonomy pages are omitted. |
| robots.txt | **PARTIAL** | Accessible and points to the canonical sitemap; bare `/admin` is not covered. |
| Structured data | **PARTIAL** | Core Organization/WebSite/BlogPosting/Product schema exists. Some references and real-estate fields are inaccurate or unsupported by Google Search. |
| Content quality / E-E-A-T | **PARTIAL** | Journal content is substantive and authored. Some statistics and operational claims are unverified. |
| Internal linking | **PARTIAL** | Header/footer/breadcrumbs exist. Mobile menu omits Journal; footer product links are generic. |
| Images | **PARTIAL** | `next/image` is used with dimensions/sizes. Several alts are generic. |
| Core Web Vitals | **NEEDS EXTERNAL VERIFICATION** | No field data. Code review found performance risks (dynamic rendering, 40-frame scroll animation). |
| Security / crawl hygiene | **PASS with caveat** | HSTS, CSP, frame denial, nosniff, and referrer policy are present. External security issues are unverified. |
| Rich results eligibility | **NEEDS EXTERNAL VERIFICATION** | Do not promise rich results. `RealEstateListing` is not a documented Google Search feature; FAQ rich results are restricted. |
| Search Console / GBP | **NEEDS EXTERNAL VERIFICATION** | No access in this environment. |

---

## 2. What was inspected

### Code paths reviewed

- `app/layout.tsx` — root metadata, title template, Organization/RealEstateAgent/WebSite JSON-LD.
- `lib/seo.ts` — canonical, Open Graph, Twitter, noindex helper.
- `app/sitemap.ts` — static, property, and Journal sitemap generation.
- `app/robots.txt/route.ts` — robots policy and sitemap directive.
- `proxy.ts` — CSP, auth guard, host-based rewrites.
- `next.config.ts` — image formats, remote patterns, `htmlLimitedBots`.
- `app/properties/page.tsx` and `app/properties/[slug]/page.tsx` — listing and detail metadata, breadcrumbs, `RealEstateListing` JSON-LD.
- `lib/queries.ts` — public property queries.
- `app/journal/[slug]/page.tsx`, `app/journal/*` — Journal metadata, taxonomy, BlogPosting/FAQ/Breadcrumb schema, internal links.
- `lib/journalQueries.ts`, `lib/journalView.ts` — public filters, dates, reading time, schema builders.
- `app/paint/page.tsx`, `app/paint-projects/page.tsx` — paint metadata, Product/Service/WebPage/Breadcrumb schema, product cards.
- `app/admin/layout.tsx`, `app/admin/login/page.tsx` — private-area metadata and indexability.
- `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/cookies/page.tsx` — legal-page metadata.
- `app/not-found.tsx`, `app/journal/[slug]/not-found.tsx` — error states.
- `app/components/Header.tsx`, `Footer.tsx`, property cards, Journal cards, `PropertyGallery`, `BuildAnimation`.
- `app/components/GoogleTag.tsx`, `app/paint-projects/layout.tsx` — tag scope.
- `lib/pricing.ts`, `app/components/BulkOrderOffer.tsx`, `BulkOrderPopup.tsx` — bulk-offer copy.

### Verification performed

- Rendered representative pages with `curl` and inspected HTML `<head>`.
- Checked HTTP status codes, redirects, titles, descriptions, canonicals, robots meta, H1s, and JSON-LD.
- Checked `/robots.txt` and `/sitemap.xml`.
- Checked trailing-slash redirects and unknown routes.
- Queried the configured Neon database for published properties and Journal posts.
- Compared live property data with the local SQLite seed data.
- Confirmed Google Tag Manager is mounted only by the `/paint-projects` layout.

---

## 3. Page-by-page matrix

Statuses use **PASS**, **PARTIAL**, **FAIL**, **NOT APPLICABLE**, and **NEEDS EXTERNAL VERIFICATION**.

| Page / URL | HTTP | Title (rendered) | Canonical | Robots | Status | Notes |
|---|---:|---|---|---|---|---|
| `/` | 200 | `Premium Real Estate & Paint in Lagos \| Volttam` | `https://www.volttam.com` | index, follow | **PASS** | Title is not duplicated. H1 is “Built Strong. Built Volttam.” Root schema present. |
| `/properties` | 200 | `Properties for Sale in Lagos \| Volttam` | `/properties` | index, follow | **PARTIAL** | Title is commercial and accurate; H1 is generic (“Homes built to last.”). |
| `/properties/voltte-residence` | 200 | `Voltte Residence — Ajah, Lagos \| Volttam` | self | index, follow | **PARTIAL** | Valid detail page. Schema address duplicates region; live data conflicts with local seed. |
| `/properties/cove-terraces` | 200 | `Cove Terraces — Ajah, Lagos \| Volttam` | self | index, follow | **FAIL** | Live data says Ajah/₦80M; local seed says Ikoyi/₦620M. Source of truth must be confirmed. |
| `/properties/nonexistent` | **200** | `Property Not Found \| Volttam` | none | noindex, follow | **FAIL** | Soft 404. Should return `404`. |
| `/paint` | 200 | `Buy Premium Paint in Lagos \| Volttam` | `/paint` | index, follow | **PASS** | Title, H1, Product schema, prices, and bulk offer present. Product names are not headings. |
| `/paint-projects` | 200 | `Paint Company in Lagos \| Volttam Paint Projects` | `/paint-projects` | index, follow | **PASS with caveat** | Good commercial landing page. Schema `@id` references do not match root IDs. |
| `/journal` | 200 | `Volttam Journal \| Volttam` | `/journal` | index, follow | **PASS** | ItemList schema and published posts present. H1 is brand-led, not keyword-led. |
| `/journal/how-to-calculate-paint-for-a-room` | 200 | `Calculate Paint for a Room in Nigeria \| Volttam` | self | index, follow | **PASS** | BlogPosting, FAQ, Person, Breadcrumb schema present. |
| `/journal/questions-to-ask-before-buying-property-in-lagos` | 200 | `Buying Property in Lagos: Questions to Ask \| Volttam` | self | index, follow | **PASS** | Article is indexable and internally linked. |
| `/journal/category/paint-guides` | 200 | `Paint & Finishing Guides \| Volttam` | self | index, follow | **PARTIAL** | Indexable (2+ posts) but absent from sitemap. |
| `/journal/author/chukwuebuka-sage` | 200 | `Articles by Chukwuebuka Sage \| Volttam` | self | index, follow | **PARTIAL** | Indexable but absent from sitemap. |
| `/journal/tag/paint-quantity` | 200 | `paint quantity Articles \| Volttam` | self | noindex, follow | **PASS** | Thin tag page correctly noindexed. Title casing is weak but non-critical. |
| `/journal/search` | 200 | `Search the Journal \| Volttam` | self | noindex, follow | **PASS** | Correctly excluded from indexing. |
| `/journal/nonexistent-article` | **200** | `Article Not Found \| Volttam` | missing URL | noindex, follow | **FAIL** | Soft 404. Should return `404`. |
| `/about` | 200 | `About Us \| Volttam` | `/about` | index, follow | **PARTIAL** | Strong narrative, but statistics are unverified. |
| `/contact` | 200 | `Contact Us \| Volttam` | `/contact` | index, follow | **PASS** | Clear contact page; no unnecessary third-party map embed. |
| `/faq` | 200 | `Frequently Asked Questions \| Volttam` | `/faq` | index, follow | **PASS** | Useful Q&A content. FAQ rich results are not guaranteed. |
| `/privacy` | 200 | `Privacy Policy \| Volttam` | `/privacy` | index, follow | **PARTIAL** | Canonical present, but no description/OG/Twitter metadata. |
| `/terms` | 200 | `Terms of Service \| Volttam` | `/terms` | index, follow | **PARTIAL** | Same metadata gap. |
| `/cookies` | 200 | `Cookie Policy \| Volttam` | `/cookies` | index, follow | **PARTIAL** | Same metadata gap. |
| `/cart` | 200 | `Your Cart \| Volttam` | `/cart` | noindex, follow | **PASS** | Correctly excluded from indexing and sitemap. |
| `/admin` | 307 | — | — | — | **PASS** | Redirects to login. |
| `/admin/login` | 200 | `Admin — Volttam \| Volttam` | none | index, follow | **FAIL** | Indexable private login page with duplicated brand suffix. |
| `/does-not-exist` | 404 | `Page Not Found \| Volttam` | none | noindex | **PASS** | True 404 and noindex. |
| `/sitemap.xml` | 200 | — | — | — | **PARTIAL** | 17 URLs: 11 static, 2 properties, 4 articles. Taxonomy pages omitted. |
| `/robots.txt` | 200 | — | — | — | **PARTIAL** | Sitemap directive present; bare `/admin` not disallowed. |

### Trailing-slash and case checks

| URL | Result | Status |
|---|---|---|
| `/properties/` | `308` → `/properties` | **PASS** |
| `/journal/` | `308` → `/journal` | **PASS** |
| `/paint/` | `308` → `/paint` | **PASS** |
| `/paint-projects/` | `308` → `/paint-projects` | **PASS** |
| `/about/` | `308` → `/about` | **PASS** |
| `/PROPERTIES` | `404` | **PASS** (no duplicate case variant) |
| `/Properties` | `404` | **PASS** (no duplicate case variant) |

---

## 4. Priority findings

### P0 — Critical indexation / data-integrity issues

#### P0-01 — Missing dynamic detail pages return HTTP 200 (soft 404s)

**Evidence**

- `GET /properties/nonexistent` → `200 OK`, title `Property Not Found | Volttam`, `noindex, follow`, no canonical.
- `GET /journal/nonexistent-article` → `200 OK`, title `Article Not Found | Volttam`, `noindex, follow`, canonical to the missing URL.

**Why it matters**

Google treats a page that returns `200` as a valid URL. A “not found” page served with `200` is a soft 404. It can be indexed, consume crawl budget, and create confusing duplicate/empty results. The `noindex` fallback reduces the risk but does not replace a correct HTTP status.

**Likely cause**

Both dynamic routes call `notFound()` from the page component after `generateMetadata` has already produced metadata. Their route segments have `loading.tsx` streaming boundaries (`app/properties/loading.tsx`, `app/journal/loading.tsx`), so the response shell can be sent before the page throws `notFound()`.

**Required fix**

- Call `notFound()` from `generateMetadata` when the record is genuinely missing, before returning fallback metadata.
- Keep `notFound()` in the page component for defence in depth.
- Re-test with `curl -I` and confirm `404`.
- Do not turn database connection failures into 404s; those should remain temporary `5xx` responses to avoid de-indexing valid pages.

**Affected files**

- `app/properties/[slug]/page.tsx`
- `app/journal/[slug]/page.tsx`
- `lib/queries.ts`
- `lib/journalQueries.ts`

---

#### P0-02 — Unpublished property detail URLs are publicly retrievable

**Evidence**

`getPropertyBySlug()` in `lib/queries.ts` queries only by `slug`:

```ts
db.select().from(properties).where(eq(properties.slug, slug))
```

It does not filter `published = true`. The public listing and sitemap do filter published properties, but a direct URL to an unpublished property still resolves.

**Why it matters**

Unpublishing a property should remove it from public access. Without the filter, an obsolete, withdrawn, or pre-launch property can still be accessed and indexed if the URL is known or linked externally. This is both an SEO and a business-confidentiality issue.

**Required fix**

- Add `eq(properties.published, true)` to the detail query.
- Return `undefined` for unpublished properties so the route 404s.
- Confirm the admin area does not depend on this public helper for editing unpublished records. Current usage is public-only.

**Affected files**

- `lib/queries.ts`
- `app/properties/[slug]/page.tsx`

---

#### P0-03 — Live property data conflicts with repository seed data

**Evidence**

Configured Neon database at audit time returned:

| Slug | Live location | Live price | Local SQLite seed |
|---|---|---|---|
| `voltte-residence` | Ajah, Lagos | ₦80,000,000 | Ajah, Lagos / ₦80,000,000 |
| `cove-terraces` | **Ajah, Lagos** | **₦80,000,000** | **Ikoyi, Lagos / ₦620,000,000** |
| `aurora-heights` | absent | absent | present (upcoming, Victoria Island) |

The live `/properties/cove-terraces` page and `RealEstateListing` schema therefore publish “Ajah, Lagos” and “₦80M”, not the Ikoyi/₦620M values in the repository seed.

**Why it matters**

- The page title, H1, body, metadata, and structured data all inherit the wrong values.
- Two published properties currently show the same location and price, which looks like duplicate/thin content and undermines trust.
- Wrong prices on real-estate listings are a material user and business risk.

**Status:** **NEEDS OWNER VERIFICATION / OWNER ACTION**

This audit cannot determine which source is authoritative. Do not run a migration or seed against Neon without explicit approval. The owner must confirm the correct location, price, availability, and whether Aurora Heights should be published.

**Affected files / data**

- `local.db` seed data
- Configured Neon `properties` table
- All property pages and `RealEstateListing` schema

---

### P1 — High-impact fixes

#### P1-01 — Admin login is indexable and has a duplicated brand suffix

**Evidence**

`GET /admin/login` → `200`, title `Admin — Volttam | Volttam`, `robots=index, follow`.

`app/admin/layout.tsx` sets `title: 'Admin — Volttam'`, then the root template appends ` | Volttam`.

**Why it matters**

Private authentication pages should not be indexed. Although `robots.txt` disallows `/admin/`, robots exclusion is not an index-removal mechanism, and the page currently advertises indexability.

**Required fix**

- Add `robots: { index: false, follow: false }` to the admin layout or login metadata.
- Use a title without the brand suffix (for example, `Admin`).
- Add `Disallow: /admin` to robots.txt for defence in depth.

**Affected files**

- `app/admin/layout.tsx`
- `app/robots.txt/route.ts`

---

#### P1-02 — `/paint-projects` structured-data references do not match root `@id`s

**Evidence**

`app/layout.tsx` defines:

- `https://www.volttam.com/#organization`
- `https://www.volttam.com/#website`

`app/paint-projects/page.tsx` builds references with:

```ts
`${absoluteUrl("/")}#website`
`${absoluteUrl("/")}#organization`
```

Because `absoluteUrl("/")` has no trailing slash, the emitted values are:

- `https://www.volttam.com#website`
- `https://www.volttam.com#organization`

Those are different identifiers from the root graph.

**Why it matters**

The WebPage, Service, and service provider references point to non-existent nodes. This weakens entity reconciliation and can cause structured-data validators to report unresolved references.

**Required fix**

- Use the exact root identifiers, e.g. `${APEX_URL}/#website` and `${APEX_URL}/#organization`, or centralise them in a helper.
- Re-validate JSON-LD after the change.

**Affected files**

- `app/paint-projects/page.tsx`
- optionally `app/layout.tsx` / shared schema helpers

---

#### P1-03 — Unverified statistics and claims on About/Home

**Evidence**

- Homepage hero statistics: `8+`, `50K+`, `120+`.
- About page statistics: “8+ years”, “50K+ satisfied clients”, “120+ homes delivered”.
- About page also makes quality/operations claims that are not independently evidenced in the repository.

**Why it matters**

Google’s guidance on people-first, trustworthy content and E-E-A-T places weight on accurate, verifiable claims. Unsupported statistics can damage trust and create compliance risk. They are not structured-data violations, but they are content-quality risks.

**Status:** **NEEDS OWNER VERIFICATION**

Do not invent replacements. The owner should provide evidence for each number or approve softened wording. This audit does not remove or rewrite these claims without that confirmation.

**Affected files**

- `app/components/HeroSection.tsx`
- `app/about/page.tsx`

---

#### P1-04 — Legal pages lack descriptions and social metadata

**Evidence**

`/privacy`, `/terms`, and `/cookies` each define only a title and manual canonical:

```ts
export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: `${APEX_URL}/privacy` },
};
```

Rendered pages have no meta description, no Open Graph tags, and no Twitter card.

**Why it matters**

These pages are indexable and linked in the footer. Missing descriptions and social metadata produces weaker search snippets and incomplete sharing previews. It is not a ranking failure, but it is an easily corrected metadata gap.

**Required fix**

- Use the shared `pageMetadata()` helper with unique, accurate descriptions.
- Preserve the existing canonical URLs and page content.

**Affected files**

- `app/privacy/page.tsx`
- `app/terms/page.tsx`
- `app/cookies/page.tsx`

---

#### P1-05 — Indexable Journal taxonomy pages are absent from the sitemap

**Evidence**

- `/journal/category/paint-guides` and `/journal/author/chukwuebuka-sage` render `index, follow` and canonicalise to themselves.
- `/sitemap.xml` contains only static routes, property routes, and article routes. It does not contain category or author routes.
- Tag pages with fewer than 2 posts are correctly noindexed.

**Why it matters**

Sitemaps are discovery aids, not ranking guarantees. Omitting indexable taxonomy pages is not fatal when they are internally linked, but it weakens discovery and makes the sitemap incomplete.

**Required fix**

- Include category and author routes that meet the same non-thin threshold used by the pages (2+ published posts).
- Keep thin tag pages and search pages out of the sitemap.
- Ensure the sitemap still emits only canonical `www` URLs.

**Affected files**

- `app/sitemap.ts`
- `lib/journalQueries.ts` / `lib/journalView.ts`

---

#### P1-06 — `robots.txt` does not cover bare `/admin`

**Evidence**

Current policy:

```
Disallow: /api/
Disallow: /admin/
```

`/admin` itself redirects to `/admin/login`, but the bare path is not covered by the pattern `/admin/`.

**Why it matters**

Low risk because `/admin` is not linked publicly and redirects, but the policy is incomplete. Adding `Disallow: /admin` is a safe defence-in-depth measure alongside `noindex` on the login page.

**Affected file**

- `app/robots.txt/route.ts`

---

### P2 — Medium-impact improvements

#### P2-01 — `RealEstateListing` is not a documented Google Search feature

**Evidence**

Google’s real-estate listing documentation URL returned 404 during the audit. Google’s Search Gallery lists Organization, LocalBusiness, Product, and VacationRental, but not `RealEstateListing` as a supported rich-result type.

**Assessment**

`RealEstateListing` remains a valid schema.org type, but it should be treated as general structured data, **not** as a guaranteed Google rich result. The audit does not promise rich results from it.

Current implementation issues:

- `addressLocality: property.location` where the live value is `"Ajah, Lagos"`.
- `addressRegion: "Lagos"` is also set, producing a duplicated region (`Ajah, Lagos, Lagos`).
- `UPCOMING`/construction status is mapped to `InStock`.
- Price parsing uses a simple digit strip and does not handle ranges.
- No `datePosted` or `dateModified`.

**Safe improvements**

- Normalise locality and region so “Lagos” is not duplicated.
- Map construction/pre-order status to an accurate availability value, or omit `availability` when it cannot be represented accurately.
- Keep the schema only if it matches visible content. Do not add fields that are not evidenced.

**Affected files**

- `app/properties/[slug]/page.tsx`

---

#### P2-02 — Generic image alt text

**Evidence**

- `/properties` cards: `alt={p.name}`.
- Homepage featured property: `alt={property.name}`.
- Developments cards: `alt={p.name}`.
- Paint product images: `alt={p.name}`.
- Property gallery: `alt={`${altPrefix} — image ${active + 1}`}`.

**Why it matters**

Alt text should describe the image in context. A bare property or product name is better than an empty alt, but it does not distinguish a building exterior from a swatch or gallery view. This is an accessibility and image-search quality gap, not a ranking penalty.

**Safe improvements**

- Use `"{Property name} — {location}"` for property images.
- Use `"{Product name} paint product"` for product images.
- Keep gallery alts descriptive and stable.

**Affected files**

- `app/properties/page.tsx`
- `app/components/PropertiesSection.tsx`
- `app/components/DevelopmentsSection.tsx`
- `app/paint/page.tsx`
- `app/components/PropertyGallery.tsx`

---

#### P2-03 — Paint product names are not headings

**Evidence**

On `/paint`, product names are rendered in a styled `<div>`:

```tsx
<div style={{ ... }}>{p.name}</div>
```

The page has an H1 and later H2s, but product names are not H2/H3 headings.

**Why it matters**

Heading structure helps users and assistive technology understand the page. It is not a direct Google ranking requirement, but it is a content-structure gap on a commercial page.

**Safe improvement**

- Render product names as `<h2>` or `<h3>` with the existing styles.
- Preserve the visual design.

**Affected file**

- `app/paint/page.tsx`

---

#### P2-04 — `/properties` H1 is generic relative to its title

**Evidence**

- Title: `Properties for Sale in Lagos | Volttam`
- H1: `Homes built to last.`

**Why it matters**

The title targets “properties for sale in Lagos”; the H1 does not. Google does not require exact-match headings, but alignment improves clarity and reinforces the page’s topic.

**Safe improvement**

- Change the H1 to a natural commercial heading such as “Properties for Sale in Lagos.”
- Move “Homes built to last.” into the supporting paragraph or eyebrow.
- Preserve the existing layout and visual hierarchy.

**Affected file**

- `app/properties/page.tsx`

---

#### P2-05 — Performance risks: dynamic rendering and 40-frame scroll animation

**Evidence**

- Public pages use `export const dynamic = 'force-dynamic'`.
- `BuildAnimation` loads 40 JPEG frames (`/frames/f01.jpg` … `/frames/f40.jpg`) on scroll.
- `next.config.ts` sets `htmlLimitedBots: /.*/`, disabling streaming metadata for every user agent.

**Why it matters**

- `force-dynamic` means no full-route cache; TTFB depends on the database and server render.
- 40 sequential image loads can add network cost and main-thread work, especially on mobile.
- Forcing blocking metadata for all UAs can delay first paint compared with streaming metadata for normal browsers.

These are risks, not proven failures. Field Core Web Vitals are required before assigning pass/fail.

**Status:** **NEEDS EXTERNAL VERIFICATION**

**Possible follow-ups (only with performance data)**

- Consider caching/revalidation for stable public pages without breaking admin freshness.
- Reduce frame count or lazy-load frames more aggressively.
- Restrict `htmlLimitedBots` to actual limited bots rather than all UAs.

---

#### P2-06 — Journal `inLanguage` does not match the document language

**Evidence**

- Root `<html lang="en">`.
- Article JSON-LD uses `inLanguage: "en-NG"`.

**Why it matters**

Both can be valid, but the mismatch weakens consistency. There is no hreflang requirement because the site targets one language/market.

**Safe improvement**

- Use `en` in JSON-LD to match the document, or update the document and schema together after an i18n review.

**Affected files**

- `lib/journalView.ts`
- `app/layout.tsx`

---

#### P2-07 — Mobile menu omits Journal

**Evidence**

- Desktop navigation includes `/journal`.
- Mobile menu items include Properties, Paint, Why Volttam, Contact — but not Journal.

**Why it matters**

Journal articles are a key content layer. The omission is an internal-linking and discoverability gap on mobile.

**Safe improvement**

- Add `{ href: "/journal", label: "Journal" }` to the mobile menu.
- Preserve the existing mobile menu design.

**Affected file**

- `app/components/Header.tsx`

---

#### P2-08 — Footer product links are generic

**Evidence**

Footer product links (“Screeding Paint”, “Emulsion Paint”, “Matt & Satin”) all point to `/paint`, not to the corresponding product anchors or detail sections.

**Why it matters**

Specific anchors improve navigation and help users reach the relevant product content. The current links work but are less useful.

**Safe improvement**

- Link to `/paint#screeding`, `/paint#emulsion`, `/paint#matt`, `/paint#satin` where the IDs exist.
- Keep the visible labels unchanged.

**Affected file**

- `app/components/Footer.tsx`

---

### P3 — Low-impact / housekeeping

- `/journal/tag/paint-quantity` title is lowercase (`paint quantity Articles`). It is noindexed, so low priority.
- Property cards show an empty bathroom value when `baths` is `null` (`3 bd ·  ba`). This is a content-polish issue.
- `Product` schema entries all use `/paint` as their URL. This is acceptable while products do not have individual pages, but it limits per-product entity clarity.
- Sitemap `priority` and `changeFrequency` are ignored by Google. Harmless, but not an SEO lever.
- FAQPage schema is valid, but Google restricts FAQ rich results to authoritative government/health sites. Do not expect FAQ rich results.
- No hreflang is needed for a single-language, single-market site. **NOT APPLICABLE**.
- AMP is not needed. **NOT APPLICABLE**.

---

## 5. Technical SEO checklist

| Check | Status | Evidence / notes |
|---|---|---|
| One canonical host | **PASS** | Canonical tags and sitemap use `https://www.volttam.com`; subdomains rewrite to canonical pages. |
| HTTPS | **PASS (external confirmation needed)** | Local routes render under the production-style host; live HSTS header present. Confirm certificate and HTTP→HTTPS redirect in production. |
| `www` vs non-`www` | **NEEDS EXTERNAL VERIFICATION** | Confirm `volttam.com` → `https://www.volttam.com` with a single 301 in production. |
| Unique title tags | **PASS** | Public pages render unique titles. Admin login is the exception. |
| Title template | **PASS** | Root template appends ` | Volttam`; homepage title is not duplicated. |
| Meta descriptions | **PARTIAL** | Public marketing/content pages have descriptions; legal pages do not. |
| Canonical tags | **PASS** | Present and self-referential on indexable pages; missing on 404 fallbacks (acceptable once status is fixed). |
| Robots meta | **PARTIAL** | Cart/search/thin tags correct; admin login incorrect; dynamic 404 fallbacks noindex but wrong status. |
| XML sitemap | **PARTIAL** | Valid, canonical, excludes private/thin pages; omits indexable taxonomy pages. |
| robots.txt | **PARTIAL** | Accessible; sitemap directive correct; bare `/admin` missing. |
| 404 handling | **FAIL** | Dynamic detail routes return 200. Global 404 returns 404. |
| Redirects | **PASS** | Trailing slashes 308 to canonical paths; uppercase variants 404. |
| Pagination | **NOT APPLICABLE** | No paginated public archives found. |
| Faceted navigation | **NOT APPLICABLE** | No indexable faceted URLs found. Paint quote query params canonicalise to `/paint-projects`. |
| Duplicate content | **PARTIAL** | Canonicals and host rewrites reduce duplication; live property data may duplicate location/price across two pages. |
| Internal links | **PARTIAL** | Header/footer/breadcrumbs/articles link well; mobile Journal link and specific footer product anchors are missing. |
| Breadcrumbs | **PASS** | Visible breadcrumbs and BreadcrumbList schema on property and Journal pages. |
| Image optimization | **PARTIAL** | `next/image`, AVIF/WebP, sizes, priority on hero. Some alts generic; 40-frame animation is heavy. |
| Lazy loading | **PASS** | Non-hero images use default lazy loading; hero uses priority. |
| Mobile-friendly layout | **NEEDS EXTERNAL VERIFICATION** | Code uses responsive CSS and viewport meta; no real-device/Lighthouse test performed here. |
| Security headers | **PASS** | HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP observed. |
| Mixed content | **PASS** | No obvious HTTP asset URLs in rendered public pages. |
| Google tag scope | **PASS** | `GoogleTag` is mounted only by `app/paint-projects/layout.tsx`; not in Journal or root layout. |
| Analytics/consent | **NEEDS EXTERNAL VERIFICATION** | Cookie banner exists; confirm consent behaviour and tag firing in production. |

---

## 6. Structured data review

### Present

- **Organization** and **WebSite** in `app/layout.tsx`.
- **RealEstateAgent/LocalBusiness** in `app/layout.tsx`.
- **RealEstateListing** and **BreadcrumbList** on property detail pages.
- **BlogPosting**, **FAQPage**, **Person**, and **BreadcrumbList** on Journal articles.
- **ItemList** on Journal collection pages.
- **Product** entries on `/paint`.
- **WebPage**, **Service**, and **BreadcrumbList** on `/paint-projects`.

### Status: **PARTIAL**

**Strengths**

- JSON-LD is server-rendered with a CSP nonce.
- Journal article schema includes headline, description, image, dates, author, publisher, mainEntityOfPage, and language.
- Breadcrumb schema matches visible breadcrumbs.
- Product schema uses prices from the catalogue.

**Issues**

1. **`@id` mismatch on `/paint-projects`** — references point to `https://www.volttam.com#organization` / `#website` instead of `https://www.volttam.com/#organization` / `/#website`.
2. **`RealEstateListing` is not a documented Google Search rich-result type** — keep only as general schema.org markup; do not promise rich results.
3. **Address duplication** — `addressLocality: "Ajah, Lagos"` plus `addressRegion: "Lagos"`.
4. **Availability accuracy** — construction/upcoming status maps to `InStock`.
5. **Price parsing** — simple digit strip; ranges and non-numeric prices may produce wrong values.
6. **FAQ rich results are restricted** — FAQPage is valid but not a guaranteed Search appearance.

### Recommendation

- Fix the `@id` references.
- Normalise address fields.
- Make availability and price mapping explicit and accurate.
- Validate with Google’s Rich Results Test and Schema Markup Validator after changes.
- Do not add ratings, reviews, addresses, prices, or credentials that are not visible and verified.

---

## 7. Content and E-E-A-T review

### Strengths

- Journal articles are substantive, category-organised, authored, and internally linked to properties and paint products.
- The author identity is consistently “Chukwuebuka Sage” with the Aelionix role.
- Buyer-intent pages exist on `/paint` and `/paint-projects`; informational Journal articles carry product/quote CTAs.
- Bulk offer copy states the 200-bucket minimum alongside the 20% discount.
- Contact details, business address, and service areas are visible.
- No fabricated ratings, reviews, prices, or business credentials were added.

### Gaps

- Homepage and About statistics are unverified (P1-03).
- Some service claims (“independent inspectors”, “zero-compromise”, “24-hour response”) are not evidenced in the repository.
- Legal pages are indexable but have thin metadata.
- The Journal tag title casing is weak (`paint quantity Articles`), though noindexed.
- Property data source-of-truth conflict is the largest content risk (P0-03).

### E-E-A-T actions

1. Owner to verify or remove the statistics.
2. Keep author bios and article bylines consistent.
3. Add evidence for operational claims where possible (certifications, inspection process, guarantees).
4. Maintain visible last-updated dates on legal and high-value pages.
5. Do not create new Journal posts unless a keyword has no existing page.

---

## 8. Core Web Vitals and performance

**Status: NEEDS EXTERNAL VERIFICATION**

No PageSpeed Insights field data, CrUX data, or real-device measurements were available. The following are code-level risks only:

| Risk | Evidence | Impact | Priority |
|---|---|---|---|
| Dynamic rendering | `force-dynamic` on public pages | Higher TTFB; no full-route cache | P2 |
| 40-frame scroll animation | `BuildAnimation` loads 40 JPEGs | Network/main-thread cost on mobile | P2 |
| Blocking metadata for all UAs | `htmlLimitedBots: /.*/` | Delays first paint for normal browsers | P2 |
| Large hero image | Homepage hero uses `/frames/f39.jpg` with priority | LCP depends on image weight/CDN | P2 |
| Database latency | Neon fetch failures observed during audit | Can delay render or trigger fallback content | P1 operational |

**What must be measured before changes**

- LCP, INP, CLS from PageSpeed Insights field data.
- Mobile and desktop lab data.
- Server response time and Neon query latency.
- Image transfer sizes for the hero and build animation frames.

Do not optimise by removing content or features without data.

---

## 9. External verification required

The following cannot be confirmed from this environment. They are **not** passes.

| Item | Why it matters | Required access |
|---|---|---|
| Google Search Console verification | Confirm property ownership and index coverage | Search Console |
| Index coverage / excluded URLs | Identify soft 404s, crawled-not-indexed, duplicates | Search Console |
| Sitemap submission and processing | Confirm Google has read the sitemap | Search Console |
| Manual Actions | Confirm no manual penalties | Search Console |
| Security Issues | Confirm no hacked content/malware | Search Console |
| Core Web Vitals field data | Real-user LCP/INP/CLS | PageSpeed Insights / CrUX |
| Rich Results Test | Validate Product, BlogPosting, Breadcrumb, FAQ | Rich Results Test |
| Google Business Profile | Local entity accuracy and NAP consistency | GBP access |
| Production redirects | `http`→`https`, non-`www`→`www`, trailing slash | DNS/hosting |
| Production deployment | Current live site is stale | Vercel/deployment access |
| Live database source of truth | Cove Terraces / Aurora conflict | Owner/database access |
| Analytics/consent firing | Confirm GTM only on `/paint-projects` | GTM/consent tooling |

---

## 10. Prioritised remediation plan

### P0 — before any production release

1. **Fix soft 404s** by calling `notFound()` from `generateMetadata` and re-testing `/properties/nonexistent` and `/journal/nonexistent-article` for HTTP `404`.
2. **Filter unpublished properties** in `getPropertyBySlug`.
3. **Resolve the live property data conflict** with the owner; do not migrate/seed Neon without approval.

### P1 — next release

4. Add `noindex` to admin layout/login and fix the duplicated admin title.
5. Fix `/paint-projects` `@id` references.
6. Add descriptions/OG/Twitter metadata to privacy, terms, and cookies.
7. Add indexable Journal category/author pages to the sitemap.
8. Add `Disallow: /admin` to robots.txt.
9. Get owner verification for homepage/About statistics.

### P2 — quality and performance

10. Improve `RealEstateListing` address/availability/price handling.
11. Improve image alt text and product heading structure.
12. Align `/properties` H1 with its commercial title.
13. Measure Core Web Vitals before changing caching or the build animation.
14. Add Journal to the mobile menu and specific product anchors to footer links.
15. Align `inLanguage` with the document language.

### P3 — housekeeping

16. Improve tag title casing.
17. Conditionally hide empty bathroom values on property cards.
18. Consider per-product URLs only if the product catalogue grows.

---

## 11. What this audit does not claim

- No guaranteed rankings, first-page positions, traffic increases, or rich results.
- No invented search volume, keyword difficulty, backlink counts, or SEO scores.
- No claim that schema markup will produce a specific Search appearance.
- No claim that the local build matches the stale production deployment.
- No claim that the live database is correct; the owner must resolve the data conflict.

---

## 12. Audit conclusion

The site is structurally well built and already implements most foundational SEO controls. The blocking issues are concentrated and fixable: true 404 statuses, published-only property access, admin indexability, structured-data reference consistency, and live property data accuracy.

Once the P0 and P1 items are implemented and validated, the remaining risk is primarily content verification, performance measurement, and production deployment hygiene — not a missing SEO foundation.

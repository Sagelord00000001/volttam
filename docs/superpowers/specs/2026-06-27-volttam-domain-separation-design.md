# Volttam — Domain Separation, DB-driven UI, Cross-linking & Image Protection

**Date:** 2026-06-27
**Status:** Approved

---

## Overview

Four distinct improvements to the Volttam Next.js app:

1. Fix stale UI — public pages query the database, not the static data file
2. Separate the homes and paint businesses by domain/env var via `proxy.ts`
3. Add SEO-optimised cross-linking callout sections between the two sites
4. Protect images from direct download, hotlinking, and right-click save

---

## 1. DB-Driven Public Pages

### Problem
`app/lib/data.ts` is a hardcoded TypeScript array. Admin writes to SQLite via Drizzle. Public pages import from `data.ts`. Deleting via admin has no effect on what visitors see.

### Solution
Create `lib/queries.ts` with three server-side query functions that hit the DB directly. All public pages switch to these queries. `data.ts` is retained only for the seed script.

### Files changed
| File | Change |
|------|--------|
| `lib/queries.ts` | **New** — `getPublishedProperties()`, `getPropertyBySlug(slug)`, `getPaintProducts()`, `getPublishedTestimonials()` |
| `app/components/PropertiesSection.tsx` | Convert to async server component; fetch first published property from DB |
| `app/properties/page.tsx` | Replace `import { properties }` with `getPublishedProperties()` |
| `app/properties/[slug]/page.tsx` | Replace static lookup with `getPropertyBySlug(slug)`; return `notFound()` if missing |
| `app/paint/page.tsx` | Replace `import { paintProducts }` with `getPaintProducts()` |
| `app/components/PaintSection.tsx` | Accept `products` prop; parent fetches from DB |
| `app/components/TestimonialsSection.tsx` | Convert to async server component; fetch from DB |

### Data rules
- Properties: only rows where `published = true` are returned
- Paint products: only rows where `published = true`
- Testimonials: only rows where `visible = true`
- `data.ts` import removed from all UI files; seed script is its only consumer

---

## 2. Domain Separation

### Mechanism
A single Next.js deployment serves both businesses. `proxy.ts` decides which landing page to show at `/` based on:
1. `SITE` environment variable (`homes` | `paint`) — checked first
2. Hostname fallback — if hostname contains `"paint"`, treat as paint site

When the paint site is detected, `proxy.ts` rewrites `/` internally to `/paint` (URL stays `/`).

### Environment variables (new)
| Variable | Example | Purpose |
|----------|---------|---------|
| `SITE` | `homes` \| `paint` | Which business this deployment serves. Defaults to `homes` if unset. |
| `HOMES_URL` | `https://volttam.vercel.app` | Canonical URL of the homes site — used in cross-links and schema |
| `PAINT_URL` | `https://volttam-paint.vercel.app` | Canonical URL of the paint site — used in cross-links and schema |

### Vercel setup (two projects, one repo)
- **Project 1:** `volttam` → `SITE=homes`, `HOMES_URL=<project1-url>`, `PAINT_URL=<project2-url>`
- **Project 2:** `volttam-paint` → `SITE=paint`, `HOMES_URL=<project1-url>`, `PAINT_URL=<project2-url>`

### Local development
- Homes: `SITE` unset (or `SITE=homes`) → `npm run dev`
- Paint: add `SITE=paint` to `.env.local` → `npm run dev`

### When a real domain is purchased
Add the custom domain in Vercel settings for the correct project. The hostname fallback in `proxy.ts` picks it up automatically — zero code change.

### Files changed
| File | Change |
|------|--------|
| `proxy.ts` | Add site-mode detection; rewrite `/` → `/paint` on paint domain |
| `.env.local` | Add `SITE`, `HOMES_URL`, `PAINT_URL` entries |
| `.env.example` | Document all three new vars |

---

## 3. Cross-linking (SEO-optimised)

### Callout sections

**Homes site** — new `SisterSiteCallout` component inserted between `WhySection` and `TestimonialsSection` in `app/page.tsx`:
- Headline (H2): *"Every Volttam home is finished in Volttam paint."*
- Body: *"The same professional-grade coatings used on our residences are available for your own projects — screeding to satin."*
- CTA button: *"Explore Volttam Paint →"* → links to `PAINT_URL`

**Paint site** — same component, `paint` variant, inserted above the bottom CTA in `app/paint/page.tsx`:
- Headline (H2): *"See our paint in the homes we build."*
- Body: *"Every Volttam residence is finished with our own coatings. Explore the homes where Volttam paint lives."*
- CTA button: *"View Volttam Homes →"* → links to `HOMES_URL`

Both use semantic heading hierarchy, keyword-rich anchor text, and `rel="noopener"` on external links.

### Footer links
`app/components/Footer.tsx` — add small "Also from Volttam" line that links to the sister site. Reads `SITE` to know which link to show.

### Schema markup
Each site's root `layout.tsx` gets an `Organization` JSON-LD block:
```json
{
  "@type": "Organization",
  "name": "Volttam",
  "url": "<this site URL>",
  "sameAs": ["<sister site URL>"]
}
```
Tells Google both domains are the same company.

### Files changed
| File | Change |
|------|--------|
| `app/components/SisterSiteCallout.tsx` | **New** — accepts `variant: 'homes' \| 'paint'` |
| `app/page.tsx` | Insert `<SisterSiteCallout variant="homes" />` |
| `app/paint/page.tsx` | Insert `<SisterSiteCallout variant="paint" />` |
| `app/components/Footer.tsx` | Add sister site link |
| `app/layout.tsx` | Add Organization JSON-LD schema |

---

## 4. Image Protection

### Layer 1 — Server-side (strict)
`proxy.ts` intercepts all `/assets/` requests and checks the `Referer` header:
- `Referer` is empty → direct URL access in a new tab → **403**
- `Referer` is from a different origin → hotlinking → **403**
- `Referer` matches this site's origin → normal page load → **pass through**

The `proxy.ts` `config.matcher` is updated to include `/assets/:path*`.

### Layer 2 — Frontend (casual deterrent)
New `ProtectedImage` component wraps Next.js `<Image>`:
- Outer `<div>` with `position: relative`; captures `onContextMenu={e => e.preventDefault()}`
- Transparent `<div>` overlay: `position: absolute; inset: 0; z-index: 1` — sits on top of the image, intercepts right-click
- `<Image draggable={false} />` with CSS `-webkit-user-drag: none; user-select: none`

All property images (gallery, listing cards, hero) are replaced with `<ProtectedImage>`. Paint products use CSS gradient swatches (no `<Image>` tags), so they are not in scope here.

### Files changed
| File | Change |
|------|--------|
| `proxy.ts` | Add `/assets/` Referer check; update `config.matcher` |
| `app/components/ProtectedImage.tsx` | **New** — wrapper component |
| `app/components/PropertiesSection.tsx` | Switch to `<ProtectedImage>` |
| `app/components/PropertyGallery.tsx` | Switch to `<ProtectedImage>` |
| `app/properties/page.tsx` | Switch to `<ProtectedImage>` |
| `app/properties/[slug]/page.tsx` | Switch to `<ProtectedImage>` |

---

## Out of scope
- Separate Next.js apps (one codebase serves both sites)
- Authentication on the paint site
- CDN-level image protection (Cloudflare, etc.)
- Watermarking images

---

## Rollout order
1. DB-driven pages (fixes the live bug first)
2. `ProtectedImage` component + proxy asset protection
3. `proxy.ts` site-mode routing + env vars
4. `SisterSiteCallout` + footer links + schema

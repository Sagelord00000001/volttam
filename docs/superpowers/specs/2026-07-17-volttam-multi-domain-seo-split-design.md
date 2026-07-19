# Volttam — Multi-Domain SEO Split (volttam.com / home.volttam.com / paint.volttam.com)

**Date:** 2026-07-17
**Status:** Approved

---

## Overview

The project already has partial "domain separation" infrastructure from an earlier design (`2026-06-27-volttam-domain-separation-design.md`): a `SITE` env var (`homes` | `paint`), `proxy.ts` hostname detection, `HOMES_URL`/`PAINT_URL` env vars, and a `SisterSiteCallout` cross-link component. That earlier design assumed two Vercel projects on `*.vercel.app` URLs.

The owner has now purchased `volttam.com` and wants a real three-domain SEO split:

- `volttam.com` (apex) — the "mother" brand site. Shows exactly what it shows today (full combined homepage: properties teaser, developments, paint teaser, why-section, testimonials, contact, newsletter). **No content changes.**
- `home.volttam.com` — dedicated properties site. Root rewrites to `/properties`, mirroring how the paint domain already rewrites root to `/paint`.
- `paint.volttam.com` — dedicated paint site. Root rewrites to `/paint` (existing behavior, unchanged).

Constraints from the owner:
- No page content/copy is to be rewritten as part of this work — this is routing, metadata, and config only.
- The site has never had a real custom domain attached before (first commit 2026-06-26), so there are no previously-indexed URLs to protect with redirects.
- Sitemaps/robots should split cleanly per domain rather than cross-listing both product lines everywhere.
- `/admin` stays on `volttam.com/admin` (apex) — it manages both properties and paint data, is already excluded from robots/sitemap, and keeping it on one domain avoids cross-subdomain cookie sharing for the JWT admin session.

---

## 1. Deployment topology

**Single Vercel project** (the existing "volttam" project) serves all three domains — no second project needed. Attach all three custom domains to it:

| Domain | Purpose |
|---|---|
| `volttam.com` (+ `www.volttam.com`) | Apex / mother site — full combined homepage, unchanged |
| `home.volttam.com` | Properties-only site |
| `paint.volttam.com` | Paint-only site |

One shared build, one shared database, one shared set of env vars (`DATABASE_URL`, `JWT_SECRET`, `BLOB_READ_WRITE_TOKEN`, etc.) — since it's the same app and data regardless of which domain a visitor lands on.

---

## 2. `proxy.ts` — hostname-based routing

Extend the existing `isPaint` hostname check into a three-way `siteMode`, derived primarily from the request's `host` header:

```
host starts with "home."  → siteMode = 'home'  → rewrite '/' to '/properties'
host starts with "paint." → siteMode = 'paint' → rewrite '/' to '/paint'   (existing behavior)
anything else (apex volttam.com, localhost, *.vercel.app) → siteMode = 'main' → no rewrite
```

The `SITE` env var remains supported as a **local-dev override only** (so `SITE=paint npm run dev` still previews paint mode without needing a matching hostname). In production, hostname is authoritative — env var branching is no longer needed per-deployment since there's only one deployment.

Everything else already in `proxy.ts` — `/assets/` hotlink protection, `/admin` JWT guard — is untouched; both already apply across all hostnames via the existing matcher.

---

## 3. SEO correctness

Because one deployment now answers for three hostnames, request-aware metadata is needed in place of hardcoded `volttam.com` values. This is plumbing, not content.

### `app/layout.tsx`
- Convert the static `metadata` export to an async `generateMetadata()` function.
- Read the incoming `host` via `headers()` from `next/headers`.
- `metadataBase` and `openGraph.url` resolve to `https://${host}` instead of a hardcoded apex URL.
- Org JSON-LD schema: `url` uses the real requesting host. `sameAs` lists the **other two** of the three domains (e.g., on `paint.volttam.com`, `sameAs = [https://volttam.com, https://home.volttam.com]`).

### Canonical URLs for shared pages
`/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/cookies` remain reachable from all three hostnames (proxy only rewrites `/`). To avoid 3x duplicate-content indexing of identical brand/legal pages:
- These pages' canonical tag always points to the `volttam.com` (apex) version, regardless of which domain served the request.
- `/`, `/properties`, `/properties/[slug]`, and `/paint` are self-canonical (they're the actual product content for whichever domain serves them).

### `sitemap.ts` / `robots.ts`
Both become host-aware (read `headers()`), and emit domain-scoped output:
- `volttam.com`: full sitemap, unchanged from today (`/`, `/properties`, `/paint`, `/about`, `/contact`, `/faq`, + dynamic property slugs).
- `home.volttam.com`: `/` (aliasing `/properties`) + dynamic property slug URLs only.
- `paint.volttam.com`: `/` (aliasing `/paint`) only.
- Shared brand/legal pages are deliberately omitted from the subdomain sitemaps (they canonicalize to apex, so they shouldn't be sitemap-promoted elsewhere).
- `robots.ts` sitemap reference points to `https://${host}/sitemap.xml` for whichever domain is requesting.

### Env vars
- `HOMES_URL` → `https://home.volttam.com` (was a placeholder `*.vercel.app` value)
- `PAINT_URL` → `https://paint.volttam.com` (was a placeholder `*.vercel.app` value)
- No code changes needed in `SisterSiteCallout.tsx` or `Footer.tsx` — they already consume these two env vars correctly; only the values change.

---

## 4. What does NOT change

No page copy, sections, or visual content are touched. `app/page.tsx`, `app/properties/page.tsx`, `app/paint/page.tsx`, and all components keep their current content exactly as-is. All work is routing/config/metadata plumbing: `proxy.ts`, `layout.tsx`, `sitemap.ts`, `robots.ts`, and env var values.

---

## 5. DNS records (owner-actioned, not part of this codebase change)

Once the three domains are added in the Vercel dashboard for the project, Vercel will surface exact records to add at the registrar. Typically:

| Host | Type | Value |
|---|---|---|
| `@` (apex) | `A` | Vercel's apex IP (shown in dashboard, commonly `76.76.21.21`) |
| `www` | `CNAME` | `cname.vercel-dns.com` |
| `home` | `CNAME` | `cname.vercel-dns.com` |
| `paint` | `CNAME` | `cname.vercel-dns.com` |

This is an external, irreversible-ish action (DNS propagation) that the owner performs at their registrar — not something done from this repo.

---

## 6. Rollout order

1. Update `proxy.ts` — hostname → `siteMode` → rewrite target (3-way).
2. Convert `app/layout.tsx` metadata to `generateMetadata()`; host-aware `metadataBase`, OG url, org schema `sameAs`.
3. Add apex-canonical override for shared brand/legal pages.
4. Split `sitemap.ts` / `robots.ts` output by host.
5. Update `.env.example` to reflect the new real domain values (documentation only — actual `.env.local` / Vercel env values updated by the owner).
6. Owner adds all three domains to the Vercel project + DNS records at the registrar.
7. Owner updates `HOMES_URL` / `PAINT_URL` in Vercel project env vars to the real subdomains.
8. Verify: visit all three domains, check `/sitemap.xml`, `/robots.txt`, and view-source canonical tags + JSON-LD on each.

---

## Out of scope

- Any rewrite of page content, copy, or component structure.
- A second/third Vercel project (single project handles all three domains).
- Redirects from previously-indexed URLs (none exist — this is the first real domain attachment).
- Cross-subdomain admin session sharing (`/admin` stays apex-only).

# Sitemap & Indexability — volttam.com

## Current sitemaps

| Host | Sitemap | Declared in robots | URLs | Issues |
|------|---------|--------------------|-----:|--------|
| www.volttam.com | `https://www.volttam.com/sitemap.xml` | `https://volttam.com/sitemap.xml` (apex) | 8 | all URLs use apex (redirecting) host |
| home.volttam.com | `https://home.volttam.com/sitemap.xml` | `https://www.volttam.com//sitemap.xml` (**double slash**) | 3 | wrong host + double slash |
| paint.volttam.com | `https://paint.volttam.com/sitemap.xml` | `https://www.volttam.com/paint/sitemap.xml` (wrong host) | 1 | points at www path |

`sitemap_discovery` result: declared sitemap = `https://volttam.com/sitemap.xml`, resolved/valid
`urlset` at `https://www.volttam.com/sitemap.xml` (200). No sitemap index. Common 404 paths
(`sitemap_index.xml`, `wp-sitemap.xml`) correctly absent.

## Findings

### S-01 (High) — All www sitemap URLs use the redirecting apex host
8 URLs listed as `https://volttam.com/...`; each 308-redirects to www. Host-inconsistent with the
served canonical (once T-01 is fixed).

### S-02 (High) — Subdomain sitemaps are broken
`home.` and `paint.` sitemaps contain wrong hosts and a double-slash URL (T-03/T-06 root cause).

### S-03 (Medium) — `lastmod` is always "now"
Static routes use `lastModified: now` on every request (T-08). Property `lastmod` (2026-07-09) is real.

### S-04 (Medium) — No logical sitemap index for the multi-host setup
If home/paint remain separate indexable hosts, use a sitemap index per host with correct `Sitemap:`
lines in each host's `robots.txt`.

### S-05 (Low) — Indexability coverage
Indexable and in-sitemap: `/`, `/properties`, `/paint`, `/about`, `/contact`, `/faq`, 2 property pages.
Excluded (fine): `/cart` (`noindex`), `/admin/*` (disallowed), `/api/*` (disallowed).
Legal pages (`/privacy`, `/terms`, `/cookies`) are indexable but not in the sitemap — acceptable.

## Recommended sitemap structure (after host decision)
```
robots.txt (each host) -> Sitemap: {own-canonical}/sitemap.xml
/sitemap.xml -> urlset {
  {canonical}/, /properties, /properties/{slug...}, /paint, /about, /contact, /faq
}
```
Use real `lastmod` values (content `updatedAt`), never `now`.

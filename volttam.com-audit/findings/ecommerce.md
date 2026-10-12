# E-commerce — volttam.com (paint)

The paint arm is a **quote/lead** model (a cart builds a quote request), not a transactional checkout.

## Findings

### E-01 (High) — No `Product` / `Offer` schema
Paint products (screeding, emulsion, matt, satin) with prices are plain text. No `Product`, no `Offer`,
no `priceCurrency: NGN`, no `availability`, no `brand`, no `image`. This forfeits product rich results
and shopping surfaces.
Source: `app/paint/page.tsx`, `app/components/PaintSection.tsx`.

### E-02 (Medium) — No product detail URLs
All products live on the single `/paint` page (anchored), so there are no indexable product pages to
rank for specific queries ("satin paint Lagos price"). Consider product pages or, at minimum, `Product`
items with stable anchors + schema.

### E-03 (Low) — Cart is `noindex` (correct)
`/cart` is `noindex, follow` — correct for a quote flow. Note: it currently 404s live (stale deploy, T-09).

### E-04 (Medium) — No price/availability data at all
Prices are display strings; there is no structured price, currency or stock state, so AI/shopping
agents cannot compare or surface products.

## What works
- Clear product framing and copy on `/paint`.
- Cart → quote-request flow reduces transactional complexity.
- No thin duplicate product URLs (single hub).

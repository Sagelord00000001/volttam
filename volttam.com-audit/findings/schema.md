# Schema / Structured Data — volttam.com

## Critical

### SC-01 — Only `Organization` is implemented site-wide
Every page (home, properties hub, property detail, paint, about, contact, faq, legal) emits exactly one
JSON-LD block: `Organization` (from `app/layout.tsx`). There is **no** page-type-specific structured data.
Grep confirms `ld+json`/`@type` appears only in `app/layout.tsx`.

The `Organization` block itself is reasonable:
`name`, `url`, `logo`, `contactPoint` (telephone, areaServed NG), `address` (PostalAddress),
`sameAs` (social profiles).

## High

### SC-02 — Property pages have no `RealEstateListing` / `Residence`
`/properties/[slug]` shows name, price, location, beds/baths/area, description, images — none marked up.
Recommended: `RealEstateListing` (or `Residence`/`SingleFamilyResidence`) with `offers`/`price`
(`priceCurrency: NGN`), `address`, `numberOfRooms`, `floorSize`, `image[]`, `geo`.
Source to change: `app/properties/[slug]/page.tsx`.

### SC-03 — `/paint` products have no `Product` / `Offer`
Paint products (screeding, emulsion, matt, satin) with prices are rendered as text only.
Add `Product` + `Offer` (`priceCurrency: NGN`, `availability`, `brand`, `image`).
Source: `app/paint/page.tsx` / `app/components/PaintSection.tsx`.

### SC-04 — `/faq` has no `FAQPage`
The FAQ page has Q&A content but no `FAQPage`/`Question`/`Answer` markup — forfeiting FAQ rich results.
Source: `app/faq/page.tsx`, `app/faq/FaqClient.tsx`.

## Medium

### SC-05 — No `LocalBusiness` / `RealEstateAgent`
It is a Lagos-based developer/agent. Add `RealEstateAgent` (a `LocalBusiness` subtype) with `geo`,
`openingHoursSpecification`, `areaServed` (Lekki, Ikoyi, Victoria Island, Ajah), `telephone`, `priceRange`.

### SC-06 — No `BreadcrumbList` (see OP-08)

### SC-07 — No `Review` / `AggregateRating`
Homepage shows a testimonials section but emits no review markup. If testimonials are genuine and
consented, add `Review`/`AggregateRating` (careful: Google restricts self-serving review snippets).

### SC-08 — No `WebSite` entity / `@id` graph linking
Emit a single `@graph` with stable `@id`s (`#organization`, `#website`) and `publisher`/`isPartOf` links
so entities resolve cleanly for AI/knowledge-graph consumers.

## What works
- `Organization` present on all pages with telephone + postal address (good NAP foundation).
- `sameAs` links to social profiles.
- JSON-LD is emitted with the CSP nonce and `<`/`>`/`&` escaped (no injection risk).

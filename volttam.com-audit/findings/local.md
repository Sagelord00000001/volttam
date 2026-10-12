# Local SEO — volttam.com

Business type: **Local Service / hybrid** — real-estate developer + paint manufacturer, Ajah / Lekki,
Lagos, Nigeria. Serves Lekki, Ikoyi, Victoria Island, Ajah.

## NAP consistency

| Field | Value found | Where |
|-------|-------------|-------|
| Name | Volttam | layout, footer, schema |
| Phone | +234 812 694 9927 (schema: +234-812-694-9927) | schema `contactPoint`, property CTA card |
| Email | hello@volttam.com | property CTA card |
| Address | Beside Lekki Gardens Phase 4, Lekki-Epe Expressway, Ajah, Lagos, NG | Organization schema |

NAP is consistent between the schema and the page (phone/address). Email is not in the schema.

## Findings

### L-01 (High) — No `LocalBusiness` / `RealEstateAgent` schema
Only generic `Organization`. Add `RealEstateAgent` (LocalBusiness subtype) with `geo`
(latitude/longitude), `openingHoursSpecification`, `areaServed` (Lekki, Ikoyi, Victoria Island, Ajah),
`priceRange`, `telephone`, `image`, `address`, and `sameAs` (GBP).

### L-02 (High) — No geographic coordinates or map
No `geo` in schema and no embedded map / directions on `/contact` (only a lead form). Add an address
block with `geo` + an embedded map.

### L-03 (Medium) — No opening hours
No `openingHoursSpecification` and no visible hours on `/contact`.

### L-04 (Medium) — No `Review` / `AggregateRating`
Testimonials exist on the homepage but carry no schema and no Google-review linkage. Add verified
reviews (careful with Google's self-serving review policy) and surface a Google rating.

### L-05 (Medium) — No local landing pages
No location pages (e.g. "Properties in Lekki", "Homes in Ikoyi", "Paint in Victoria Island") to capture
"near me" / geo-modified queries.

### L-06 (Medium) — GBP signals not verifiable from the crawl
Google Business Profile cannot be validated without API access. Ensure the GBP exists, is claimed,
uses the canonical URL, and repeats the exact NAP.

## What works
- Organization schema already carries telephone + postal address (good NAP base).
- Address includes locality (Ajah, Lagos) and country (NG).
- `sameAs` links to social profiles.
- Local intent is present in copy ("Lekki, Ikoyi and Victoria Island").

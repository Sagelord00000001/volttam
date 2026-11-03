# Paint Projects landing page — launch notes

Route: `/paint-projects`

This page reuses the existing header, footer, logo, brand tokens, paint
catalogue and enquiry infrastructure. It adds no new dependencies.

## What it does

- Presents Volttam paint by project type (residential, commercial, contractors,
  developments), then the live paint range.
- Keeps quotation requests as the primary conversion path. The per-product cart
  is an optional path for visitors who already know the variant and quantity
  they need, or who want to buy a small amount. The cart carries those
  selections into the quote request, and also offers a prefilled WhatsApp order
  message. There is no online payment step; the team confirms pricing and
  fulfilment.
- After a visitor adds a product, a persistent cart bar appears with the item
  count and estimated subtotal. It links to the cart, so the header cart icon is
  not the only way to continue.
- Sends every quotation request through `POST /api/paint-quote`, which:
  1. validates the payload with the same rules the browser uses,
  2. applies the shared Postgres rate limiter (6 requests / 15 minutes / IP),
  3. rejects duplicate enquiries from the same email within 5 minutes,
  4. stores the enquiry in the existing Neon `enquiries` table, and
  5. emails the team through Resend when `RESEND_API_KEY` is set.
- Treats the request as successful if **either** the database insert or the
  email succeeded, so a Resend outage does not discard a genuine lead.
- After a successful quote request, the success panel offers a WhatsApp link
  prefilled with the submitted project type, location, products, quantity and
  short details. Email and phone are omitted because the team already has them.
- Provides WhatsApp as a secondary path everywhere, and as the recovery path
  when the form fails.

## Configuration

| Variable | Purpose | Required |
| --- | --- | --- |
| `DATABASE_URL` | Existing Neon connection used by the whole site. | Already configured |
| `RESEND_API_KEY` | Sends the quotation email. If unset, enquiries are DB-only. | Optional |
| `CONTACT_EMAIL` | Recipient for new quotation emails. Defaults to `hello@volttam.com`. | Optional |
| `EMAIL_FROM` | Verified Resend sender. Defaults to `Volttam <orders@volttam.com>`. | Optional |
| `NEXT_PUBLIC_PAINT_WHATSAPP_NUMBER` | WhatsApp number in international format. Falls back to `2347032405546`. | Optional |
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager container. Defaults to the live container `GTM-WGBTKSWC`; set a different ID to override it (e.g. a staging container). | Optional |

### Important: WhatsApp number conflict

The existing floating WhatsApp button uses **+234 703 240 5546**. The footer,
contact page, schema and quotation email use **+234 812 694 9927**.

The landing page defaults to the floating-button number because that is the line
currently advertised for WhatsApp. **Confirm with the business which line is
monitored for WhatsApp**, then set `NEXT_PUBLIC_PAINT_WHATSAPP_NUMBER` (digits
only, international format) or update the fallback in `lib/paintContact.ts`.

## Analytics

`lib/analytics.ts` pushes events to `window.dataLayer` whenever a GTM container
is resolved (`GTM-WGBTKSWC` by default).

`app/components/GoogleTag.tsx` loads the GTM container on first render, without
waiting for the cookie banner. Page views and interaction events are therefore
captured from the first visit. The cookie banner stores the visitor's
acknowledgement and dispatches `volttam:consent` for any future integration, but
GTM and the `dataLayer` bridge do not depend on it.

The container is loaded with the same logic as Google's head snippet
(`gtm.start` data-layer push, then the async `gtm.js` script), but constructed
in JavaScript so it can reuse Next.js's CSP nonce. Google's `<noscript>` iframe
is intentionally omitted: this is a JavaScript-rendered storefront, so the
quote form and data-layer events cannot work without JavaScript anyway.

Events emitted by the page:

| Event | When | Parameters |
| --- | --- | --- |
| `form_start` | First focus inside the quotation form | `form_name` |
| `generate_lead` | Only after the API confirms success | `lead_type`, `project_type`, `form_name` |
| `whatsapp_click` | Any tracked WhatsApp link | `location` |
| `view_item` | Clicking “View details” | `item_name`, `item_category`, `item_list_name` |
| `add_to_cart` | Adding paint to the cart | `item_name`, `quantity`, `item_list_name` |

No names, emails, phone numbers or free-text details are sent to analytics.
Map these events to GA4/Ads conversions inside the GTM container.

### CSP note

`proxy.ts` adds Google Tag Manager / Google Analytics domains to the
Content-Security-Policy when a GTM container is resolved. With the default
container, these allowances are active in every environment. The site keeps its
strict per-request nonce policy (`script-src 'self' 'nonce-…'`).

On `/paint-projects` and its subpages, `proxy.ts` additionally allows Spotify Ads
Pixel domains (`https://pixel.byspotify.com` in `script-src` and
`https://pixels.spotify.com https://pixel.byspotify.com https://evnt.byspotify.com`
in `connect-src`).

`PaintProjectsLayout` retrieves the per-request nonce and passes it to
`GoogleTag`, which pushes `nonce` to `window.dataLayer` and attaches `data-nonce`
to `#volttam-gtm`. GTM Custom HTML tags can access this nonce via a Data Layer
Variable `{{nonce}}` (e.g. `<script nonce="{{nonce}}">... s.nonce = '{{nonce}}'; ...</script>`).
Prefer GTM's built-in tag templates or explicit nonce attributes over raw un-nonced Custom HTML.

## SEO

- Page-specific title, description, canonical and Open Graph/Twitter metadata.
- `WebPage`, `BreadcrumbList` and `Service` JSON-LD scoped to this page. Paint
  `Product` schema remains only on `/paint` to avoid duplicate product markup.
- Added to `app/sitemap.ts` and `app/llms.txt/route.ts`.
- Product deep links point at `/paint#<productId>`; those anchors now exist with
  sticky-header scroll margin.

## Manual test checklist

1. `npm run lint` and `npm run build`.
2. Open `/paint-projects` at 375 px, 768 px and 1440 px widths.
3. Submit with empty fields — inline errors, error summary, focus moves to the
   first invalid field, no request is sent.
4. Submit a valid enquiry (use a marked test email) — loading state, then the
   success panel. Confirm the row in `enquiries` and delete the test row.
5. Submit the same email again immediately — duplicate message, not a success.
6. Test each WhatsApp link opens `wa.me` with the prefilled message. After a
   successful quote, confirm the success link includes the submitted project
   type, location, products, quantity and short details.
7. Add two different paints to the cart at different quantities. Confirm the
   header count updates, the persistent cart bar appears and stays visible while
   scrolling, and its “Review cart” link opens `/cart`. On `/cart`, confirm the
   quantities and “Request a quote for these items” opens
   `/paint-projects#quote` with products and quantities prefilled. Confirm
   “Send cart on WhatsApp” includes the cart contents.
8. Confirm header CTA scrolls to `#quote` and the mobile menu CTA does too.
9. Open the site with no stored cookie preference: GTM loads immediately once
   (`gtm.js?id=GTM-WGBTKSWC`); `add_to_cart`, `view_item` and `generate_lead`
   appear in `dataLayer` as those actions happen. Dismissing the cookie notice
   must not create a duplicate GTM script.

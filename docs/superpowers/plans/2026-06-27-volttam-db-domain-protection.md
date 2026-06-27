# Volttam — DB-Driven UI, Domain Separation, Cross-linking & Image Protection — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix stale property UI, route two businesses by domain/env-var, add SEO cross-links, and protect images from hotlinking and right-click download.

**Architecture:** One Next.js 16 app serves both businesses. `proxy.ts` detects a `SITE` env var (or hostname containing "paint") and rewrites `/` to `/paint` for the paint deployment. Public pages query SQLite via Drizzle instead of the static `app/lib/data.ts` array. A `ProtectedImage` component wraps every property photo; `proxy.ts` also blocks direct `/assets/` access by Referer check.

**Tech Stack:** Next.js 16 (App Router, Turbopack), Drizzle ORM + better-sqlite3, TypeScript, `jose` (JWT already in use)

## Global Constraints

- All DB queries use `db` exported from `@/db` (Drizzle + SQLite via better-sqlite3)
- Schema tables: `properties`, `paintProducts`, `testimonials`, `adminUsers`, `enquiries`, `subscribers` — all in `db/schema.ts`
- `features` and `gallery` columns on `properties` are JSON-serialised strings — always `JSON.parse` on read, `JSON.stringify` on write
- `features` on `paintProducts` is also a JSON-serialised string
- Only `published = true` properties and paint products are shown publicly
- Only `visible = true` testimonials are shown publicly
- `app/lib/data.ts` is NOT imported by any UI file after this plan — seed script only
- Do not add `async` to query functions — better-sqlite3 is synchronous; async can be added when switching to Neon
- Add `export const dynamic = 'force-dynamic'` to every page that reads from the DB (prevents stale static render)
- All new components are Server Components unless they need `useState`/`useEffect` (then `'use client'`)
- Git config already set: `user.email = emmanuelmrchukwuebuka@gmail.com`, `user.name = Emmanuel`

---

## Task 1: DB Query Module + Env Setup

**Files:**
- Create: `lib/queries.ts`
- Modify: `.env.local`
- Create: `.env.example`

**Interfaces:**
- Produces:
  - `getPublishedProperties(): PropertyRow[]`
  - `getPropertyBySlug(slug: string): PropertyRow | undefined`
  - `getPaintProducts(): PaintProductRow[]`
  - `getPublishedTestimonials(): TestimonialRow[]`
  - Types: `PropertyRow`, `PaintProductRow`, `TestimonialRow`

---

- [ ] **Step 1: Create `lib/queries.ts`**

```typescript
// lib/queries.ts
import { db } from '@/db';
import { properties, paintProducts, testimonials } from '@/db/schema';
import { eq } from 'drizzle-orm';

export type PropertyRow = {
  id: number;
  slug: string;
  name: string;
  status: string;
  statusLabel: string;
  statusColor: string;
  location: string;
  price: string;
  priceShort: string;
  beds: number | null;
  baths: number | null;
  area: string | null;
  img: string;
  imgPos: string;
  description: string;
  overlay: string | null;
  features: string[];
  gallery: string[];
  published: boolean;
};

export type PaintProductRow = {
  id: number;
  productId: string;
  name: string;
  desc: string;
  longDesc: string;
  price: string;
  gradient: string;
  features: string[];
  published: boolean;
};

export type TestimonialRow = {
  id: number;
  name: string;
  role: string;
  quote: string;
  property: string | null;
  avatar: string | null;
  visible: boolean;
};

export function getPublishedProperties(): PropertyRow[] {
  const rows = db.select().from(properties).where(eq(properties.published, true)).all();
  return rows.map((r) => ({
    ...r,
    features: JSON.parse(r.features) as string[],
    gallery: JSON.parse(r.gallery) as string[],
  }));
}

export function getPropertyBySlug(slug: string): PropertyRow | undefined {
  const row = db.select().from(properties).where(eq(properties.slug, slug)).get();
  if (!row) return undefined;
  return {
    ...row,
    features: JSON.parse(row.features) as string[],
    gallery: JSON.parse(row.gallery) as string[],
  };
}

export function getPaintProducts(): PaintProductRow[] {
  const rows = db.select().from(paintProducts).where(eq(paintProducts.published, true)).all();
  return rows.map((r) => ({
    ...r,
    features: JSON.parse(r.features) as string[],
  }));
}

export function getPublishedTestimonials(): TestimonialRow[] {
  return db.select().from(testimonials).where(eq(testimonials.visible, true)).all();
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors about `lib/queries.ts`

- [ ] **Step 3: Add env vars to `.env.local`**

Append these three lines to the existing `.env.local` (after the existing `ADMIN_PASSWORD` block):

```
# Site mode — set to 'paint' on the paint Vercel project, leave unset (defaults to 'homes') otherwise
SITE=homes

# Sister site URLs — used for cross-links and schema. Update once Vercel projects are deployed.
HOMES_URL=http://localhost:3000
PAINT_URL=http://localhost:3000/paint
```

- [ ] **Step 4: Create `.env.example`**

```
# Contact form
CONTACT_EMAIL=hello@volttam.com
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx

# Public site URL (no trailing slash)
NEXT_PUBLIC_SITE_URL=https://volttam.com

# Admin authentication — required before running npm run db:seed
JWT_SECRET=<min-32-random-chars — run: openssl rand -base64 32>
ADMIN_EMAIL=admin@volttam.com
ADMIN_PASSWORD=<min-12-chars>

# Database — local SQLite needs no config. For Neon: uncomment and set DATABASE_URL
# DATABASE_URL=postgresql://...

# Site mode — 'homes' (default) or 'paint'
SITE=homes

# Sister site canonical URLs (no trailing slash)
HOMES_URL=https://volttam.vercel.app
PAINT_URL=https://volttam-paint.vercel.app
```

- [ ] **Step 5: Commit**

```bash
git add lib/queries.ts .env.example
git commit -m "feat: add DB query module and env example for site separation"
```

---

## Task 2: DB-Driven Properties Section + Properties Pages

**Files:**
- Modify: `app/components/PropertiesSection.tsx`
- Modify: `app/properties/page.tsx`
- Modify: `app/properties/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getPublishedProperties(): PropertyRow[]`, `getPropertyBySlug(slug): PropertyRow | undefined` from `@/lib/queries`

---

- [ ] **Step 1: Update `app/components/PropertiesSection.tsx`**

Replace the entire file content. The component becomes a Server Component that queries the DB and shows the first published property (the homepage "featured" slot):

```tsx
import Image from "next/image";
import Link from "next/link";
import { getPublishedProperties } from "@/lib/queries";

export default function PropertiesSection() {
  const properties = getPublishedProperties();
  const property = properties[0];
  if (!property) return null;

  return (
    <section
      id="properties"
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px) clamp(30px,5vw,60px)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 18,
          marginBottom: "clamp(30px,4vw,52px)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>FEATURED PROPERTY</span>
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(28px,4vw,46px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            Homes built to last.
          </h2>
        </div>
        <Link href="/properties" style={{ font: "700 14px var(--font-jakarta)", color: "var(--green)", whiteSpace: "nowrap" }}>
          View all developments →
        </Link>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(20px,3vw,44px)", alignItems: "stretch" }}>
        {/* Image */}
        <div
          style={{
            flex: "1 1 380px",
            minWidth: 300,
            borderRadius: 24,
            overflow: "hidden",
            boxShadow: "0 36px 70px -32px rgba(14,58,36,.4),0 0 0 1px var(--line)",
            minHeight: 380,
            position: "relative",
          }}
        >
          <Image
            src={property.img}
            alt={property.name}
            fill
            style={{ objectFit: "cover", objectPosition: property.imgPos }}
          />
        </div>

        {/* Info */}
        <div style={{ flex: "1 1 320px", minWidth: 280, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignSelf: "flex-start",
              alignItems: "center",
              gap: 7,
              padding: "6px 12px",
              borderRadius: 30,
              background: "rgba(31,122,67,.1)",
              font: "700 10px var(--font-grotesk)",
              letterSpacing: ".14em",
              color: "var(--green)",
              marginBottom: 18,
            }}
          >
            ● {property.statusLabel}
          </div>
          <h3 style={{ margin: 0, font: "800 clamp(24px,2.8vw,34px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            {property.name}
          </h3>
          <div style={{ font: "500 15px var(--font-jakarta)", color: "var(--body)", marginTop: 6 }}>
            {property.location}{property.beds ? ` · ${property.beds} Bedroom Detached` : ""}
          </div>
          <div style={{ font: "800 clamp(26px,3vw,34px) var(--font-jakarta)", color: "var(--gold)", marginTop: 18 }}>
            {property.price}
          </div>
          <p style={{ margin: "16px 0 0", maxWidth: 430, font: "500 15px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            {property.description}
          </p>

          {/* Specs */}
          {(property.beds || property.area) && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 24 }}>
              {property.beds && (
                <>
                  <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                    <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.beds}</div>
                    <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BEDS</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                    <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.baths}</div>
                    <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BATHS</div>
                  </div>
                </>
              )}
              {property.area && (
                <div style={{ flex: 1, minWidth: 84, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                  <div style={{ font: "800 17px var(--font-jakarta)", color: "var(--ink)" }}>{property.area}</div>
                  <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>AREA</div>
                </div>
              )}
            </div>
          )}

          {/* CTAs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <Link href="/contact" style={{ flex: 1, minWidth: 160, textAlign: "center", padding: 15, borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              Book a Viewing
            </Link>
            <Link href="/contact" style={{ flex: 1, minWidth: 160, textAlign: "center", padding: 15, borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
              Request Brochure
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update `app/properties/page.tsx`**

Replace the import line and add `dynamic` export. Only these two changes — everything else stays the same:

Remove:
```tsx
import { properties } from "@/app/lib/data";
```

Add at the top (after the other imports):
```tsx
import { getPublishedProperties } from "@/lib/queries";

export const dynamic = 'force-dynamic';
```

Inside `PropertiesPage()`, replace `{properties.map(` with:
```tsx
export default function PropertiesPage() {
  const properties = getPublishedProperties();
  return (
```

The rest of the JSX is identical — `properties.map(...)` still works because `PropertyRow` has the same shape as the old `Property` interface.

Full updated file:

```tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getPublishedProperties } from "@/lib/queries";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Properties — Volttam",
  description: "Browse Volttam's landmark residential developments across Lagos. Ready-to-move and off-plan homes, finished to an uncompromising standard.",
};

export default function PropertiesPage() {
  const properties = getPublishedProperties();
  return (
    <>
      <Header />
      <main>
        {/* Page hero */}
        <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>OUR DEVELOPMENTS</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Homes built to last.
            </h1>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 500 }}>
              From ready-to-move residences to projects rising now — each built to the Volttam standard and finished in Volttam paint.
            </p>
          </div>
        </div>

        {/* Properties grid */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          {properties.length === 0 ? (
            <p style={{ font: "500 16px var(--font-jakarta)", color: "var(--body)", textAlign: "center" }}>
              No properties available at the moment. Check back soon.
            </p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
              {properties.map((p) => (
                <Link
                  key={p.slug}
                  href={`/properties/${p.slug}`}
                  style={{ textDecoration: "none", display: "block", background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 20px 40px -28px rgba(14,58,36,.3)", transition: "transform .2s, box-shadow .2s" }}
                >
                  <div style={{ aspectRatio: "4/3", position: "relative", background: "#f6f7f5", overflow: "hidden" }}>
                    <Image src={p.img} alt={p.name} fill style={{ objectFit: "cover", objectPosition: p.imgPos }} />
                    {p.overlay && (
                      <span style={{ position: "absolute", left: 12, top: 12, font: "700 9px var(--font-grotesk)", letterSpacing: ".14em", color: "var(--green)", padding: "5px 10px", background: "rgba(255,255,255,.88)", borderRadius: 20, border: "1px solid var(--line)" }}>
                        {p.overlay}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: "20px 20px 22px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                      <h2 style={{ margin: 0, font: "700 18px var(--font-jakarta)", color: "var(--ink)" }}>{p.name}</h2>
                      <span style={{
                        font: "700 9px var(--font-grotesk)",
                        letterSpacing: ".12em",
                        padding: "5px 9px",
                        borderRadius: 20,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        color: p.statusColor === "green" ? "var(--green)" : p.statusColor === "gold" ? "var(--gold)" : "var(--body)",
                        background: p.statusColor === "green" ? "rgba(31,122,67,.1)" : p.statusColor === "gold" ? "rgba(196,146,43,.12)" : "var(--surface)",
                      }}>
                        {p.statusLabel}
                      </span>
                    </div>
                    <div style={{ font: "500 13px var(--font-jakarta)", color: "var(--muted)", marginTop: 5 }}>{p.location}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                      <span style={{ font: "800 20px var(--font-jakarta)", color: "var(--gold)" }}>{p.priceShort}</span>
                      {p.beds ? (
                        <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--body)" }}>{p.beds} bd · {p.baths} ba{p.area ? ` · ${p.area}` : ""}</span>
                      ) : (
                        <span style={{ font: "600 12px var(--font-jakarta)", color: "var(--green)" }}>Register interest →</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div style={{ marginTop: "clamp(40px,5vw,64px)", textAlign: "center" }}>
            <p style={{ font: "500 16px var(--font-jakarta)", color: "var(--body)", marginBottom: 20 }}>
              Can&apos;t find what you&apos;re looking for? Get in touch — we&apos;ll help you find the right fit.
            </p>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", padding: "15px 28px", borderRadius: 14, background: "var(--green-deep)", color: "#fff", font: "700 15px var(--font-jakarta)" }}>
              Book a Viewing
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 3: Update `app/properties/[slug]/page.tsx`**

Replace the full file. Key changes: remove `generateStaticParams` (SQLite not available on Vercel at build time), remove static data import, add `dynamic = 'force-dynamic'`, update both `generateMetadata` and the page body to use `getPropertyBySlug`:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getPropertyBySlug } from "@/lib/queries";
import PropertyGallery from "@/app/components/PropertyGallery";
import PropertyShareButtons from "@/app/components/PropertyShareButtons";
import MortgageCalculator from "@/app/components/MortgageCalculator";

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) return { title: "Not Found — Volttam" };
  return {
    title: `${property.name} — Volttam`,
    description: property.description,
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) notFound();

  const statusColors = {
    green: { color: "var(--green)", background: "rgba(31,122,67,.1)" },
    gold: { color: "var(--gold)", background: "rgba(196,146,43,.12)" },
    muted: { color: "var(--body)", background: "var(--surface)" },
  };
  const sc = statusColors[property.statusColor as keyof typeof statusColors] ?? statusColors.muted;

  return (
    <>
      <Header />
      <main>
        {/* Breadcrumb */}
        <div style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "14px clamp(20px,4vw,40px)", display: "flex", alignItems: "center", gap: 8, font: "500 13px var(--font-jakarta)", color: "var(--muted)" }}>
            <Link href="/" style={{ color: "var(--muted)" }}>Home</Link>
            <span>›</span>
            <Link href="/properties" style={{ color: "var(--muted)" }}>Properties</Link>
            <span>›</span>
            <span style={{ color: "var(--ink)" }}>{property.name}</span>
          </div>
        </div>

        {/* Gallery */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(24px,3vw,36px) clamp(20px,4vw,40px) 0" }}>
          <PropertyGallery images={property.gallery} altPrefix={property.name} />
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(36px,5vw,60px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(36px,5vw,64px)", alignItems: "flex-start" }}>
            {/* Left — main info */}
            <div style={{ flex: "1 1 380px", minWidth: 300 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
                <span style={{ font: "700 9px var(--font-grotesk)", letterSpacing: ".14em", padding: "6px 12px", borderRadius: 20, ...sc }}>
                  ● {property.statusLabel}
                </span>
                <span style={{ font: "500 14px var(--font-jakarta)", color: "var(--muted)" }}>{property.location}</span>
              </div>

              <h1 style={{ margin: 0, font: "800 clamp(28px,4vw,46px)/1.05 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
                {property.name}
              </h1>

              <div style={{ font: "800 clamp(26px,3vw,36px) var(--font-jakarta)", color: "var(--gold)", marginTop: 16 }}>
                {property.price}
              </div>

              <p style={{ margin: "20px 0 0", font: "500 16px/1.65 var(--font-jakarta)", color: "var(--body)", maxWidth: 520 }}>
                {property.description}
              </p>

              {(property.beds || property.area) && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
                  {property.beds && (
                    <>
                      <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                        <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.beds}</div>
                        <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BEDS</div>
                      </div>
                      <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                        <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.baths}</div>
                        <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>BATHS</div>
                      </div>
                    </>
                  )}
                  {property.area && (
                    <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "14px 8px", background: "var(--surface)", borderRadius: 14, border: "1px solid var(--line)" }}>
                      <div style={{ font: "800 18px var(--font-jakarta)", color: "var(--ink)" }}>{property.area}</div>
                      <div style={{ font: "600 10px var(--font-grotesk)", letterSpacing: ".1em", color: "var(--muted)", marginTop: 3 }}>AREA</div>
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: 28 }}>
                <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "var(--ink)", marginBottom: 14 }}>FEATURES</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {property.features.map((f) => (
                    <span key={f} style={{ padding: "8px 14px", borderRadius: 30, background: "var(--surface)", border: "1px solid var(--line)", font: "600 13px var(--font-jakarta)", color: "var(--body)" }}>
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — CTA card */}
            <div style={{ flex: "0 1 320px", minWidth: 280, position: "sticky", top: 80 }}>
              <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: 26, boxShadow: "0 24px 50px -30px rgba(14,58,36,.3)" }}>
                <div style={{ font: "700 12px var(--font-grotesk)", letterSpacing: ".16em", color: "var(--green)", marginBottom: 6 }}>INTERESTED?</div>
                <div style={{ font: "700 20px var(--font-jakarta)", color: "var(--ink)", marginBottom: 6 }}>Schedule a viewing</div>
                <div style={{ font: "500 14px/1.55 var(--font-jakarta)", color: "var(--body)", marginBottom: 22 }}>
                  Talk to our team about {property.name}. We&apos;ll arrange a private viewing at your convenience.
                </div>
                <Link href="/contact" style={{ display: "block", textAlign: "center", padding: "15px 20px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", marginBottom: 10 }}>
                  Book a Viewing
                </Link>
                <Link href="/contact" style={{ display: "block", textAlign: "center", padding: "15px 20px", borderRadius: 14, background: "#fff", border: "1px solid var(--line)", color: "var(--ink)", font: "700 15px var(--font-jakarta)" }}>
                  Request Brochure
                </Link>
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--line)", font: "500 13px var(--font-jakarta)", color: "var(--muted)" }}>
                  <div>📞 +234 812 345 6789</div>
                  <div style={{ marginTop: 6 }}>✉ hello@volttam.com</div>
                </div>
                <PropertyShareButtons name={property.name} slug={property.slug} price={property.price} />
                <MortgageCalculator propertyPrice={property.price} />
              </div>
              <Link href="/properties" style={{ display: "block", textAlign: "center", marginTop: 14, font: "600 14px var(--font-jakarta)", color: "var(--green)" }}>
                ← Back to all properties
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 4: Run dev server and verify**

```bash
npm run dev
```

Navigate to `http://localhost:3000/properties` — should show only DB properties (none if you deleted them all). Navigate to a slug that was deleted — should show 404. Homepage should show the first published property from DB (or nothing if none).

- [ ] **Step 5: Commit**

```bash
git add app/components/PropertiesSection.tsx app/properties/page.tsx "app/properties/[slug]/page.tsx"
git commit -m "fix: properties pages now read from DB — deleted items no longer appear on UI"
```

---

## Task 3: DB-Driven Paint Page + Testimonials

**Files:**
- Modify: `app/components/PaintSection.tsx`
- Modify: `app/paint/page.tsx`
- Modify: `app/components/TestimonialsSection.tsx`

**Interfaces:**
- Consumes: `getPaintProducts(): PaintProductRow[]`, `getPublishedTestimonials(): TestimonialRow[]` from `@/lib/queries`

---

- [ ] **Step 1: Update `app/components/PaintSection.tsx`**

Replace the hardcoded `paints` array with a DB query. The visual layout stays identical:

```tsx
import Link from "next/link";
import { getPaintProducts } from "@/lib/queries";

export default function PaintSection() {
  const products = getPaintProducts();

  return (
    <section
      id="paint"
      style={{
        maxWidth: 1240,
        margin: "0 auto",
        padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(28px,4vw,64px)", alignItems: "center" }}>
        {/* Left copy */}
        <div style={{ flex: "1 1 300px", minWidth: 280, maxWidth: 440 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>VOLTTAM PAINT</span>
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(28px,3.8vw,44px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            The paint that protects the build.
          </h2>
          <p style={{ margin: "18px 0 0", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)" }}>
            Professional-grade screeding, emulsion, matt and satin finishes—the same coatings that finish every Volttam residence, available for your own projects.
          </p>
          <Link
            href="/paint"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 26, font: "700 15px var(--font-jakarta)", color: "var(--green)" }}
          >
            Shop all finishes →
          </Link>
        </div>

        {/* Paint cards grid */}
        <div style={{ flex: "1 1 360px", minWidth: 300, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14 }}>
          {products.map((paint) => (
            <div
              key={paint.productId}
              style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 18, overflow: "hidden", boxShadow: "0 16px 34px -26px rgba(14,58,36,.35)" }}
            >
              <div style={{ height: 84, background: paint.gradient, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,.4),transparent 46%)" }} />
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ font: "700 14px var(--font-jakarta)", color: "var(--ink)" }}>{paint.name}</div>
                <div style={{ font: "500 11px var(--font-grotesk)", color: "var(--muted)", marginTop: 3 }}>{paint.desc}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <span style={{ font: "800 15px var(--font-jakarta)", color: "var(--gold)" }}>{paint.price}</span>
                  <span style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(31,122,67,.1)", display: "grid", placeItems: "center", color: "var(--green)", fontSize: 15, cursor: "pointer" }}>+</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update `app/paint/page.tsx`**

Remove `import { paintProducts } from "@/app/lib/data"` and replace with a DB call. Add `dynamic`:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getPaintProducts } from "@/lib/queries";
import PaintCalculator from "@/app/components/PaintCalculator";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Paint Products — Volttam",
  description: "Professional-grade paint finishes — screeding, emulsion, matt and satin. The same coatings that finish every Volttam residence, available for your own projects.",
};

export default function PaintPage() {
  const paintProducts = getPaintProducts();

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <div style={{ background: "var(--green-deep)", color: "#fff" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px) clamp(40px,5vw,60px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
              <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--gold-lt)" }}>VOLTTAM PAINT</span>
            </div>
            <h1 style={{ margin: 0, font: "800 clamp(32px,5vw,58px)/1.04 var(--font-jakarta)", letterSpacing: "-.02em", color: "#fff", maxWidth: 700 }}>
              The paint that protects the build.
            </h1>
            <p style={{ margin: "16px 0 0", font: "500 clamp(15px,1.5vw,17px)/1.6 var(--font-jakarta)", color: "rgba(255,255,255,.78)", maxWidth: 500 }}>
              Professional-grade finishes engineered for Nigerian conditions. The same coatings on every Volttam residence, now available for your projects.
            </p>
          </div>
        </div>

        {/* Products */}
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,40px)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "clamp(20px,2.5vw,32px)" }}>
            {paintProducts.map((p) => (
              <div key={p.productId} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, overflow: "hidden", boxShadow: "0 16px 36px -26px rgba(14,58,36,.3)" }}>
                <div style={{ height: 120, background: p.gradient, position: "relative" }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,.35),transparent 46%)" }} />
                  <div style={{ position: "absolute", bottom: 14, left: 16, font: "800 22px var(--font-jakarta)", color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.18)" }}>{p.name}</div>
                </div>
                <div style={{ padding: "20px 20px 24px" }}>
                  <div style={{ font: "500 13px var(--font-grotesk)", color: "var(--muted)", letterSpacing: ".04em", marginBottom: 12 }}>{p.desc.toUpperCase()}</div>
                  <p style={{ margin: 0, font: "500 14px/1.6 var(--font-jakarta)", color: "var(--body)" }}>{p.longDesc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
                    {p.features.map((f) => (
                      <span key={f} style={{ padding: "5px 11px", borderRadius: 20, background: "var(--surface)", border: "1px solid var(--line)", font: "600 11px var(--font-jakarta)", color: "var(--body)" }}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                    <span style={{ font: "800 20px var(--font-jakarta)", color: "var(--gold)" }}>{p.price}</span>
                    <Link href="/contact" style={{ padding: "10px 18px", borderRadius: 12, background: "var(--green-deep)", color: "#fff", font: "700 13px var(--font-jakarta)" }}>
                      Order Sample
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <PaintCalculator />

        {/* Bottom CTA */}
        <div style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(48px,6vw,72px) clamp(20px,4vw,40px)", textAlign: "center" }}>
            <h2 style={{ margin: 0, font: "800 clamp(24px,3.4vw,38px)/1.1 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
              Need a custom quote?
            </h2>
            <p style={{ margin: "14px auto 28px", font: "500 16px/1.6 var(--font-jakarta)", color: "var(--body)", maxWidth: 440 }}>
              Our team handles bulk orders for developers, contractors and interior designers across Nigeria.
            </p>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", padding: "15px 28px", borderRadius: 14, background: "linear-gradient(180deg,var(--gold-lt),var(--gold))", color: "#231703", font: "700 15px var(--font-jakarta)", boxShadow: "0 12px 26px -10px rgba(196,146,43,.5)" }}>
              Get a Quote
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 3: Update `app/components/TestimonialsSection.tsx`**

Replace the static import with a DB query:

```tsx
import { getPublishedTestimonials } from "@/lib/queries";

export default function TestimonialsSection() {
  const testimonials = getPublishedTestimonials();

  return (
    <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px,9vw,116px) clamp(20px,4vw,40px)" }}>
        <div style={{ textAlign: "center", maxWidth: 560, margin: "0 auto clamp(36px,5vw,56px)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
            <span style={{ font: "600 11px var(--font-grotesk)", letterSpacing: ".26em", color: "var(--green)" }}>TESTIMONIALS</span>
            <span style={{ width: 22, height: 1.5, background: "var(--gold)" }} />
          </div>
          <h2 style={{ margin: 0, font: "800 clamp(26px,3.8vw,44px)/1.06 var(--font-jakarta)", letterSpacing: "-.02em", color: "var(--ink)" }}>
            What our clients say.
          </h2>
        </div>

        {testimonials.length === 0 ? null : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "clamp(16px,2vw,24px)" }}>
            {testimonials.map(({ id, name, role, quote, property }) => (
              <div key={id} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 22, padding: "28px 26px 26px", display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ font: "800 52px var(--font-jakarta)", color: "var(--gold)", lineHeight: 0.7, opacity: 0.55 }}>&ldquo;</div>
                <p style={{ margin: 0, font: "500 15px/1.65 var(--font-jakarta)", color: "var(--body)", flex: 1 }}>{quote}</p>
                <div style={{ height: 1, background: "var(--line)" }} />
                <div>
                  <div style={{ font: "700 15px var(--font-jakarta)", color: "var(--ink)" }}>{name}</div>
                  <div style={{ font: "500 13px var(--font-jakarta)", color: "var(--muted)", marginTop: 2 }}>{role}</div>
                  {property && (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 8, padding: "4px 10px", borderRadius: 20, background: "rgba(31,122,67,.08)", font: "600 11px var(--font-grotesk)", letterSpacing: ".08em", color: "var(--green)" }}>
                      ● {property}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Verify no more data.ts imports in UI files**

```bash
grep -r "from.*app/lib/data" /mnt/c/Users/emman/Downloads/volttam1/volttam-app/app --include="*.tsx" --include="*.ts"
```

Expected: no output (no UI files should import from data.ts anymore)

- [ ] **Step 5: Run dev and check paint page + testimonials load from DB**

```bash
npm run dev
```

Visit `http://localhost:3000/paint` and `http://localhost:3000` — both should reflect whatever is in the DB, not the static file.

- [ ] **Step 6: Commit**

```bash
git add app/components/PaintSection.tsx app/paint/page.tsx app/components/TestimonialsSection.tsx
git commit -m "fix: paint page and testimonials now read from DB"
```

---

## Task 4: ProtectedImage Component + Proxy Asset Blocking

**Files:**
- Create: `app/components/ProtectedImage.tsx`
- Modify: `proxy.ts`
- Modify: `app/components/PropertiesSection.tsx`
- Modify: `app/components/PropertyGallery.tsx` (covers `[slug]` page images — all its images use this component)
- Modify: `app/properties/page.tsx`

**Interfaces:**
- Produces: `<ProtectedImage>` — drop-in replacement for Next.js `<Image>`. Accepts all `ImageProps`. Adds a transparent overlay that blocks right-click. Parent must have `position: relative` when using `fill` prop (same requirement as `<Image>`).

---

- [ ] **Step 1: Create `app/components/ProtectedImage.tsx`**

```tsx
'use client';

import Image, { type ImageProps } from 'next/image';

export default function ProtectedImage({ style, ...props }: ImageProps) {
  return (
    <>
      <Image
        {...props}
        draggable={false}
        style={{ WebkitUserDrag: 'none', userSelect: 'none', ...style } as React.CSSProperties}
      />
      {/* Transparent overlay — intercepts right-click and drag on the image */}
      <div
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        style={{ position: 'absolute', inset: 0, zIndex: 1, userSelect: 'none' }}
      />
    </>
  );
}
```

- [ ] **Step 2: Update `proxy.ts` — add asset blocking + update matcher**

Replace the full file:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET env var must be set (min 32 chars). Add it to .env.local.');
  }
  return new TextEncoder().encode(s);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block direct URL access and hotlinking of asset files
  if (pathname.startsWith('/assets/')) {
    const referer = request.headers.get('referer') ?? '';
    const origin = request.nextUrl.origin;
    if (!referer.startsWith(origin)) {
      return new NextResponse('Forbidden', { status: 403 });
    }
  }

  // Guard /admin routes — skip the login page itself
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    try {
      await jwtVerify(token, getSecret());
    } catch {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.cookies.delete('admin_token');
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/assets/:path*'],
};
```

- [ ] **Step 3: Replace `<Image>` with `<ProtectedImage>` in `app/components/PropertiesSection.tsx`**

Add the import at the top of the file:
```tsx
import ProtectedImage from "@/app/components/ProtectedImage";
```

Remove:
```tsx
import Image from "next/image";
```

Replace the `<Image>` inside the image div with `<ProtectedImage>`:
```tsx
<ProtectedImage
  src={property.img}
  alt={property.name}
  fill
  style={{ objectFit: "cover", objectPosition: property.imgPos }}
/>
```

- [ ] **Step 4: Replace `<Image>` with `<ProtectedImage>` in `app/components/PropertyGallery.tsx`**

`PropertyGallery.tsx` is already a client component (`'use client'`). Add the import and replace both `<Image>` usages:

Add:
```tsx
import ProtectedImage from "@/app/components/ProtectedImage";
```

Remove:
```tsx
import Image from "next/image";
```

Replace the main image:
```tsx
<ProtectedImage
  src={images[active]}
  alt={`${altPrefix} — image ${active + 1}`}
  fill
  style={{ objectFit: "cover", objectPosition: "center" }}
  priority={active === 0}
/>
```

Replace each thumbnail image (inside the thumbnail `<button>`):
```tsx
<ProtectedImage src={src} alt={`${altPrefix} thumbnail ${i + 1}`} fill style={{ objectFit: "cover" }} />
```

- [ ] **Step 5: Replace `<Image>` with `<ProtectedImage>` in `app/properties/page.tsx`**

Add import:
```tsx
import ProtectedImage from "@/app/components/ProtectedImage";
```

Remove:
```tsx
import Image from "next/image";
```

Inside the listing grid, replace the property card image:
```tsx
<div style={{ aspectRatio: "4/3", position: "relative", background: "#f6f7f5", overflow: "hidden" }}>
  <ProtectedImage src={p.img} alt={p.name} fill style={{ objectFit: "cover", objectPosition: p.imgPos }} />
```

- [ ] **Step 6: Run dev and verify images load**

```bash
npm run dev
```

- Visit `http://localhost:3000` — property images should display normally
- Right-click a property image → context menu should not appear
- In browser, navigate directly to `http://localhost:3000/assets/building-hero.jpg` → should see `Forbidden`

- [ ] **Step 7: Commit**

```bash
git add app/components/ProtectedImage.tsx proxy.ts app/components/PropertiesSection.tsx app/components/PropertyGallery.tsx app/properties/page.tsx
git commit -m "feat: protect images — block direct asset access and right-click download"
```

---

## Task 5: Domain Separation via proxy.ts

**Files:**
- Modify: `proxy.ts`
- Modify: `.env.local`

**Interfaces:**
- Consumes: `process.env.SITE` (`'homes'` | `'paint'`, default `'homes'`)
- Behaviour: when paint site detected, `GET /` is internally rewritten to `/paint`

---

- [ ] **Step 1: Update `proxy.ts` — add site-mode detection**

Add the site-mode rewrite block **before** the asset check (so it runs first on `/`). Replace the full file:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET env var must be set (min 32 chars). Add it to .env.local.');
  }
  return new TextEncoder().encode(s);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') ?? '';
  const siteEnv = process.env.SITE ?? 'homes';

  // Paint domain detection — env var takes priority, hostname is the fallback
  const isPaint = siteEnv === 'paint' || (siteEnv !== 'homes' && host.includes('paint'));

  // On the paint site, rewrite root to the paint landing page
  if (isPaint && pathname === '/') {
    return NextResponse.rewrite(new URL('/paint', request.url));
  }

  // Block direct URL access and hotlinking of asset files
  if (pathname.startsWith('/assets/')) {
    const referer = request.headers.get('referer') ?? '';
    const origin = request.nextUrl.origin;
    if (!referer.startsWith(origin)) {
      return new NextResponse('Forbidden', { status: 403 });
    }
  }

  // Guard /admin routes — skip the login page itself
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    try {
      await jwtVerify(token, getSecret());
    } catch {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.cookies.delete('admin_token');
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/assets/:path*'],
};
```

- [ ] **Step 2: Test homes mode (default)**

In `.env.local`, `SITE=homes` (already set). Run:

```bash
npm run dev
```

Visit `http://localhost:3000` → should show the homes landing page. Visit `http://localhost:3000/paint` → should show the paint landing page directly.

- [ ] **Step 3: Test paint mode**

In `.env.local`, temporarily change `SITE=paint`. Restart dev server. Visit `http://localhost:3000` → should now show the paint landing page (rewritten from `/paint`). Change back to `SITE=homes` after testing.

- [ ] **Step 4: Commit**

```bash
git add proxy.ts .env.local
git commit -m "feat: proxy routes / to paint page when SITE=paint or hostname contains 'paint'"
```

---

## Task 6: SisterSiteCallout + Footer Links + Schema

**Files:**
- Create: `app/components/SisterSiteCallout.tsx`
- Modify: `app/page.tsx`
- Modify: `app/paint/page.tsx`
- Modify: `app/components/Footer.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- `SisterSiteCallout` props: `{ variant: 'homes' | 'paint' }`
- Reads `process.env.HOMES_URL` and `process.env.PAINT_URL` — both already set in `.env.local`

---

- [ ] **Step 1: Create `app/components/SisterSiteCallout.tsx`**

```tsx
export default function SisterSiteCallout({ variant }: { variant: 'homes' | 'paint' }) {
  const homesUrl = process.env.HOMES_URL ?? '/';
  const paintUrl = process.env.PAINT_URL ?? '/paint';

  const content =
    variant === 'homes'
      ? {
          eyebrow: 'VOLTTAM PAINT',
          headline: 'Every Volttam home is finished in Volttam paint.',
          body: 'The same professional-grade coatings used on our residences are available for your own projects — screeding to satin.',
          cta: 'Explore Volttam Paint →',
          href: paintUrl,
          bg: 'var(--green-deep)',
          color: '#fff',
          bodyColor: 'rgba(255,255,255,.75)',
          ctaStyle: {
            background: 'linear-gradient(180deg,var(--gold-lt),var(--gold))',
            color: '#231703',
          },
        }
      : {
          eyebrow: 'VOLTTAM HOMES',
          headline: 'See our paint in the homes we build.',
          body: 'Every Volttam residence is finished with our own coatings — from screeding to satin. Explore the homes where Volttam paint lives.',
          cta: 'View Volttam Homes →',
          href: homesUrl,
          bg: 'var(--surface)',
          color: 'var(--ink)',
          bodyColor: 'var(--body)',
          ctaStyle: {
            background: 'var(--green-deep)',
            color: '#fff',
          },
        };

  return (
    <section style={{ background: content.bg, borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: 'clamp(48px,6vw,72px) clamp(20px,4vw,40px)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'clamp(24px,3vw,40px)',
        }}
      >
        <div style={{ flex: '1 1 320px', minWidth: 280 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{ width: 22, height: 1.5, background: 'var(--gold)' }} />
            <span style={{ font: '600 11px var(--font-grotesk)', letterSpacing: '.26em', color: 'var(--gold)' }}>
              {content.eyebrow}
            </span>
          </div>
          <h2
            style={{
              margin: 0,
              font: '800 clamp(24px,3.2vw,36px)/1.1 var(--font-jakarta)',
              letterSpacing: '-.02em',
              color: content.color,
            }}
          >
            {content.headline}
          </h2>
          <p
            style={{
              margin: '14px 0 0',
              font: '500 16px/1.6 var(--font-jakarta)',
              color: content.bodyColor,
              maxWidth: 480,
            }}
          >
            {content.body}
          </p>
        </div>

        <a
          href={content.href}
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '15px 28px',
            borderRadius: 14,
            font: '700 15px var(--font-jakarta)',
            whiteSpace: 'nowrap',
            boxShadow: '0 12px 26px -10px rgba(0,0,0,.2)',
            ...content.ctaStyle,
          }}
        >
          {content.cta}
        </a>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Insert callout in `app/page.tsx`**

Add import at the top:
```tsx
import SisterSiteCallout from "./components/SisterSiteCallout";
```

Insert `<SisterSiteCallout variant="homes" />` between `<WhySection />` and `<TestimonialsSection />`:

```tsx
<WhySection />
<SisterSiteCallout variant="homes" />
<TestimonialsSection />
```

- [ ] **Step 3: Insert callout in `app/paint/page.tsx`**

Add import at the top:
```tsx
import SisterSiteCallout from "@/app/components/SisterSiteCallout";
```

Insert `<SisterSiteCallout variant="paint" />` immediately before `<PaintCalculator />`:

```tsx
<SisterSiteCallout variant="paint" />
<PaintCalculator />
```

- [ ] **Step 4: Update `app/components/Footer.tsx` — add sister site link**

In `Footer.tsx`, add a "Also from Volttam" line to the bottom copyright bar. The footer is a Server Component, so it can read env vars directly.

Add to the top of the file (before the `export default` line):
```tsx
const siteEnv = process.env.SITE ?? 'homes';
const sisterLabel = siteEnv === 'paint' ? 'Volttam Homes' : 'Volttam Paint';
const sisterHref = siteEnv === 'paint'
  ? (process.env.HOMES_URL ?? '/')
  : (process.env.PAINT_URL ?? '/paint');
```

In the copyright `<div>` at the bottom, add the sister link alongside the existing privacy/terms/cookies links:

Find the span containing the legal links:
```tsx
<span style={{ display: "flex", gap: 20 }}>
  <Link href="/privacy" style={{ color: "rgba(255,255,255,.45)" }}>Privacy</Link>
  <Link href="/terms" style={{ color: "rgba(255,255,255,.45)" }}>Terms</Link>
  <Link href="/cookies" style={{ color: "rgba(255,255,255,.45)" }}>Cookies</Link>
</span>
```

Replace with:
```tsx
<span style={{ display: "flex", gap: 20 }}>
  <Link href="/privacy" style={{ color: "rgba(255,255,255,.45)" }}>Privacy</Link>
  <Link href="/terms" style={{ color: "rgba(255,255,255,.45)" }}>Terms</Link>
  <Link href="/cookies" style={{ color: "rgba(255,255,255,.45)" }}>Cookies</Link>
  <a href={sisterHref} rel="noopener noreferrer" style={{ color: "rgba(255,255,255,.45)" }}>
    Also: {sisterLabel}
  </a>
</span>
```

- [ ] **Step 5: Update `app/layout.tsx` — populate schema `sameAs`**

In `layout.tsx`, the `orgSchema` constant has `sameAs: []`. Replace the static constant with a dynamic one inside `RootLayout`. 

Find the static block:
```typescript
const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Volttam",
  url: "https://volttam.com",
  logo: "https://volttam.com/assets/logo-lockup.png",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+234-812-345-6789",
    contactType: "customer service",
    areaServed: "NG",
    availableLanguage: "English",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "123 Admiralty Way, Lekki",
    addressLocality: "Lagos",
    addressCountry: "NG",
  },
  sameAs: [],
};
```

Replace with a function call inside `RootLayout` (move schema building inside the component so env vars are read at render time):

Remove the top-level `orgSchema` const entirely. Inside `RootLayout`, before the `return`, add:

```typescript
const homesUrl = process.env.HOMES_URL ?? 'https://volttam.com';
const paintUrl = process.env.PAINT_URL ?? `${homesUrl}/paint`;
const siteMode = process.env.SITE ?? 'homes';
const thisSiteUrl = siteMode === 'paint' ? paintUrl : homesUrl;
const sisterSiteUrl = siteMode === 'paint' ? homesUrl : paintUrl;

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Volttam",
  url: thisSiteUrl,
  logo: `${homesUrl}/assets/logo-lockup.png`,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+234-812-345-6789",
    contactType: "customer service",
    areaServed: "NG",
    availableLanguage: "English",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "123 Admiralty Way, Lekki",
    addressLocality: "Lagos",
    addressCountry: "NG",
  },
  sameAs: [sisterSiteUrl],
};
```

- [ ] **Step 6: Run dev and verify**

```bash
npm run dev
```

- Visit `http://localhost:3000` → should show the SisterSiteCallout between "Why Volttam" and Testimonials
- Visit `http://localhost:3000/paint` → should show SisterSiteCallout above the calculator
- Footer should show "Also: Volttam Paint" link
- View page source → search for `sameAs` → should contain the sister site URL

- [ ] **Step 7: Commit**

```bash
git add app/components/SisterSiteCallout.tsx app/page.tsx app/paint/page.tsx app/components/Footer.tsx app/layout.tsx
git commit -m "feat: add sister site cross-links, footer link, and sameAs schema for SEO"
```

---

## Vercel Deployment Notes (post-plan reference)

When deploying:

1. Create two Vercel projects from the same GitHub repo
2. **Project 1 (Homes):** Set env vars: `SITE=homes`, `HOMES_URL=https://<project1>.vercel.app`, `PAINT_URL=https://<project2>.vercel.app`, plus all existing vars from `.env.example`
3. **Project 2 (Paint):** Set env vars: `SITE=paint`, `HOMES_URL=https://<project1>.vercel.app`, `PAINT_URL=https://<project2>.vercel.app`, plus all existing vars
4. When you buy domains: add custom domain in Vercel → domain routing is already handled by hostname detection in `proxy.ts`
5. Re-add `generateStaticParams` to `app/properties/[slug]/page.tsx` when switching to Neon (Neon is accessible at build time, SQLite is not)

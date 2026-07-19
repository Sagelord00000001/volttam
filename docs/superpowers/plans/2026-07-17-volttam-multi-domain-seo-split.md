# Volttam Multi-Domain SEO Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make one Vercel deployment correctly serve three hostnames — `volttam.com` (apex/mother, unchanged combined homepage), `home.volttam.com` (root rewrites to `/properties`), `paint.volttam.com` (root rewrites to `/paint`) — with correct per-domain canonical URLs, org schema, and split sitemaps/robots.

**Architecture:** A single new module `lib/site.ts` becomes the one source of truth for "which of the three domains is this request for" and "what is that domain's canonical URL." `proxy.ts`, `app/layout.tsx`, and `app/components/Footer.tsx` all read the real request hostname via `next/headers` `headers()` and resolve through this module — because all three domains share one Vercel project/env-var set, hostname (not env vars) must be the runtime source of truth in production. `SITE` env var remains only as a local-dev convenience when there's no real hostname to branch on.

**Tech Stack:** Next.js 16 App Router, TypeScript, `next/headers`, `next/server`. No test runner exists in this repo (no jest/vitest/playwright configured) — verification is `npm run lint`, `npx tsc --noEmit`, `npm run build`, and manual host-header checks against `next dev`.

## Global Constraints

- No page content, copy, or component visual structure changes — this is routing/metadata/config only (per approved spec).
- `docs/superpowers/specs/2026-07-17-volttam-multi-domain-seo-split-design.md` is the approved source spec; every task below traces to a section in it.
- `home.volttam.com` and `paint.volttam.com` are only ever real values once the owner adds the domains in Vercel + DNS — until then, hostname checks simply fall through to `'main'` mode, which is today's existing behavior, so nothing breaks pre-DNS.
- Keep `@/*` import alias style consistent with the rest of the repo (e.g. `@/lib/auth`).

---

### Task 1: `lib/site.ts` — shared site-mode resolver

**Files:**
- Create: `lib/site.ts`

**Interfaces:**
- Produces: `type SiteMode = 'main' | 'home' | 'paint'`, `APEX_URL: string`, `resolveSiteMode(host: string | null | undefined): SiteMode`, `siteUrl(mode: SiteMode): string` — all later tasks import these.

- [ ] **Step 1: Write the file**

```ts
export type SiteMode = 'main' | 'home' | 'paint';

export const APEX_URL = 'https://volttam.com';

/**
 * Hostname is the source of truth in production (all three domains share one
 * Vercel project/env-var set, so an env var can't tell them apart at runtime).
 * SITE is only consulted as a local-dev convenience when the hostname gives
 * no signal (e.g. localhost).
 */
export function resolveSiteMode(host: string | null | undefined): SiteMode {
  const h = (host ?? '').toLowerCase();
  if (h.startsWith('home.')) return 'home';
  if (h.startsWith('paint.')) return 'paint';

  const siteEnv = process.env.SITE;
  if (siteEnv === 'home' || siteEnv === 'paint') return siteEnv;

  return 'main';
}

export function siteUrl(mode: SiteMode): string {
  if (mode === 'home') return process.env.HOMES_URL ?? 'https://home.volttam.com';
  if (mode === 'paint') return process.env.PAINT_URL ?? 'https://paint.volttam.com';
  return APEX_URL;
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors referencing `lib/site.ts`

- [ ] **Step 3: Commit**

```bash
git add lib/site.ts
git commit -m "feat: add shared site-mode resolver for multi-domain routing"
```

---

### Task 2: `proxy.ts` — three-way hostname routing

**Files:**
- Modify: `proxy.ts` (full file — current content is 58 lines)

**Interfaces:**
- Consumes: `resolveSiteMode(host)` from Task 1 (`lib/site.ts`)

- [ ] **Step 1: Replace the file content**

```ts
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { resolveSiteMode } from '@/lib/site';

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
  const siteMode = resolveSiteMode(host);

  // On the properties and paint domains, serve their dedicated landing page at /
  if (pathname === '/') {
    if (siteMode === 'home') {
      return NextResponse.rewrite(new URL('/properties', request.url));
    }
    if (siteMode === 'paint') {
      return NextResponse.rewrite(new URL('/paint', request.url));
    }
  }

  // Block direct URL access and hotlinking of asset files
  if (pathname.startsWith('/assets/')) {
    const referer = request.headers.get('referer') ?? '';
    const origin = request.nextUrl.origin;
    // Only block cross-origin hotlinks; allow empty referer (used by Next.js image optimisation and direct server-side fetches)
    if (referer && !referer.startsWith(origin)) {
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

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Manual verification with dev server**

```bash
npm run dev &
sleep 3
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" -H "Host: home.volttam.com" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" -H "Host: paint.volttam.com" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code}\n" -H "Host: volttam.com" http://localhost:3000/
kill %1
```
Expected: all return `200` (rewrites are internal, not HTTP redirects, so no `redirect_url` — a 200 on all three confirms no crash; use `curl -s -H "Host: home.volttam.com" http://localhost:3000/ | grep -o '<title>[^<]*'` to eyeball that the `home.` host actually renders the Properties page title, and `paint.` renders the Paint page title, and bare `volttam.com` still renders the combined homepage title).

- [ ] **Step 4: Commit**

```bash
git add proxy.ts
git commit -m "feat: route home./paint. subdomains to their dedicated landing pages"
```

---

### Task 3: `app/layout.tsx` — host-aware metadata and org schema

**Files:**
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `resolveSiteMode`, `siteUrl`, `APEX_URL` from `lib/site.ts`

- [ ] **Step 1: Replace the file content**

```tsx
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/app/components/CookieBanner";
import ScrollToTop from "@/app/components/ScrollToTop";
import { resolveSiteMode, siteUrl, APEX_URL } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: '#0e3a24',
};

export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get('host');
  const thisSiteUrl = siteUrl(resolveSiteMode(host));

  return {
    metadataBase: new URL(thisSiteUrl),
    title: {
      default: "Premium Real Estate & Paint in Lagos | Volttam",
      template: "%s | Volttam",
    },
    description:
      "Volttam builds landmark residential properties and manufactures premium paint in Lagos, Nigeria. Lekki, Ikoyi and Victoria Island homes finished to an uncompromising standard.",
    keywords: [
      "real estate lagos",
      "property for sale lagos",
      "lekki properties",
      "ikoyi real estate",
      "victoria island property",
      "houses for sale nigeria",
      "premium paint lagos",
      "satin paint nigeria",
      "paint products nigeria",
      "volttam",
    ],
    openGraph: {
      type: "website",
      url: thisSiteUrl,
      siteName: "Volttam",
      title: "Premium Real Estate & Paint in Lagos | Volttam",
      description:
        "Landmark residential properties and premium paint under one trusted brand. Built strong, finished right.",
      images: [
        {
          url: "/assets/building-hero.jpg",
          width: 1200,
          height: 630,
          alt: "Volttam — Premium Real Estate & Paint in Lagos",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Premium Real Estate & Paint in Lagos | Volttam",
      description:
        "Landmark residential properties and premium paint under one trusted brand.",
      images: ["/assets/building-hero.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const host = (await headers()).get('host');
  const mode = resolveSiteMode(host);
  const thisSiteUrl = siteUrl(mode);
  const sameAs = [APEX_URL, siteUrl('home'), siteUrl('paint')].filter((url) => url !== thisSiteUrl);

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Volttam",
    url: thisSiteUrl,
    logo: `${APEX_URL}/assets/logo-lockup.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+234-812-694-9927",
      contactType: "customer service",
      areaServed: "NG",
      availableLanguage: "English",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Beside Lekki Gardens Phase 4, Lekki-Epe Expressway",
      addressLocality: "Ajah, Lagos",
      addressCountry: "NG",
    },
    sameAs,
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable}`}>
      <body>
        {children}
        <CookieBanner />
        <ScrollToTop />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgSchema)
              .replace(/</g, "\\u003c")
              .replace(/>/g, "\\u003e")
              .replace(/&/g, "\\u0026"),
          }}
        />
        {/* Add @vercel/analytics when deploying: npm i @vercel/analytics, then import Analytics and add <Analytics /> here */}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: host-aware metadataBase and org schema for multi-domain split"
```

---

### Task 4: `app/components/Footer.tsx` — host-aware sister-site link

**Files:**
- Modify: `app/components/Footer.tsx:1-10` (imports + the two `const` lines at the top of the component; rest of the JSX is untouched)

**Interfaces:**
- Consumes: `resolveSiteMode`, `siteUrl` from `lib/site.ts`

- [ ] **Step 1: Replace lines 1–10**

Old:
```tsx
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  const siteEnv = process.env.SITE ?? 'homes';
  const sisterLabel = siteEnv === 'paint' ? 'Volttam Homes' : 'Volttam Paint';
  const sisterHref =
    siteEnv === 'paint'
      ? (process.env.HOMES_URL ?? '/')
      : (process.env.PAINT_URL ?? '/paint');
```

New:
```tsx
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { resolveSiteMode, siteUrl } from "@/lib/site";

export default async function Footer() {
  const host = (await headers()).get('host');
  const mode = resolveSiteMode(host);
  const sisterLabel = mode === 'paint' ? 'Volttam Homes' : 'Volttam Paint';
  const sisterHref = mode === 'paint' ? siteUrl('home') : siteUrl('paint');
```

Everything from `return (` onward in the file is unchanged — `sisterHref`/`sisterLabel` are already referenced by name in the existing JSX at the bottom of the file.

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors. If any caller renders `<Footer />` inside a non-async context expecting a sync component, TypeScript/React 19 Server Components support async components natively — no caller changes needed since `Footer` is always used as `<Footer />` in Server Components (verify with `grep -rn "<Footer" app/`).

- [ ] **Step 3: Commit**

```bash
git add app/components/Footer.tsx
git commit -m "feat: make Footer sister-site link host-aware"
```

---

### Task 5: Canonical URLs — legal/brand pages point to apex, product pages point to their dedicated domain

**Files:**
- Modify: `app/about/page.tsx:6-9`
- Modify: `app/contact/page.tsx:6-9`
- Modify: `app/faq/page.tsx:4-7`
- Modify: `app/privacy/page.tsx:5-7`
- Modify: `app/terms/page.tsx:5-7`
- Modify: `app/cookies/page.tsx:5-7`
- Modify: `app/properties/page.tsx:10-13`
- Modify: `app/paint/page.tsx:11-14`
- Modify: `app/properties/[slug]/page.tsx:15-23`

**Interfaces:**
- Consumes: `APEX_URL`, `siteUrl` from `lib/site.ts`

This closes a gap: `/properties`, `/properties/[slug]`, and `/paint` are reachable directly on all three hostnames (proxy only rewrites `/`), and the six brand/legal pages are reachable on all three too. Without explicit canonical tags, each domain would self-canonicalize the same content — duplicate-content risk. Every one of these pages gets an explicit `alternates.canonical` pointing at ONE fixed authoritative URL, regardless of which hostname served the request.

- [ ] **Step 1: `app/about/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export const metadata: Metadata = {
  title: "About Volttam",
  description: "Volttam was founded on one conviction: the materials you build with and the surfaces you finish with should be held to the same standard.",
};
```

New:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Volttam",
  description: "Volttam was founded on one conviction: the materials you build with and the surfaces you finish with should be held to the same standard.",
  alternates: { canonical: `${APEX_URL}/about` },
};
```

- [ ] **Step 2: `app/contact/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import ContactForm from "@/app/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Book a property viewing, order paint samples, or ask us anything. Our team is ready to help.",
};
```

New:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import ContactForm from "@/app/components/ContactForm";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Book a property viewing, order paint samples, or ask us anything. Our team is ready to help.",
  alternates: { canonical: `${APEX_URL}/contact` },
};
```

- [ ] **Step 3: `app/faq/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Common questions about Volttam properties and paint products.",
};
```

New:
```tsx
import type { Metadata } from "next";
import FaqClient from "./FaqClient";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Common questions about Volttam properties and paint products.",
  alternates: { canonical: `${APEX_URL}/faq` },
};
```

- [ ] **Step 4: `app/privacy/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
};
```

New:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: `${APEX_URL}/privacy` },
};
```

- [ ] **Step 5: `app/terms/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
};
```

New:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  alternates: { canonical: `${APEX_URL}/terms` },
};
```

- [ ] **Step 6: `app/cookies/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export const metadata: Metadata = {
  title: "Cookie Policy",
};
```

New:
```tsx
import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  alternates: { canonical: `${APEX_URL}/cookies` },
};
```

- [ ] **Step 7: `app/properties/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import ProtectedImage from "@/app/components/ProtectedImage";
import Footer from "@/app/components/Footer";
import { getPublishedProperties } from "@/lib/queries";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Properties for Sale in Lagos",
  description: "Browse Volttam's landmark residential developments across Lagos. Ready-to-move and off-plan homes, finished to an uncompromising standard.",
};
```

New:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import ProtectedImage from "@/app/components/ProtectedImage";
import Footer from "@/app/components/Footer";
import { getPublishedProperties } from "@/lib/queries";
import { siteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Properties for Sale in Lagos",
  description: "Browse Volttam's landmark residential developments across Lagos. Ready-to-move and off-plan homes, finished to an uncompromising standard.",
  alternates: { canonical: siteUrl('home') },
};
```

(Canonical is the bare `home.volttam.com` root, not `/properties` — that's the URL visitors actually see, since `proxy.ts` rewrites `home.volttam.com/` to this page while keeping the address bar at `/`.)

- [ ] **Step 8: `app/paint/page.tsx`**

Old:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getPaintProducts } from "@/lib/queries";
import PaintCalculator from "@/app/components/PaintCalculator";
import SisterSiteCallout from "@/app/components/SisterSiteCallout";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Premium Paint Products in Lagos",
  description: "Professional-grade paint finishes — screeding, emulsion, matt and satin. The same coatings that finish every Volttam residence, available for your own projects.",
};
```

New:
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getPaintProducts } from "@/lib/queries";
import PaintCalculator from "@/app/components/PaintCalculator";
import SisterSiteCallout from "@/app/components/SisterSiteCallout";
import { siteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Premium Paint Products in Lagos",
  description: "Professional-grade paint finishes — screeding, emulsion, matt and satin. The same coatings that finish every Volttam residence, available for your own projects.",
  alternates: { canonical: siteUrl('paint') },
};
```

- [ ] **Step 9: `app/properties/[slug]/page.tsx`**

Old:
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
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property Not Found" };
  return {
    title: property.name,
    description: property.description,
  };
}
```

New:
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
import { siteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property Not Found" };
  return {
    title: property.name,
    description: property.description,
    alternates: { canonical: `${siteUrl('home')}/properties/${slug}` },
  };
}
```

- [ ] **Step 10: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 11: Commit**

```bash
git add app/about/page.tsx app/contact/page.tsx app/faq/page.tsx app/privacy/page.tsx app/terms/page.tsx app/cookies/page.tsx app/properties/page.tsx app/paint/page.tsx "app/properties/[slug]/page.tsx"
git commit -m "feat: fix cross-domain canonical URLs for shared and product pages"
```

---

### Task 6: `app/components/PropertyShareButtons.tsx` — share links match the canonical domain

**Files:**
- Modify: `app/components/PropertyShareButtons.tsx:14`

Since Task 5 makes every property page's canonical `home.volttam.com/properties/<slug>`, the WhatsApp/copy-link share URL (currently defaults to `volttam.com`) should match, so shared links always land on the domain Google considers authoritative for that content.

- [ ] **Step 1: Replace line 14**

Old:
```tsx
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || "https://volttam.com"}/properties/${slug}`;
```

New:
```tsx
  const url = `${process.env.NEXT_PUBLIC_SITE_URL || "https://home.volttam.com"}/properties/${slug}`;
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/components/PropertyShareButtons.tsx
git commit -m "fix: property share links point to home.volttam.com to match canonical URL"
```

---

### Task 7: `app/sitemap.ts` — per-domain sitemap split

**Files:**
- Modify: `app/sitemap.ts` (full file)

**Interfaces:**
- Consumes: `resolveSiteMode`, `siteUrl` from `lib/site.ts`

- [ ] **Step 1: Replace the file content**

```ts
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { eq } from "drizzle-orm";
import { resolveSiteMode, siteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

async function getPropertyRoutes(base: string): Promise<MetadataRoute.Sitemap> {
  try {
    const rows = await db
      .select({ slug: properties.slug, updatedAt: properties.updatedAt })
      .from(properties)
      .where(eq(properties.published, true));

    return rows.map((p) => ({
      url: `${base}/properties/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // DB unavailable at build time — sitemap will only include static routes
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get('host');
  const mode = resolveSiteMode(host);
  const base = siteUrl(mode);
  const now = new Date();

  if (mode === 'paint') {
    return [{ url: base, lastModified: now, changeFrequency: "monthly", priority: 1 }];
  }

  if (mode === 'home') {
    const propertyRoutes = await getPropertyRoutes(base);
    return [
      { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
      ...propertyRoutes,
    ];
  }

  // Apex ("main") — full site, unchanged from before the domain split
  const propertyRoutes = await getPropertyRoutes(base);
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/properties`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/paint`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  return [...staticRoutes, ...propertyRoutes];
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Manual verification with dev server**

```bash
npm run dev &
sleep 3
curl -s -H "Host: paint.volttam.com" http://localhost:3000/sitemap.xml
curl -s -H "Host: home.volttam.com" http://localhost:3000/sitemap.xml
curl -s -H "Host: volttam.com" http://localhost:3000/sitemap.xml
kill %1
```
Expected: paint host's sitemap has exactly one `<url>` entry (paint.volttam.com root); home host's sitemap has the home root + property slugs, no `/about`/`/paint`; volttam.com's sitemap is unchanged (6 static routes + property slugs).

- [ ] **Step 4: Commit**

```bash
git add app/sitemap.ts
git commit -m "feat: split sitemap output per domain"
```

---

### Task 8: `app/robots.ts` — host-aware sitemap reference

**Files:**
- Modify: `app/robots.ts` (full file)

**Interfaces:**
- Consumes: `resolveSiteMode`, `siteUrl` from `lib/site.ts`

- [ ] **Step 1: Replace the file content**

```ts
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolveSiteMode, siteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get('host');
  const base = siteUrl(resolveSiteMode(host));

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/robots.ts
git commit -m "feat: robots.txt sitemap reference matches requesting domain"
```

---

### Task 9: `.env.example` — document the real domains

**Files:**
- Modify: `.env.example`

- [ ] **Step 1: Update the site-mode and sister-site sections**

Old:
```
# Public site URL (no trailing slash)
NEXT_PUBLIC_SITE_URL=https://volttam.com
```
New:
```
# Public site URL used for property share links (no trailing slash)
NEXT_PUBLIC_SITE_URL=https://home.volttam.com
```

Old:
```
# Site mode — 'homes' (default) or 'paint'
SITE=homes

# Sister site canonical URLs (no trailing slash)
HOMES_URL=https://volttam.vercel.app
PAINT_URL=https://volttam-paint.vercel.app
```
New:
```
# Local-dev-only override — 'home' or 'paint'. Leave unset to preview the
# apex/combined homepage. In production this is decided by request hostname
# (see lib/site.ts + proxy.ts), NOT this var — all three domains share one
# Vercel project and one set of env vars.
# SITE=home

# Canonical URLs for the three live domains (no trailing slash)
HOMES_URL=https://home.volttam.com
PAINT_URL=https://paint.volttam.com
```

- [ ] **Step 2: Commit**

```bash
git add .env.example
git commit -m "docs: update env example for real volttam.com subdomains"
```

---

### Task 10: Full verification pass

- [ ] **Step 1: Lint**

Run: `npm run lint`
Expected: no errors

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: build succeeds; note that `/`, `/sitemap.xml`, and `/robots.txt` will now show as dynamic (ƒ) routes in the build output, not static (○) — expected, since they now read `headers()` per request.

- [ ] **Step 4: Multi-host manual smoke test**

```bash
npm run dev &
sleep 3
for h in volttam.com home.volttam.com paint.volttam.com; do
  echo "== $h =="
  curl -s -H "Host: $h" http://localhost:3000/ | grep -o '<title>[^<]*' | head -1
  curl -s -H "Host: $h" http://localhost:3000/ | grep -o 'rel="canonical" href="[^"]*"' | head -1
done
kill %1
```
Expected: `home.volttam.com` shows the Properties title; `paint.volttam.com` shows the Paint title; `volttam.com` shows the default combined-homepage title (unchanged).

- [ ] **Step 5: Final commit if any fixups were needed**

```bash
git status
```
If clean, nothing to do — all prior tasks already committed their own changes.

---

## Out of scope (per approved spec)

- Creating a second/third Vercel project — one project serves all three domains.
- DNS record creation — owner-actioned at their registrar.
- Redirects from previously-indexed URLs — none exist yet.
- Any page content, copy, or component visual changes.

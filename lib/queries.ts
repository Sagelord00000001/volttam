import { db } from '@/db';
import { properties, paintProducts, testimonials } from '@/db/schema';
import { and, eq } from 'drizzle-orm';
import { paintPriceLabel } from '@/lib/pricing';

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
  img: string | null;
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

const RETRY_DELAY_MS = 400;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Run a read against Neon, retrying once after a short delay to ride out the
 * transient network timeouts this serverless driver occasionally hits. A
 * second failure propagates to the caller.
 */
async function retryOnce<T>(fn: () => Promise<T>, label: string): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[queries] ${label} failed, retrying once`, err);
    await sleep(RETRY_DELAY_MS);
    return await fn();
  }
}

/**
 * For public list queries: retry once, then fall back to an empty list so the
 * marketing pages still render instead of the whole route returning a 500.
 */
async function withFallback<T>(fn: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await retryOnce(fn, label);
  } catch (err) {
    console.error(`[queries] ${label} failed after retry — degrading to fallback`, err);
    return fallback;
  }
}

export async function getPublishedProperties(): Promise<PropertyRow[]> {
  return withFallback(async () => {
    const rows = await db.select().from(properties).where(eq(properties.published, true));
    return rows.map((r) => ({
      ...r,
      features: JSON.parse(r.features) as string[],
      gallery: JSON.parse(r.gallery) as string[],
    }));
  }, [], "getPublishedProperties");
}

export async function getPropertyBySlug(slug: string): Promise<PropertyRow | undefined> {
  // No safe empty state for a detail page, so let a persistent failure surface
  // (a temporary 500 is preferable to a false 404 that could de-index the page).
  const rows = await retryOnce(
    () =>
      db
        .select()
        .from(properties)
        .where(and(eq(properties.slug, slug), eq(properties.published, true))),
    "getPropertyBySlug",
  );
  const row = rows[0];
  if (!row) return undefined;
  return {
    ...row,
    features: JSON.parse(row.features) as string[],
    gallery: JSON.parse(row.gallery) as string[],
  };
}

export async function getPaintProducts(): Promise<PaintProductRow[]> {
  return withFallback(async () => {
    const rows = await db.select().from(paintProducts).where(eq(paintProducts.published, true));
    return rows.map((r) => ({
      ...r,
      // Official retail prices come from the shared pricing config so stale
      // catalogue rows cannot display outdated prices anywhere on the site.
      price: paintPriceLabel(r.productId) ?? r.price,
      features: JSON.parse(r.features) as string[],
    }));
  }, [], "getPaintProducts");
}

export async function getPublishedTestimonials(): Promise<TestimonialRow[]> {
  return withFallback(
    () => db.select().from(testimonials).where(eq(testimonials.visible, true)),
    [],
    "getPublishedTestimonials",
  );
}

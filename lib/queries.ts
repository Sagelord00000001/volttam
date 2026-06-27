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

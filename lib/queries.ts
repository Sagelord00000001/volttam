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

export async function getPublishedProperties(): Promise<PropertyRow[]> {
  const rows = await db.select().from(properties).where(eq(properties.published, true));
  return rows.map((r) => ({
    ...r,
    features: JSON.parse(r.features) as string[],
    gallery: JSON.parse(r.gallery) as string[],
  }));
}

export async function getPropertyBySlug(slug: string): Promise<PropertyRow | undefined> {
  const rows = await db.select().from(properties).where(eq(properties.slug, slug));
  const row = rows[0];
  if (!row) return undefined;
  return {
    ...row,
    features: JSON.parse(row.features) as string[],
    gallery: JSON.parse(row.gallery) as string[],
  };
}

export async function getPaintProducts(): Promise<PaintProductRow[]> {
  const rows = await db.select().from(paintProducts).where(eq(paintProducts.published, true));
  return rows.map((r) => ({
    ...r,
    features: JSON.parse(r.features) as string[],
  }));
}

export async function getPublishedTestimonials(): Promise<TestimonialRow[]> {
  return db.select().from(testimonials).where(eq(testimonials.visible, true));
}

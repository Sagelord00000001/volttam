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

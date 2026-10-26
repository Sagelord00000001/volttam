import type { MetadataRoute } from "next";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { eq } from "drizzle-orm";
import { absoluteUrl } from "@/lib/site";

export const dynamic = 'force-dynamic';

async function getPropertyRoutes(): Promise<MetadataRoute.Sitemap> {
  try {
    const rows = await db
      .select({ slug: properties.slug, updatedAt: properties.updatedAt })
      .from(properties)
      .where(eq(properties.published, true));

    return rows.map((p) => ({
      url: absoluteUrl(`/properties/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // DB unavailable at build time — sitemap will only include static routes
    return [];
  }
}

/**
 * One canonical sitemap on the canonical host. The home./paint. subdomains
 * share this sitemap (pointed to from their robots.txt) rather than emitting
 * duplicate, host-specific sitemaps.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const propertyRoutes = await getPropertyRoutes();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/properties"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/paint"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/paint-projects"), changeFrequency: "monthly", priority: 0.85 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/cookies"), changeFrequency: "yearly", priority: 0.3 },
  ];

  return [...staticRoutes, ...propertyRoutes];
}

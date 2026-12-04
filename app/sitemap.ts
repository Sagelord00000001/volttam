import type { MetadataRoute } from "next";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { eq } from "drizzle-orm";
import { absoluteUrl } from "@/lib/site";
import {
  getPublishedJournalPosts,
  type JournalPost,
} from "@/lib/journalQueries";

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

type JournalSitemapRoutes = {
  articles: MetadataRoute.Sitemap;
  taxonomy: MetadataRoute.Sitemap;
};

function latestPostDate(posts: JournalPost[]): Date | undefined {
  return posts.reduce<Date | undefined>((latest, post) => {
    const date = post.lastModifiedAt ?? post.publishedAt ?? post.createdAt;
    return !latest || date > latest ? date : latest;
  }, undefined);
}

async function getJournalRoutes(): Promise<JournalSitemapRoutes> {
  try {
    const posts = await getPublishedJournalPosts(500);
    const articles = posts.map((post) => ({
      url: absoluteUrl(`/journal/${post.slug}`),
      lastModified: post.lastModifiedAt ?? post.publishedAt ?? post.createdAt,
      changeFrequency: "monthly" as const,
      priority: post.featured ? 0.75 : 0.65,
    }));

    // Keep taxonomy sitemap entries in step with the page-level noindex rule:
    // category and author archives are indexable only once they hold 2+ posts.
    const categories = new Map<string, JournalPost[]>();
    const authors = new Map<string, JournalPost[]>();

    for (const post of posts) {
      categories.set(post.categorySlug, [...(categories.get(post.categorySlug) ?? []), post]);
      authors.set(post.authorSlug, [...(authors.get(post.authorSlug) ?? []), post]);
    }

    const taxonomy: MetadataRoute.Sitemap = [];

    for (const [slug, group] of categories) {
      if (group.length < 2) continue;
      taxonomy.push({
        url: absoluteUrl(`/journal/category/${slug}`),
        lastModified: latestPostDate(group),
        changeFrequency: "weekly",
        priority: 0.55,
      });
    }

    for (const [slug, group] of authors) {
      if (group.length < 2) continue;
      taxonomy.push({
        url: absoluteUrl(`/journal/author/${slug}`),
        lastModified: latestPostDate(group),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }

    return { articles, taxonomy };
  } catch {
    return { articles: [], taxonomy: [] };
  }
}

/**
 * One canonical sitemap on the canonical host. The home./paint. subdomains
 * share this sitemap (pointed to from their robots.txt) rather than emitting
 * duplicate, host-specific sitemaps.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [propertyRoutes, journalRoutes] = await Promise.all([
    getPropertyRoutes(),
    getJournalRoutes(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/properties"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/paint"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/paint-projects"), changeFrequency: "monthly", priority: 0.85 },
    { url: absoluteUrl("/journal"), changeFrequency: "weekly", priority: 0.75 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/cookies"), changeFrequency: "yearly", priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...propertyRoutes,
    ...journalRoutes.articles,
    ...journalRoutes.taxonomy,
  ];
}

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

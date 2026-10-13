import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";

const DEFAULT_OG_IMAGE = "/assets/building-hero.jpg";

type PageSeo = {
  /** Page title without the brand suffix — the global template appends " | Volttam". */
  title: string;
  description: string;
  /** Canonical path on the main site, e.g. "/properties" or "/properties/cove-terraces". */
  path: string;
  /** Absolute path or full URL to the social preview image. */
  ogImage?: string | null;
  ogType?: "website" | "article";
  /** Set true for pages that must not be indexed (e.g. cart). */
  noindex?: boolean;
};

/**
 * Build a complete, self-consistent Metadata object for a page: canonical URL,
 * per-page Open Graph/Twitter tags and (optionally) noindex. Metadata objects are
 * shallow-merged in the App Router, so a page's `openGraph` replaces the root
 * layout's entirely — this helper always returns the full set.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogImage,
  ogType = "website",
  noindex = false,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const image = ogImage ?? DEFAULT_OG_IMAGE;
  const ogTitle = title.includes("Volttam") ? title : `${title} | Volttam`;

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: ogType,
      url,
      siteName: "Volttam",
      title: ogTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${ogTitle} — Premium Real Estate & Paint in Lagos` }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [image],
    },
  };
}

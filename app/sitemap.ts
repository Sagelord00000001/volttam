import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://volttam.com";
  const now = new Date();

  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/properties`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/properties/skyline-twin-duplex`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/properties/cove-terraces`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/properties/aurora-heights`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/paint`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];
}

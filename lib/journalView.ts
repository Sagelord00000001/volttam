import { absoluteUrl } from "@/lib/site";
import { extractToc, safeHref } from "@/lib/journal";
import {
  getJournalAuthors,
  getJournalCategories,
  getJournalTags,
  type JournalAuthor,
  type JournalCategory,
  type JournalPost,
  type JournalTag,
} from "@/lib/journalQueries";

export type JournalTaxonomy = {
  authors: Map<string, JournalAuthor>;
  categories: Map<string, JournalCategory>;
  tags: Map<string, JournalTag>;
};

export async function getJournalTaxonomy(): Promise<JournalTaxonomy> {
  const [authors, categories, tags] = await Promise.all([
    getJournalAuthors(),
    getJournalCategories(),
    getJournalTags(),
  ]);
  return {
    authors: new Map(authors.map((a) => [a.slug, a])),
    categories: new Map(categories.map((c) => [c.slug, c])),
    tags: new Map(tags.map((t) => [t.slug, t])),
  };
}

export function categoryLabel(slug: string, taxonomy: JournalTaxonomy): string {
  return taxonomy.categories.get(slug)?.name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function authorFor(post: JournalPost, taxonomy: JournalTaxonomy): JournalAuthor | undefined {
  return taxonomy.authors.get(post.authorSlug);
}

export function toAbsoluteImage(src: string | null | undefined): string | null {
  const value = String(src ?? "").trim();
  if (!value) return null;
  return /^https?:\/\//.test(value) ? value : absoluteUrl(value);
}

export function articlePath(slug: string): string {
  return `/journal/${slug}`;
}

/** BlogPosting schema built only from fields visible on the article page. */
export function buildArticleSchema(post: JournalPost, taxonomy: JournalTaxonomy) {
  const author = authorFor(post, taxonomy);
  const url = absoluteUrl(articlePath(post.slug));
  const image = toAbsoluteImage(post.ogImage || post.featuredImage);
  const published = post.publishedAt ?? post.createdAt;
  const modified = post.lastModifiedAt ?? post.updatedAt ?? published;
  const keywords = [
    ...new Set(
      [post.focusKeyword, ...post.relatedKeywords, ...post.tags]
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(image ? { image } : {}),
    datePublished: published.toISOString(),
    dateModified: modified.toISOString(),
    inLanguage: "en",
    author: author
      ? {
          "@type": "Person",
          "@id": `${absoluteUrl(`/journal/author/${author.slug}`)}#person`,
          name: author.name,
          ...(author.profileUrl ? { url: safeHref(author.profileUrl) ?? author.profileUrl } : {}),
          ...(author.sameAs ? { sameAs: safeJsonStringArray(author.sameAs) } : {}),
          jobTitle: author.role,
        }
      : { "@type": "Organization", name: "Volttam", url: absoluteUrl("/") },
    publisher: { "@id": `${absoluteUrl("/")}#organization` },
    articleSection: categoryLabel(post.categorySlug, taxonomy),
    ...(keywords.length ? { keywords: keywords.join(", ") } : {}),
  };
}

function plainInline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .trim();
}

/** FAQPage schema built from the visible FAQ blocks on an article. */
export function buildFaqSchema(post: JournalPost) {
  const items = post.body
    .flatMap((block) => (block.type === "faq" ? block.items : []))
    .filter((item) => item.question.trim() && item.answer.trim());

  if (!items.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: plainInline(item.question),
      acceptedAnswer: { "@type": "Answer", text: plainInline(item.answer) },
    })),
  };
}

function safeJsonStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string" && /^https:\/\//.test(v))
      : [];
  } catch {
    return [];
  }
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildItemListSchema(
  name: string,
  posts: JournalPost[],
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(articlePath(post.slug)),
      name: post.title,
    })),
    url: absoluteUrl(path),
  };
}

export function formatJournalDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
}

export function readingTimeFor(post: JournalPost): number {
  const words = post.body
    .map((block) => {
      if ("text" in block) return String(block.text);
      if (block.type === "list") return block.items.join(" ");
      if (block.type === "table") return [...block.headers, ...block.rows.flat()].join(" ");
      if (block.type === "faq") return block.items.map((i) => `${i.question} ${i.answer}`).join(" ");
      return "";
    })
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function tocFor(post: JournalPost) {
  return extractToc(post.body);
}

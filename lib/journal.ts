/**
 * Journal domain rules.
 *
 * This module is server-safe and holds the single set of rules used by public
 * rendering, admin publishing checks and tests. Article content is stored as a
 * constrained block list — never raw HTML — so rendering cannot execute
 * administrator-supplied scripts.
 */

export const JOURNAL_STATUSES = [
  "idea",
  "outline",
  "draft",
  "review",
  "approved",
  "scheduled",
  "published",
  "archived",
] as const;

export type JournalStatus = (typeof JOURNAL_STATUSES)[number];

export const JOURNAL_STATUS_LABELS: Record<JournalStatus, string> = {
  idea: "Idea",
  outline: "Outline",
  draft: "Draft",
  review: "In review",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  archived: "Archived",
};

/** Editorial workflow. Publication is only reachable from approved/scheduled. */
const ALLOWED_TRANSITIONS: Record<JournalStatus, JournalStatus[]> = {
  idea: ["outline", "draft"],
  outline: ["idea", "draft"],
  draft: ["outline", "review"],
  review: ["draft", "approved"],
  approved: ["review", "scheduled", "published"],
  scheduled: ["approved", "published", "draft"],
  published: ["draft", "archived"],
  archived: ["draft"],
};

export function canTransition(from: string, to: string): boolean {
  return (
    from in ALLOWED_TRANSITIONS &&
    ALLOWED_TRANSITIONS[from as JournalStatus].includes(to as JournalStatus)
  );
}

export function isJournalStatus(value: string): value is JournalStatus {
  return (JOURNAL_STATUSES as readonly string[]).includes(value);
}

/** A post is public only when published and its scheduled time has passed. */
export function isPubliclyVisible(
  post: { status: string; scheduledFor?: Date | string | null },
  now = new Date(),
): boolean {
  if (post.status !== "published") return false;
  if (!post.scheduledFor) return true;
  const scheduled = new Date(post.scheduledFor);
  return !Number.isNaN(scheduled.getTime()) && scheduled.getTime() <= now.getTime();
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 100;
}

/** Only link schemes we are willing to render. Never allow javascript:/data:. */
export function safeHref(href: unknown): string | null {
  const value = String(href ?? "").trim();
  if (!value || value.length > 2000) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^https:\/\//i.test(value)) return value;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value)) return value;
  if (/^tel:\+?[\d\s-]{7,20}$/i.test(value)) return value;
  if (/^https:\/\/wa\.me\/\d+\??/i.test(value)) return value;
  return null;
}

export function isAllowedImageUrl(src: unknown): boolean {
  const value = String(src ?? "").trim();
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /(^|\.)public\.blob\.vercel-storage\.com$/.test(url.hostname);
  } catch {
    return false;
  }
}

export type JournalBlock =
  | { type: "heading"; level: 2 | 3 | 4; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "image"; src: string; alt: string; caption?: string; width?: number; height?: number }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "callout"; tone: "note" | "tip" | "warning"; title: string; text: string }
  | { type: "cta"; label: string; href: string; variant: "primary" | "secondary"; note?: string }
  | { type: "product"; productId: string; note?: string }
  | { type: "property"; slug: string; note?: string }
  | { type: "faq"; items: { question: string; answer: string }[] }
  | { type: "toc" };

const BLOCK_TYPES = new Set<JournalBlock["type"]>([
  "heading",
  "paragraph",
  "list",
  "quote",
  "image",
  "table",
  "callout",
  "cta",
  "product",
  "property",
  "faq",
  "toc",
]);

function str(value: unknown, max = 5000): string {
  return String(value ?? "").trim().slice(0, max);
}

function strArray(value: unknown, max = 60, maxLength = 2000): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).map((item) => str(item, maxLength));
}

/**
 * Normalise stored JSON into the exact block shapes the renderer supports.
 * Unknown or malformed blocks are dropped rather than rendered as raw HTML.
 */
export function sanitizeJournalBody(raw: unknown): JournalBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: JournalBlock[] = [];

  for (const item of raw.slice(0, 400)) {
    if (!item || typeof item !== "object") continue;
    const b = item as Record<string, unknown>;
    if (!BLOCK_TYPES.has(b.type as JournalBlock["type"])) continue;

    switch (b.type) {
      case "heading": {
        const level = Number(b.level);
        blocks.push({
          type: "heading",
          level: level === 3 || level === 4 ? (level as 3 | 4) : 2,
          text: str(b.text, 200),
        });
        break;
      }
      case "paragraph":
        blocks.push({ type: "paragraph", text: str(b.text, 8000) });
        break;
      case "list":
        blocks.push({ type: "list", ordered: b.ordered === true, items: strArray(b.items, 40, 1000) });
        break;
      case "quote":
        blocks.push({ type: "quote", text: str(b.text, 2000), attribution: str(b.attribution, 160) });
        break;
      case "image": {
        const src = str(b.src, 2000);
        if (!isAllowedImageUrl(src)) break;
        const width = Number(b.width);
        const height = Number(b.height);
        blocks.push({
          type: "image",
          src,
          alt: str(b.alt, 300),
          caption: str(b.caption, 500),
          ...(Number.isFinite(width) && width > 0 ? { width: Math.round(width) } : {}),
          ...(Number.isFinite(height) && height > 0 ? { height: Math.round(height) } : {}),
        });
        break;
      }
      case "table": {
        const headers = strArray(b.headers, 12, 300);
        const rows = Array.isArray(b.rows)
          ? b.rows.slice(0, 40).map((row) => strArray(row, 12, 600))
          : [];
        if (!headers.length && !rows.length) break;
        blocks.push({ type: "table", headers, rows });
        break;
      }
      case "callout": {
        const tone = b.tone === "tip" || b.tone === "warning" ? b.tone : "note";
        blocks.push({ type: "callout", tone, title: str(b.title, 200), text: str(b.text, 2000) });
        break;
      }
      case "cta": {
        const href = safeHref(b.href);
        if (!href) break;
        blocks.push({
          type: "cta",
          label: str(b.label, 120),
          href,
          variant: b.variant === "secondary" ? "secondary" : "primary",
          note: str(b.note, 500),
        });
        break;
      }
      case "product":
        blocks.push({ type: "product", productId: str(b.productId, 80), note: str(b.note, 500) });
        break;
      case "property":
        blocks.push({ type: "property", slug: str(b.slug, 120), note: str(b.note, 500) });
        break;
      case "faq": {
        const items = Array.isArray(b.items)
          ? b.items.slice(0, 30).map((entry) => {
              const e = entry && typeof entry === "object" ? (entry as Record<string, unknown>) : {};
              return { question: str(e.question, 300), answer: str(e.answer, 2000) };
            })
          : [];
        blocks.push({ type: "faq", items });
        break;
      }
      case "toc":
        blocks.push({ type: "toc" });
        break;
    }
  }

  return blocks;
}

export function journalBodyFromJson(raw: string | null | undefined): JournalBlock[] {
  if (!raw) return [];
  try {
    return sanitizeJournalBody(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function headingId(text: string, index: number): string {
  return slugify(text) || `section-${index + 1}`;
}

export function extractToc(blocks: JournalBlock[]): { id: string; text: string; level: number }[] {
  let headingIndex = 0;
  return blocks
    .filter((b): b is Extract<JournalBlock, { type: "heading" }> => b.type === "heading")
    .map((b) => ({
      id: headingId(b.text, headingIndex++),
      text: b.text,
      level: b.level,
    }));
}

export function plainTextFromBody(blocks: JournalBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
        case "paragraph":
        case "quote":
          return b.text;
        case "list":
          return b.items.join(" ");
        case "table":
          return [...b.headers, ...b.rows.flat()].join(" ");
        case "callout":
          return `${b.title} ${b.text}`;
        case "faq":
          return b.items.map((i) => `${i.question} ${i.answer}`).join(" ");
        case "cta":
          return b.label;
        default:
          return "";
      }
    })
    .join(" ");
}

export function estimateReadingTime(blocks: JournalBlock[]): number {
  const words = plainTextFromBody(blocks).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

const PLACEHOLDER_RE = /\b(lorem ipsum|placeholder|coming soon|tbd|todo|xxx+)\b/i;

export type ReadinessResult = {
  ready: boolean;
  errors: string[];
  warnings: string[];
};

export type ReadinessPost = {
  title: string;
  slug: string;
  excerpt: string;
  body: JournalBlock[];
  featuredImage: string;
  featuredImageAlt: string;
  seoTitle: string;
  seoDescription: string;
  authorSlug: string;
  categorySlug: string;
  primaryCta?: { label?: string; href?: string } | null;
  secondaryCta?: { label?: string; href?: string } | null;
};

/** Publish checks. Warnings never impose an arbitrary word-count rule. */
export function checkPublishReadiness(post: ReadinessPost): ReadinessResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const text = plainTextFromBody(post.body);
  const words = text.split(/\s+/).filter(Boolean).length;

  if (!post.title.trim()) errors.push("A title is required.");
  if (!isValidSlug(post.slug)) errors.push("A valid lowercase, hyphenated slug is required.");
  if (!post.body.length || words < 40) errors.push("Article content is empty or too short to publish.");
  if (!post.featuredImage.trim()) errors.push("A featured image is required.");
  if (!post.featuredImageAlt.trim()) errors.push("Featured image alt text is required.");
  if (!post.seoTitle.trim()) errors.push("An SEO title is required.");
  if (!post.seoDescription.trim()) errors.push("An SEO description is required.");
  if (!post.authorSlug.trim()) errors.push("A valid author is required.");
  if (!post.categorySlug.trim()) errors.push("A category is required.");

  if (!post.excerpt.trim()) warnings.push("No excerpt is set — the article will have a weaker card preview.");
  if (words > 0 && words < 300) warnings.push("This is a short article. Confirm it fully answers the reader's question.");
  if (PLACEHOLDER_RE.test(`${post.title} ${post.excerpt} ${text}`)) {
    errors.push("Placeholder text found. Replace it before publishing.");
  }

  const ctas = [post.primaryCta, post.secondaryCta].filter(Boolean) as { label?: string; href?: string }[];
  if (!ctas.length) warnings.push("No conversion CTA is set for this article.");
  for (const cta of ctas) {
    if (cta.label && !safeHref(cta.href)) errors.push(`CTA link is not allowed: ${cta.href}`);
  }

  return { ready: errors.length === 0, errors, warnings };
}

export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((v) => str(v, 120)) : [];
  } catch {
    return [];
  }
}

export function parseJsonRecord<T extends Record<string, unknown>>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as T) : null;
  } catch {
    return null;
  }
}

export type DistributionPackage = {
  summary: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  x: string;
  whatsapp: string;
  reelConcepts: string[];
};

export function buildDistributionPackage(input: {
  title: string;
  excerpt: string;
  url: string;
  focusKeyword?: string;
}): DistributionPackage {
  const title = input.title.trim();
  const summary = input.excerpt.trim() || title;
  const url = safeHref(input.url) || input.url;
  const topic = input.focusKeyword?.trim() || title;
  return {
    summary,
    facebook: `${title}\n\n${summary}\n\nRead it here: ${url}`,
    instagram: `${title}\n\n${summary}\n\nSave this for later. Link in bio: ${url}`,
    linkedin: `${title}\n\n${summary}\n\nWe wrote a practical guide to ${topic.toLowerCase()}. Read it here: ${url}`,
    x: `${title} — ${summary.slice(0, 180)} ${url}`,
    whatsapp: `*${title}*\n\n${summary}\n\n${url}`,
    reelConcepts: [
      `Open with the question this article answers: “${topic}”.`,
      "Show three practical checks in three short clips, then point to the full guide.",
      "End with the relevant Volttam product or enquiry CTA from the article.",
    ],
  };
}

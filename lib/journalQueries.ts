import { db } from "@/db";
import {
  enquiries,
  journalAuthors,
  journalCategories,
  journalEvents,
  journalPosts,
  journalRedirects,
  journalTags,
} from "@/db/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  isNotNull,
  isNull,
  lte,
  or,
  type SQL,
} from "drizzle-orm";
import {
  journalBodyFromJson,
  parseJsonArray,
  parseJsonRecord,
  type JournalBlock,
} from "@/lib/journal";

type PostRow = typeof journalPosts.$inferSelect;

export type JournalPost = Omit<
  PostRow,
  | "body"
  | "tags"
  | "relatedKeywords"
  | "relatedProducts"
  | "relatedProperties"
  | "primaryCta"
  | "secondaryCta"
  | "distribution"
  | "aiDrafts"
> & {
  body: JournalBlock[];
  tags: string[];
  relatedKeywords: string[];
  relatedProducts: string[];
  relatedProperties: string[];
  primaryCta: { label?: string; href?: string } | null;
  secondaryCta: { label?: string; href?: string } | null;
  distribution: Record<string, unknown> | null;
  aiDrafts: Record<string, unknown> | null;
};

export type JournalAuthor = typeof journalAuthors.$inferSelect;
export type JournalCategory = typeof journalCategories.$inferSelect;
export type JournalTag = typeof journalTags.$inferSelect;

const RETRY_DELAY_MS = 400;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retryOnce<T>(fn: () => Promise<T>, label: string): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[journalQueries] ${label} failed, retrying once`, err);
    await sleep(RETRY_DELAY_MS);
    return await fn();
  }
}

async function withFallback<T>(fn: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await retryOnce(fn, label);
  } catch (err) {
    console.error(`[journalQueries] ${label} failed after retry — degrading to fallback`, err);
    return fallback;
  }
}

function mapPost(row: PostRow): JournalPost {
  return {
    ...row,
    body: journalBodyFromJson(row.body),
    tags: parseJsonArray(row.tags),
    relatedKeywords: parseJsonArray(row.relatedKeywords),
    relatedProducts: parseJsonArray(row.relatedProducts),
    relatedProperties: parseJsonArray(row.relatedProperties),
    primaryCta: parseJsonRecord<{ label?: string; href?: string }>(row.primaryCta),
    secondaryCta: parseJsonRecord<{ label?: string; href?: string }>(row.secondaryCta),
    distribution: parseJsonRecord<Record<string, unknown>>(row.distribution),
    aiDrafts: parseJsonRecord<Record<string, unknown>>(row.aiDrafts),
  };
}

/** Published AND not scheduled for a future time. */
function publicWhere(): SQL {
  return and(
    eq(journalPosts.status, "published"),
    or(isNull(journalPosts.scheduledFor), lte(journalPosts.scheduledFor, new Date())),
  ) as SQL;
}

export async function getPublishedJournalPosts(limit = 100): Promise<JournalPost[]> {
  return withFallback(async () => {
    const rows = await db
      .select()
      .from(journalPosts)
      .where(publicWhere())
      .orderBy(desc(journalPosts.publishedAt), desc(journalPosts.createdAt))
      .limit(Math.max(1, Math.min(200, limit)));
    return rows.map(mapPost);
  }, [], "getPublishedJournalPosts");
}

/** Detail pages deliberately do not fall back: a temporary 500 beats a false 404. */
export async function getPublicJournalPostBySlug(slug: string): Promise<JournalPost | undefined> {
  const rows = await retryOnce(
    () =>
      db
        .select()
        .from(journalPosts)
        .where(and(eq(journalPosts.slug, slug), publicWhere()))
        .limit(1),
    "getPublicJournalPostBySlug",
  );
  const row = rows[0];
  return row ? mapPost(row) : undefined;
}

export async function getAdminJournalPosts(): Promise<JournalPost[]> {
  const rows = await retryOnce(
    () => db.select().from(journalPosts).orderBy(desc(journalPosts.updatedAt)).limit(500),
    "getAdminJournalPosts",
  );
  return rows.map(mapPost);
}

export async function getJournalPostById(id: number): Promise<JournalPost | undefined> {
  const rows = await retryOnce(
    () => db.select().from(journalPosts).where(eq(journalPosts.id, id)).limit(1),
    "getJournalPostById",
  );
  const row = rows[0];
  return row ? mapPost(row) : undefined;
}

export async function getJournalRedirect(fromSlug: string): Promise<string | undefined> {
  return withFallback(async () => {
    const rows = await db
      .select({ toSlug: journalRedirects.toSlug })
      .from(journalRedirects)
      .where(eq(journalRedirects.fromSlug, fromSlug))
      .limit(1);
    return rows[0]?.toSlug;
  }, undefined, "getJournalRedirect");
}

export async function getJournalAuthors(): Promise<JournalAuthor[]> {
  return withFallback(
    () => db.select().from(journalAuthors).orderBy(asc(journalAuthors.name)),
    [],
    "getJournalAuthors",
  );
}

export async function getJournalCategories(): Promise<JournalCategory[]> {
  return withFallback(
    () => db.select().from(journalCategories).orderBy(asc(journalCategories.name)),
    [],
    "getJournalCategories",
  );
}

export async function getJournalTags(): Promise<JournalTag[]> {
  return withFallback(
    () => db.select().from(journalTags).orderBy(asc(journalTags.name)),
    [],
    "getJournalTags",
  );
}

export async function getPublishedJournalPostsByCategory(categorySlug: string): Promise<JournalPost[]> {
  return withFallback(async () => {
    const rows = await db
      .select()
      .from(journalPosts)
      .where(and(publicWhere(), eq(journalPosts.categorySlug, categorySlug)))
      .orderBy(desc(journalPosts.publishedAt))
      .limit(100);
    return rows.map(mapPost);
  }, [], "getPublishedJournalPostsByCategory");
}

/** Tag slugs are stored as a small JSON array on the post. */
export async function getPublishedJournalPostsByTag(tagSlug: string): Promise<JournalPost[]> {
  const all = await getPublishedJournalPosts(200);
  return all.filter((post) => post.tags.includes(tagSlug));
}

export async function getPublishedJournalPostsByAuthor(authorSlug: string): Promise<JournalPost[]> {
  return withFallback(async () => {
    const rows = await db
      .select()
      .from(journalPosts)
      .where(and(publicWhere(), eq(journalPosts.authorSlug, authorSlug)))
      .orderBy(desc(journalPosts.publishedAt))
      .limit(100);
    return rows.map(mapPost);
  }, [], "getPublishedJournalPostsByAuthor");
}

export async function searchPublishedJournalPosts(query: string): Promise<JournalPost[]> {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  return withFallback(async () => {
    const rows = await db
      .select()
      .from(journalPosts)
      .where(
        and(
          publicWhere(),
          or(
            ilike(journalPosts.title, pattern),
            ilike(journalPosts.excerpt, pattern),
            ilike(journalPosts.body, pattern),
          ),
        ),
      )
      .orderBy(desc(journalPosts.publishedAt))
      .limit(100);
    return rows.map(mapPost);
  }, [], "searchPublishedJournalPosts");
}

export type JournalEventType =
  | "view_article"
  | "article_engaged"
  | "article_scroll"
  | "journal_cta_click"
  | "journal_whatsapp_click"
  | "journal_calculator_click"
  | "journal_quote_click"
  | "journal_property_click"
  | "journal_share";

export async function recordJournalEvent(input: {
  articleSlug: string;
  eventType: JournalEventType;
  sessionKey?: string;
  referrer?: string;
  metadata?: Record<string, string | number | boolean>;
}): Promise<void> {
  await db.insert(journalEvents).values({
    articleSlug: input.articleSlug.slice(0, 120),
    eventType: input.eventType.slice(0, 60),
    sessionKey: (input.sessionKey || "anonymous").slice(0, 120),
    referrer: input.referrer?.slice(0, 500) || null,
    metadata: JSON.stringify(input.metadata ?? {}),
  });
}

export type JournalAnalytics = {
  events: { articleSlug: string; eventType: string; total: number }[];
  leads: {
    articleSlug: string | null;
    name: string;
    subject: string;
    enquiryType: string;
    status: string;
    createdAt: Date | null;
  }[];
};

export async function getJournalAnalytics(): Promise<JournalAnalytics> {
  const events = await withFallback(async () => {
    const rows = await db
      .select({
        articleSlug: journalEvents.articleSlug,
        eventType: journalEvents.eventType,
        total: count(),
      })
      .from(journalEvents)
      .groupBy(journalEvents.articleSlug, journalEvents.eventType)
      .orderBy(desc(count()))
      .limit(300);
    return rows.map((r) => ({ ...r, total: Number(r.total) }));
  }, [], "getJournalAnalytics.events");

  const leads = await withFallback(async () => {
    return db
      .select({
        articleSlug: enquiries.articleSlug,
        name: enquiries.name,
        subject: enquiries.subject,
        enquiryType: enquiries.enquiryType,
        status: enquiries.status,
        createdAt: enquiries.createdAt,
      })
      .from(enquiries)
      .where(isNotNull(enquiries.articleSlug))
      .orderBy(desc(enquiries.createdAt))
      .limit(200);
  }, [], "getJournalAnalytics.leads");

  return { events, leads };
}

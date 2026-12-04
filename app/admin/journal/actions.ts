'use server';

import { db } from '@/db';
import {
  journalAuditLogs,
  journalPosts,
  journalRedirects,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/requireAdmin';
import { uploadImage } from '@/lib/uploadImage';
import {
  buildDistributionPackage,
  canTransition,
  checkPublishReadiness,
  isAllowedImageUrl,
  isJournalStatus,
  isValidSlug,
  parseJsonRecord,
  safeHref,
  sanitizeJournalBody,
  type JournalBlock,
} from '@/lib/journal';
import { getJournalPostById } from '@/lib/journalQueries';
import { absoluteUrl } from '@/lib/site';

export type JournalActionState = {
  ok: boolean;
  message: string;
  id?: number;
  errors?: string[];
  warnings?: string[];
};

function value(formData: FormData, key: string, max = 5000): string {
  return String(formData.get(key) ?? '').trim().slice(0, max);
}

function csv(formData: FormData, key: string, max = 40): string[] {
  return [...new Set(
    value(formData, key, 2000)
      .split(',')
      .map((v) => v.trim().toLowerCase())
      .filter(Boolean),
  )].slice(0, max);
}

function jsonRecord(formData: FormData, key: string): Record<string, unknown> {
  return parseJsonRecord<Record<string, unknown>>(value(formData, key, 50000)) ?? {};
}

function parseBody(raw: string): { blocks: JournalBlock[]; error?: string } {
  if (!raw.trim()) return { blocks: [] };
  try {
    return { blocks: sanitizeJournalBody(JSON.parse(raw)) };
  } catch {
    return { blocks: [], error: 'Article body is not valid JSON.' };
  }
}

async function audit(input: {
  postId: number | null;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  note?: string;
  adminEmail: string;
}) {
  await db.insert(journalAuditLogs).values({
    postId: input.postId,
    action: input.action.slice(0, 80),
    fromStatus: input.fromStatus?.slice(0, 40) ?? null,
    toStatus: input.toStatus?.slice(0, 40) ?? null,
    note: input.note?.slice(0, 2000) ?? null,
    adminEmail: input.adminEmail.slice(0, 254),
  });
}

function revalidateJournal(input: {
  slug: string;
  oldSlug?: string;
  authorSlug: string;
  categorySlug: string;
  tagSlugs: string[];
}) {
  const paths = [
    '/journal',
    '/journal/search',
    '/admin/journal',
    `/journal/${input.slug}`,
    `/journal/author/${input.authorSlug}`,
    `/journal/category/${input.categorySlug}`,
    ...input.tagSlugs.map((tag) => `/journal/tag/${tag}`),
  ];
  if (input.oldSlug && input.oldSlug !== input.slug) paths.push(`/journal/${input.oldSlug}`);
  for (const path of [...new Set(paths)]) {
    try { revalidatePath(path); } catch { /* non-fatal for preview writes */ }
  }
  revalidatePath('/sitemap.xml');
  revalidatePath('/llms.txt');
}

async function ensureUniqueSlug(slug: string, currentId?: number): Promise<string | null> {
  const rows = await db
    .select({ id: journalPosts.id })
    .from(journalPosts)
    .where(eq(journalPosts.slug, slug))
    .limit(1);
  const clash = rows[0];
  return clash && clash.id !== currentId ? 'That slug is already used by another article.' : null;
}

export async function saveJournalPost(
  _previous: JournalActionState,
  formData: FormData,
): Promise<JournalActionState> {
  try {
    const admin = await requireAdmin();
    const idRaw = value(formData, 'id', 20);
    const id = idRaw ? Number(idRaw) : undefined;
    const existing = id && Number.isFinite(id) ? await getJournalPostById(id) : undefined;
    if (idRaw && !existing) return { ok: false, message: 'Article not found.' };

    const fromStatus = existing?.status || 'idea';
    const toStatus = value(formData, 'status', 40);
    if (!isJournalStatus(toStatus)) return { ok: false, message: 'Invalid workflow status.' };
    if (!existing && !['idea', 'outline', 'draft'].includes(toStatus)) {
      return { ok: false, message: 'New articles must start as an idea, outline or draft.' };
    }
    if (existing && toStatus !== fromStatus && !canTransition(fromStatus, toStatus)) {
      return {
        ok: false,
        message: `Workflow rule blocks ${fromStatus} → ${toStatus}. Move through the review stages.`,
      };
    }

    const title = value(formData, 'title', 200);
    const slug = value(formData, 'slug', 120);
    if (!title) return { ok: false, message: 'A title is required.' };
    if (!isValidSlug(slug)) {
      return { ok: false, message: 'Slug must be lowercase words separated by single hyphens.' };
    }
    const slugError = await ensureUniqueSlug(slug, existing?.id);
    if (slugError) return { ok: false, message: slugError };

    const parsed = parseBody(value(formData, 'bodyJson', 2_000_000));
    if (parsed.error) return { ok: false, message: parsed.error };

    const featuredFile = formData.get('imgFile') as File | null;
    const uploaded = featuredFile && featuredFile.size > 0
      ? await uploadImage(featuredFile, 'journal')
      : undefined;
    const featuredImage = uploaded || value(formData, 'featuredImage', 2000) || '/assets/building-hero.jpg';
    if (!isAllowedImageUrl(featuredImage)) {
      return { ok: false, message: 'Featured image must be a local path or an approved Vercel Blob URL.' };
    }

    const scheduledRaw = value(formData, 'scheduledFor', 40);
    const scheduledFor = scheduledRaw ? new Date(scheduledRaw) : null;
    if (scheduledRaw && Number.isNaN(scheduledFor!.getTime())) {
      return { ok: false, message: 'Scheduled date is invalid.' };
    }
    if (toStatus === 'scheduled' && !scheduledFor) {
      return { ok: false, message: 'Add a date before scheduling an article.' };
    }
    if (toStatus === 'published' && scheduledFor && scheduledFor.getTime() > Date.now()) {
      return { ok: false, message: 'Use Scheduled status for a future article.' };
    }

    const primaryCta = {
      label: value(formData, 'primaryCtaLabel', 120),
      href: value(formData, 'primaryCtaHref', 2000),
    };
    const secondaryCta = {
      label: value(formData, 'secondaryCtaLabel', 120),
      href: value(formData, 'secondaryCtaHref', 2000),
    };
    for (const cta of [primaryCta, secondaryCta]) {
      if (cta.label && cta.href && !safeHref(cta.href)) {
        return { ok: false, message: `CTA link is not allowed: ${cta.href}` };
      }
    }

    const readiness = checkPublishReadiness({
      title,
      slug,
      excerpt: value(formData, 'excerpt', 1000),
      body: parsed.blocks,
      featuredImage,
      featuredImageAlt: value(formData, 'featuredImageAlt', 300),
      seoTitle: value(formData, 'seoTitle', 200),
      seoDescription: value(formData, 'seoDescription', 400),
      authorSlug: value(formData, 'authorSlug', 120),
      categorySlug: value(formData, 'categorySlug', 120),
      primaryCta,
      secondaryCta,
    });

    const needsGuardrails = toStatus === 'published' || toStatus === 'scheduled' || toStatus === 'approved';
    const override = formData.get('guardrailOverride') === 'on';
    if (needsGuardrails && !readiness.ready && !override) {
      return {
        ok: false,
        message: 'Publish guardrails need attention before this status is allowed.',
        errors: readiness.errors,
        warnings: readiness.warnings,
      };
    }

    const authorSlug = value(formData, 'authorSlug', 120) || 'chukwuebuka-sage';
    const categorySlug = value(formData, 'categorySlug', 120) || 'paint-guides';
    const tagSlugs = csv(formData, 'tags', 20);
    const distribution = jsonRecord(formData, 'distributionJson');
    const autoDistribution = buildDistributionPackage({
      title,
      excerpt: value(formData, 'excerpt', 1000),
      url: absoluteUrl(`/journal/${slug}`),
      focusKeyword: value(formData, 'focusKeyword', 120),
    });
    const distributionToSave = Object.keys(distribution).length ? distribution : autoDistribution;

    const values = {
      title,
      slug,
      excerpt: value(formData, 'excerpt', 1000),
      body: JSON.stringify(parsed.blocks),
      authorSlug,
      categorySlug,
      tags: JSON.stringify(tagSlugs),
      featuredImage,
      featuredImageAlt: value(formData, 'featuredImageAlt', 300),
      seoTitle: value(formData, 'seoTitle', 200) || title,
      seoDescription: value(formData, 'seoDescription', 400) || value(formData, 'excerpt', 1000),
      focusKeyword: value(formData, 'focusKeyword', 120),
      relatedKeywords: JSON.stringify(csv(formData, 'relatedKeywords', 20)),
      canonicalUrl: safeHref(value(formData, 'canonicalUrl', 2000)),
      ogImage: safeHref(value(formData, 'ogImage', 2000)) || null,
      twitterImage: safeHref(value(formData, 'twitterImage', 2000)) || null,
      status: toStatus,
      scheduledFor: toStatus === 'scheduled' ? scheduledFor : null,
      publishedAt:
        toStatus === 'published'
          ? (existing?.publishedAt ?? new Date())
          : (existing?.publishedAt ?? null),
      lastModifiedAt: new Date(),
      featured: formData.get('featured') === 'on',
      relatedProducts: JSON.stringify(csv(formData, 'relatedProducts', 12)),
      relatedProperties: JSON.stringify(csv(formData, 'relatedProperties', 12)),
      primaryCta: JSON.stringify(primaryCta),
      secondaryCta: JSON.stringify(secondaryCta),
      distribution: JSON.stringify(distributionToSave),
      aiDrafts: JSON.stringify(jsonRecord(formData, 'aiDraftsJson')),
      reviewNotes: value(formData, 'reviewNotes', 2000),
      guardrailOverride: override,
      guardrailOverrideBy: override ? admin.email : null,
      guardrailOverrideAt: override ? new Date() : null,
      updatedAt: new Date(),
    };

    const oldSlug = existing?.slug;
    let savedId: number;
    if (existing) {
      await db.update(journalPosts).set(values).where(eq(journalPosts.id, existing.id));
      savedId = existing.id;
      if (oldSlug && oldSlug !== slug) {
        await db
          .insert(journalRedirects)
          .values({ fromSlug: oldSlug, toSlug: slug })
          .onConflictDoUpdate({
            target: journalRedirects.fromSlug,
            set: { toSlug: slug },
          });
      }
    } else {
      const inserted = await db
        .insert(journalPosts)
        .values({ ...values, createdAt: new Date() })
        .returning({ id: journalPosts.id });
      savedId = inserted[0].id;
    }

    await audit({
      postId: savedId,
      action: existing ? (fromStatus === toStatus ? 'update' : 'status_change') : 'create',
      fromStatus: fromStatus,
      toStatus,
      note: override ? 'Published with documented guardrail override.' : value(formData, 'reviewNotes', 2000) || undefined,
      adminEmail: admin.email,
    });

    revalidateJournal({ slug, oldSlug, authorSlug, categorySlug, tagSlugs });

    if (!existing) redirect(`/admin/journal/${savedId}`);
    return {
      ok: true,
      message: `Saved “${title}” as ${toStatus}.`,
      id: savedId,
      warnings: readiness.warnings,
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'NEXT_REDIRECT') throw err;
    console.error('[journal] save failed', err);
    return { ok: false, message: 'Could not save the article.' };
  }
}

export async function createJournalRedirect(_previous: JournalActionState, formData: FormData): Promise<JournalActionState> {
  try {
    const admin = await requireAdmin();
    const fromSlug = value(formData, 'fromSlug', 120);
    const toSlug = value(formData, 'toSlug', 120);
    if (!isValidSlug(fromSlug) || !isValidSlug(toSlug) || fromSlug === toSlug) {
      return { ok: false, message: 'Enter two different valid slugs.' };
    }
    await db
      .insert(journalRedirects)
      .values({ fromSlug, toSlug })
      .onConflictDoUpdate({ target: journalRedirects.fromSlug, set: { toSlug } });
    await audit({ postId: null, action: 'redirect_upsert', note: `${fromSlug} → ${toSlug}`, adminEmail: admin.email });
    revalidatePath(`/journal/${fromSlug}`);
    revalidatePath(`/journal/${toSlug}`);
    return { ok: true, message: `Redirect saved: ${fromSlug} → ${toSlug}.` };
  } catch {
    return { ok: false, message: 'Could not save the redirect.' };
  }
}

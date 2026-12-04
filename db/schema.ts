import { pgTable, text, integer, boolean, serial, timestamp } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const properties = pgTable('properties', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  status: text('status').notNull(),
  statusLabel: text('status_label').notNull(),
  statusColor: text('status_color').notNull(),
  location: text('location').notNull(),
  price: text('price').notNull(),
  priceShort: text('price_short').notNull(),
  beds: integer('beds'),
  baths: integer('baths'),
  area: text('area'),
  img: text('img').notNull(),
  imgPos: text('img_pos').notNull().default('center'),
  description: text('description').notNull(),
  overlay: text('overlay'),
  features: text('features').notNull().default('[]'),
  gallery: text('gallery').notNull().default('[]'),
  published: boolean('published').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at').notNull().default(sql`now()`),
});

export const paintProducts = pgTable('paint_products', {
  id: serial('id').primaryKey(),
  productId: text('product_id').unique().notNull(),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  longDesc: text('long_desc').notNull(),
  price: text('price').notNull(),
  img: text('img'),
  gradient: text('gradient').notNull(),
  features: text('features').notNull().default('[]'),
  published: boolean('published').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at').notNull().default(sql`now()`),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  notes: text('notes'),
  /** Set when the enquiry came from a journal article. */
  articleSlug: text('article_slug'),
  enquiryType: text('enquiry_type').notNull().default('general'),
  source: text('source').notNull().default('website'),
  consentAt: timestamp('consent_at'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').unique().notNull(),
  name: text('name'),
  status: text('status').notNull().default('active'),
  source: text('source').notNull().default('newsletter'),
  /** Nullable article attribution for newsletter signups from the Journal. */
  articleSlug: text('article_slug'),
  consentAt: timestamp('consent_at'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  quote: text('quote').notNull(),
  property: text('property'),
  avatar: text('avatar'),
  visible: boolean('visible').notNull().default(true),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at').notNull().default(sql`now()`),
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lockedUntil: timestamp('locked_until'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  windowStart: timestamp('window_start').notNull().default(sql`now()`),
});

/**
 * Journal / editorial content.
 *
 * `body` is a JSON array of constrained blocks (see lib/journal.ts). Link and
 * image URLs are validated on write and again on read, so no raw HTML is ever
 * stored or rendered from this column.
 */
export const journalAuthors = pgTable('journal_authors', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  bio: text('bio').notNull(),
  avatarUrl: text('avatar_url'),
  profileUrl: text('profile_url'),
  sameAs: text('same_as').notNull().default('[]'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at').notNull().default(sql`now()`),
});

export const journalCategories = pgTable('journal_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const journalTags = pgTable('journal_tags', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const journalPosts = pgTable('journal_posts', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  excerpt: text('excerpt').notNull().default(''),
  body: text('body').notNull().default('[]'),
  authorSlug: text('author_slug').notNull(),
  categorySlug: text('category_slug').notNull(),
  tags: text('tags').notNull().default('[]'),
  featuredImage: text('featured_image').notNull(),
  featuredImageAlt: text('featured_image_alt').notNull(),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  focusKeyword: text('focus_keyword').notNull().default(''),
  relatedKeywords: text('related_keywords').notNull().default('[]'),
  canonicalUrl: text('canonical_url'),
  ogImage: text('og_image'),
  twitterImage: text('twitter_image'),
  status: text('status').notNull().default('idea'),
  scheduledFor: timestamp('scheduled_for'),
  publishedAt: timestamp('published_at'),
  lastModifiedAt: timestamp('last_modified_at'),
  featured: boolean('featured').notNull().default(false),
  relatedProducts: text('related_products').notNull().default('[]'),
  relatedProperties: text('related_properties').notNull().default('[]'),
  primaryCta: text('primary_cta').notNull().default('{}'),
  secondaryCta: text('secondary_cta').notNull().default('{}'),
  distribution: text('distribution').notNull().default('{}'),
  aiDrafts: text('ai_drafts').notNull().default('{}'),
  reviewNotes: text('review_notes').notNull().default(''),
  guardrailOverride: boolean('guardrail_override').notNull().default(false),
  guardrailOverrideBy: text('guardrail_override_by'),
  guardrailOverrideAt: timestamp('guardrail_override_at'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at').notNull().default(sql`now()`),
});

export const journalRedirects = pgTable('journal_redirects', {
  id: serial('id').primaryKey(),
  fromSlug: text('from_slug').unique().notNull(),
  toSlug: text('to_slug').notNull(),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const journalAuditLogs = pgTable('journal_audit_logs', {
  id: serial('id').primaryKey(),
  postId: integer('post_id'),
  action: text('action').notNull(),
  fromStatus: text('from_status'),
  toStatus: text('to_status'),
  note: text('note'),
  adminEmail: text('admin_email'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const journalEvents = pgTable('journal_events', {
  id: serial('id').primaryKey(),
  articleSlug: text('article_slug').notNull(),
  eventType: text('event_type').notNull(),
  sessionKey: text('session_key').notNull().default('anonymous'),
  referrer: text('referrer'),
  metadata: text('metadata').notNull().default('{}'),
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

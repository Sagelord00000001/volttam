import path from 'node:path';
import { neon } from '@neondatabase/serverless';

// Next.js loads .env.local for the app, but plain `node` invocations do not.
try {
  process.loadEnvFile(path.join(process.cwd(), '.env.local'));
} catch {
  // Fall back to an already-exported DATABASE_URL.
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error(
    'DATABASE_URL is not set. Add it to .env.local or export it before running this script.',
  );
  process.exit(1);
}

const sql = neon(databaseUrl);

try {
  await sql`DROP TABLE IF EXISTS test_ping`;
  console.log('cleanup ✓');

  await sql`CREATE TABLE IF NOT EXISTS properties (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, status TEXT NOT NULL, status_label TEXT NOT NULL, status_color TEXT NOT NULL, location TEXT NOT NULL, price TEXT NOT NULL, price_short TEXT NOT NULL, beds INTEGER, baths INTEGER, area TEXT, img TEXT NOT NULL, img_pos TEXT NOT NULL DEFAULT 'center', description TEXT NOT NULL, overlay TEXT, features TEXT NOT NULL DEFAULT '[]', gallery TEXT NOT NULL DEFAULT '[]', published BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('properties ✓');

  await sql`CREATE TABLE IF NOT EXISTS paint_products (id SERIAL PRIMARY KEY, product_id TEXT UNIQUE NOT NULL, name TEXT NOT NULL, "desc" TEXT NOT NULL, long_desc TEXT NOT NULL, price TEXT NOT NULL, img TEXT, gradient TEXT NOT NULL, features TEXT NOT NULL DEFAULT '[]', published BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('paint_products ✓');

  await sql`CREATE TABLE IF NOT EXISTS enquiries (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, subject TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', notes TEXT, created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('enquiries ✓');

  await sql`CREATE TABLE IF NOT EXISTS subscribers (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, status TEXT NOT NULL DEFAULT 'active', source TEXT NOT NULL DEFAULT 'newsletter', created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('subscribers ✓');

  await sql`ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'newsletter'`;
  console.log('subscribers.source ✓');

  await sql`CREATE TABLE IF NOT EXISTS testimonials (id SERIAL PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL, quote TEXT NOT NULL, property TEXT, avatar TEXT, visible BOOLEAN NOT NULL DEFAULT true, created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('testimonials ✓');

  await sql`CREATE TABLE IF NOT EXISTS admin_users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL, failed_attempts INTEGER NOT NULL DEFAULT 0, locked_until TIMESTAMP, created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('admin_users ✓');

  await sql`CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, window_start TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('rate_limits ✓');

  // Journal attribution on the existing enquiry/subscriber tables. Defaults
  // keep every older row and every existing form submission working unchanged.
  await sql`ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS article_slug TEXT`;
  await sql`ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS enquiry_type TEXT NOT NULL DEFAULT 'general'`;
  await sql`ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'website'`;
  await sql`ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS consent_at TIMESTAMP`;
  console.log('enquiries journal columns ✓');

  await sql`ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS article_slug TEXT`;
  await sql`ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS consent_at TIMESTAMP`;
  console.log('subscribers journal columns ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_authors (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL, bio TEXT NOT NULL, avatar_url TEXT, profile_url TEXT, same_as TEXT NOT NULL DEFAULT '[]', created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_authors ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_categories (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_categories ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_tags (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_tags ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_posts (id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '[]', author_slug TEXT NOT NULL, category_slug TEXT NOT NULL, tags TEXT NOT NULL DEFAULT '[]', featured_image TEXT NOT NULL, featured_image_alt TEXT NOT NULL, seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', focus_keyword TEXT NOT NULL DEFAULT '', related_keywords TEXT NOT NULL DEFAULT '[]', canonical_url TEXT, og_image TEXT, twitter_image TEXT, status TEXT NOT NULL DEFAULT 'idea', scheduled_for TIMESTAMP, published_at TIMESTAMP, last_modified_at TIMESTAMP, featured BOOLEAN NOT NULL DEFAULT false, related_products TEXT NOT NULL DEFAULT '[]', related_properties TEXT NOT NULL DEFAULT '[]', primary_cta TEXT NOT NULL DEFAULT '{}', secondary_cta TEXT NOT NULL DEFAULT '{}', distribution TEXT NOT NULL DEFAULT '{}', ai_drafts TEXT NOT NULL DEFAULT '{}', review_notes TEXT NOT NULL DEFAULT '', guardrail_override BOOLEAN NOT NULL DEFAULT false, guardrail_override_by TEXT, guardrail_override_at TIMESTAMP, created_at TIMESTAMP NOT NULL DEFAULT now(), updated_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_posts ✓');

  await sql`CREATE INDEX IF NOT EXISTS journal_posts_status_published_idx ON journal_posts (status, published_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS journal_posts_category_idx ON journal_posts (category_slug)`;
  await sql`CREATE INDEX IF NOT EXISTS journal_posts_author_idx ON journal_posts (author_slug)`;
  console.log('journal post indexes ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_redirects (id SERIAL PRIMARY KEY, from_slug TEXT UNIQUE NOT NULL, to_slug TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_redirects ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_audit_logs (id SERIAL PRIMARY KEY, post_id INTEGER, action TEXT NOT NULL, from_status TEXT, to_status TEXT, note TEXT, admin_email TEXT, created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_audit_logs ✓');

  await sql`CREATE TABLE IF NOT EXISTS journal_events (id SERIAL PRIMARY KEY, article_slug TEXT NOT NULL, event_type TEXT NOT NULL, session_key TEXT NOT NULL DEFAULT 'anonymous', referrer TEXT, metadata TEXT NOT NULL DEFAULT '{}', created_at TIMESTAMP NOT NULL DEFAULT now())`;
  console.log('journal_events ✓');

  await sql`CREATE INDEX IF NOT EXISTS journal_events_slug_type_idx ON journal_events (article_slug, event_type)`;
  console.log('journal event index ✓');

  console.log('\nAll tables created.');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}

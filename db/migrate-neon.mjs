import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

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

  console.log('\nAll tables created.');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}

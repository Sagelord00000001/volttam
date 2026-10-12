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
  createdAt: timestamp('created_at').notNull().default(sql`now()`),
});

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').unique().notNull(),
  name: text('name'),
  status: text('status').notNull().default('active'),
  source: text('source').notNull().default('newsletter'),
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

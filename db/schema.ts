// ── NEON SWITCH: change sqliteTable → pgTable
// ── and: import { pgTable, text, integer, boolean } from 'drizzle-orm/pg-core'
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const properties = sqliteTable('properties', {
  id: integer('id').primaryKey({ autoIncrement: true }),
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
  published: integer('published', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

export const paintProducts = sqliteTable('paint_products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: text('product_id').unique().notNull(),
  name: text('name').notNull(),
  desc: text('desc').notNull(),
  longDesc: text('long_desc').notNull(),
  price: text('price').notNull(),
  gradient: text('gradient').notNull(),
  features: text('features').notNull().default('[]'),
  published: integer('published', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

export const enquiries = sqliteTable('enquiries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

export const subscribers = sqliteTable('subscribers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').unique().notNull(),
  name: text('name'),
  status: text('status').notNull().default('active'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

export const testimonials = sqliteTable('testimonials', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  role: text('role').notNull(),
  quote: text('quote').notNull(),
  property: text('property'),
  avatar: text('avatar'),
  visible: integer('visible', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s','now'))`),
});

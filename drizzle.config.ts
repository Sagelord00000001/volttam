import type { Config } from 'drizzle-kit';

export default {
  schema: './db/schema.ts',
  out: './db/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: './local.db',
  },
  // ── NEON: replace above dbCredentials and dialect with: ──
  // dialect: 'postgresql',
  // dbCredentials: { url: process.env.DATABASE_URL! },
} satisfies Config;

// ═══════════════════════════════════════════════════════════
// DATABASE CONNECTION — volttam
// ═══════════════════════════════════════════════════════════
//
// CURRENT: SQLite (local development)
//
// TO SWITCH TO NEON POSTGRES:
//   1. npm install @neondatabase/serverless
//   2. npm uninstall better-sqlite3 @types/better-sqlite3
//   3. Replace the LOCAL block below with the NEON block
//   4. In db/schema.ts: change sqliteTable → pgTable
//      and update imports to 'drizzle-orm/pg-core'
//   5. In drizzle.config.ts: change dialect to 'postgresql'
//      and set dbCredentials.url = process.env.DATABASE_URL
//   6. Add DATABASE_URL to your .env
//   7. Run: npx drizzle-kit push
//
// ═══════════════════════════════════════════════════════════

// ── LOCAL (SQLite) ──────────────────────────────────────────
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';
import * as schema from './schema';

const sqlite = new Database(path.join(process.cwd(), 'local.db'));
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });
// ────────────────────────────────────────────────────────────

// ── NEON (replace above block with this when switching) ──────
// import { drizzle } from 'drizzle-orm/neon-http';
// import { neon } from '@neondatabase/serverless';
// import * as schema from './schema';
//
// const sql = neon(process.env.DATABASE_URL!);
// export const db = drizzle(sql, { schema });
// ────────────────────────────────────────────────────────────

export type DB = typeof db;

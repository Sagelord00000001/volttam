import { db } from '@/db';
import { rateLimits } from '@/db/schema';
import { eq, lt } from 'drizzle-orm';

/** Best-effort client IP from the proxy headers set by the hosting platform. */
export function clientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

/** Occasionally prune rows from long-dead windows so the table stays bounded. */
async function maybePrune(): Promise<void> {
  if (Math.random() > 0.01) return;
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
  } catch {
    // best-effort only
  }
}

/**
 * Fixed-window rate limiter backed by Postgres so it holds across serverless
 * instances. Fails open: a limiter outage must never take the site down.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; remaining: number }> {
  void maybePrune();
  try {
    const now = new Date();
    const [existing] = await db
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.key, key))
      .limit(1);

    if (!existing) {
      await db
        .insert(rateLimits)
        .values({ key, count: 1, windowStart: now })
        .onConflictDoNothing();
      return { allowed: true, remaining: limit - 1 };
    }

    const elapsed = now.getTime() - new Date(existing.windowStart).getTime();
    if (elapsed > windowMs) {
      await db
        .update(rateLimits)
        .set({ count: 1, windowStart: now })
        .where(eq(rateLimits.key, key));
      return { allowed: true, remaining: limit - 1 };
    }

    if (existing.count >= limit) {
      return { allowed: false, remaining: 0 };
    }

    await db
      .update(rateLimits)
      .set({ count: existing.count + 1 })
      .where(eq(rateLimits.key, key));
    return { allowed: true, remaining: limit - existing.count - 1 };
  } catch (err) {
    console.error('[Volttam] rate limit check failed:', err);
    return { allowed: true, remaining: limit };
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { and, eq, gt } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json();

    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Valid email required." }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Rate limit: prevent the same email from hitting this endpoint more than once per minute
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recent = await db
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(
        and(
          eq(subscribers.email, normalizedEmail),
          gt(subscribers.createdAt, oneMinuteAgo),
        )
      )
      .limit(1);

    if (recent.length > 0) {
      // Return success to avoid leaking subscription status
      return NextResponse.json({ success: true, message: "You're on the list!" });
    }

    try {
      await db.insert(subscribers).values({
        email: normalizedEmail,
        name: name?.trim() || undefined,
      }).onConflictDoNothing();
    } catch (dbErr) {
      console.error('[Volttam] Failed to save subscriber to DB:', dbErr);
    }

    return NextResponse.json({ success: true, message: "You're on the list!" });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

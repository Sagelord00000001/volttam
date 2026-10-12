import { NextRequest, NextResponse } from "next/server";
import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { and, eq, gt } from 'drizzle-orm';
import { checkRateLimit, clientIp } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const { email, name, honeypot } = await request.json();

    // Honeypot: pretend success so bots don't learn they were caught.
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      return NextResponse.json({ success: true, message: "You're on the list!" });
    }

    const ip = clientIp(request.headers);
    const rl = await checkRateLimit(`newsletter:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Valid email required." }, { status: 400 });
    }

    if (email.trim().length > 254 || (typeof name === 'string' && name.trim().length > 120)) {
      return NextResponse.json({ success: false, error: "One or more fields exceed the maximum length." }, { status: 400 });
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
        source: 'newsletter',
      }).onConflictDoNothing();
    } catch (dbErr) {
      console.error('[Volttam] Failed to save subscriber to DB:', dbErr);
    }

    return NextResponse.json({ success: true, message: "You're on the list!" });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

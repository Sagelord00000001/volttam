import { NextRequest, NextResponse } from "next/server";
import { db } from '@/db';
import { subscribers } from '@/db/schema';

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json();

    if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Valid email required." }, { status: 400 });
    }

    try {
      await db.insert(subscribers).values({
        email: email.trim().toLowerCase(),
        name: name?.trim() || undefined,
      }).onConflictDoNothing();
    } catch (dbErr) {
      console.error('[Volttam] Failed to save subscriber to DB:', dbErr);
    }

    console.log("[Volttam Newsletter signup]", { email, name: name || "anonymous", at: new Date().toISOString() });

    // TODO: when database is set up, save to subscribers table here
    // TODO: optionally send to Resend/Mailchimp list

    return NextResponse.json({ success: true, message: "You're on the list!" });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

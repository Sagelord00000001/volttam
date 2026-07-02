import { NextRequest, NextResponse } from "next/server";
import { db } from '@/db';
import { enquiries } from '@/db/schema';
import { and, eq, gt } from 'drizzle-orm';

interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

function esc(s: string = ""): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeSubject(s: string): string {
  return s.replace(/[\r\n]/g, " ").trim();
}

async function sendEmail(payload: ContactPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[Volttam Contact — no RESEND_API_KEY, logging only]", payload);
    return;
  }

  const to = process.env.CONTACT_EMAIL || "hello@volttam.com";
  const html = `
    <h2 style="color:#15241c;font-family:sans-serif">New Enquiry — ${esc(payload.subject)}</h2>
    <table style="font-family:sans-serif;font-size:15px;border-collapse:collapse;width:100%">
      <tr><td style="padding:8px 0;color:#8a9a90;width:120px">Name</td><td style="padding:8px 0;color:#15241c"><strong>${esc(payload.name)}</strong></td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Email</td><td style="padding:8px 0;color:#15241c">${esc(payload.email)}</td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Phone</td><td style="padding:8px 0;color:#15241c">${esc(payload.phone || "Not provided")}</td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Subject</td><td style="padding:8px 0;color:#15241c">${esc(payload.subject)}</td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90;vertical-align:top">Message</td><td style="padding:8px 0;color:#15241c;white-space:pre-wrap">${esc(payload.message)}</td></tr>
    </table>
    <hr style="border:none;border-top:1px solid #eceff0;margin:24px 0">
    <p style="font-family:sans-serif;font-size:13px;color:#8a9a90">Sent from volttam.com contact form · ${new Date().toISOString()}</p>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: "Volttam <noreply@volttam.com>",
      to,
      reply_to: payload.email,
      subject: `[Volttam Enquiry] ${safeSubject(payload.subject)} — ${safeSubject(payload.name)}`,
      html,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    console.error(`[Volttam] Resend error ${res.status}:`, errBody);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactPayload = await request.json();
    const { name, email, subject, message } = body;

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json(
        { success: false, error: "Name, email, subject and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email address." },
        { status: 400 }
      );
    }

    // Rate limit: same email can't submit more than once per 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recent = await db
      .select({ id: enquiries.id })
      .from(enquiries)
      .where(
        and(
          eq(enquiries.email, email.trim().toLowerCase()),
          gt(enquiries.createdAt, fiveMinutesAgo),
        )
      )
      .limit(1);

    if (recent.length > 0) {
      return NextResponse.json(
        { success: false, error: "Please wait a few minutes before sending another message." },
        { status: 429 }
      );
    }

    // Save to database
    try {
      await db.insert(enquiries).values({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: body.phone?.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
      });
    } catch (dbErr) {
      console.error('[Volttam] Failed to save enquiry to DB:', dbErr);
    }

    await sendEmail(body);

    return NextResponse.json(
      { success: true, message: "Enquiry received. We will be in touch within 24 hours." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}

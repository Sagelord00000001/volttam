import { NextRequest, NextResponse, after } from "next/server";
import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { isValidSlug } from "@/lib/journal";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { signUnsubscribeToken } from "@/lib/newsletterToken";

const ALLOWED_SOURCES = new Set(["newsletter", "journal", "footer", "homepage"]);
const EMAIL_FROM = process.env.EMAIL_FROM || "Volttam <orders@volttam.com>";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.volttam.com";

async function sendConfirmation(email: string, name: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  let unsubscribeUrl = "";
  try {
    const token = await signUnsubscribeToken(email);
    unsubscribeUrl = `${SITE_URL.replace(/\/$/, "")}/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
  } catch (err) {
    console.error("[Volttam] could not sign unsubscribe link", err);
    return;
  }

  const text = `Thanks${name ? `, ${name}` : ""} for subscribing to Volttam updates.\n\nUnsubscribe: ${unsubscribeUrl}`;
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#15241c"><p>Thanks${name ? `, ${name}` : ""} for subscribing to Volttam updates.</p><p style="margin-top:24px;font-size:13px;color:#5a6b61">You can <a href="${unsubscribeUrl}">unsubscribe any time</a>.</p></div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: email,
        subject: "You're on the Volttam list",
        text,
        html,
      }),
    });
    if (!res.ok) console.error(`[Volttam] newsletter confirmation failed: ${res.status}`);
  } catch (err) {
    console.error("[Volttam] newsletter confirmation error", err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const honeypot = String(body.honeypot ?? "");

    // Pretend success so bots don't learn they were filtered.
    if (honeypot.trim()) {
      return NextResponse.json({ success: true, message: "You're on the list!" });
    }

    const ip = clientIp(request.headers);
    const rl = await checkRateLimit(`newsletter:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 },
      );
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const name = String(body.name ?? "").trim().slice(0, 121);
    const requestedSource = String(body.source ?? "newsletter").trim();
    const source = ALLOWED_SOURCES.has(requestedSource) ? requestedSource : "newsletter";
    const rawArticleSlug = String(body.articleSlug ?? "").trim();
    const articleSlug = isValidSlug(rawArticleSlug) ? rawArticleSlug : null;
    const consent = body.consent === true;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Valid email required." }, { status: 400 });
    }
    if (email.length > 254 || name.length > 120) {
      return NextResponse.json({ success: false, error: "One or more fields exceed the maximum length." }, { status: 400 });
    }

    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recent = await db
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(and(eq(subscribers.email, email), gt(subscribers.createdAt, oneMinuteAgo)))
      .limit(1);

    if (recent.length) {
      return NextResponse.json({ success: true, message: "You're on the list!" });
    }

    try {
      await db
        .insert(subscribers)
        .values({
          email,
          name: name || undefined,
          source,
          articleSlug,
          consentAt: consent ? new Date() : null,
          status: "active",
        })
        .onConflictDoUpdate({
          target: subscribers.email,
          set: {
            status: "active",
            ...(consent ? { consentAt: new Date() } : {}),
            ...(articleSlug ? { articleSlug, source } : {}),
          },
        });
    } catch (dbErr) {
      console.error("[Volttam] Failed to save subscriber to DB:", dbErr);
    }

    if (consent) after(async () => sendConfirmation(email, name));

    return NextResponse.json({ success: true, message: "You're on the list!" });
  } catch {
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

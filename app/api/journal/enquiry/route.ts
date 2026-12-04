import { NextRequest, NextResponse, after } from "next/server";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { and, eq, gt } from "drizzle-orm";
import { isValidSlug } from "@/lib/journal";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

const ALLOWED_TYPES = new Set(["paint-quote", "viewing", "brochure", "general"]);
const MAX = { name: 120, email: 254, phone: 32, message: 2000, articleSlug: 120, productId: 80, propertySlug: 120 };

const EMAIL_FROM = process.env.EMAIL_FROM || "Volttam <orders@volttam.com>";
const ADMIN_TO = process.env.CONTACT_EMAIL || process.env.EMAIL_TO || "hello@volttam.com";

function safeSubject(value: string): string {
  return value.replace(/[\r\n<>]/g, " ").trim().slice(0, 120);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c] as string));
}

async function notifyAdmin(input: {
  name: string;
  email: string;
  phone: string;
  type: string;
  articleSlug: string;
  productId: string;
  propertySlug: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const subject = `[Volttam Journal] ${safeSubject(input.type)} — ${safeSubject(input.name)}`;
  const text = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone || "—"}`,
    `Enquiry type: ${input.type}`,
    `Article: ${input.articleSlug}`,
    `Product: ${input.productId || "—"}`,
    `Property: ${input.propertySlug || "—"}`,
    "",
    input.message,
  ].join("\n");

  if (!apiKey) {
    console.log("[Volttam journal enquiry — no RESEND_API_KEY]", subject);
    return;
  }

  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#15241c">
    <h2>New Volttam Journal enquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(input.name)}<br>
    <strong>Email:</strong> ${escapeHtml(input.email)}<br>
    <strong>Phone:</strong> ${escapeHtml(input.phone || "—")}<br>
    <strong>Type:</strong> ${escapeHtml(input.type)}<br>
    <strong>Article:</strong> ${escapeHtml(input.articleSlug)}</p>
    <p>${escapeHtml(input.message).replace(/\n/g, "<br>")}</p>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: ADMIN_TO,
        reply_to: input.email,
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) console.error(`[Volttam] Journal enquiry email failed: ${res.status}`);
  } catch (err) {
    console.error("[Volttam] Journal enquiry email error", err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const honeypot = String(body.honeypot ?? "");
    if (honeypot.trim()) {
      return NextResponse.json({ success: true });
    }

    const name = String(body.name ?? "").trim().slice(0, MAX.name + 1);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, MAX.email + 1);
    const phone = String(body.phone ?? "").trim().slice(0, MAX.phone + 1);
    const enquiryType = String(body.enquiryType ?? "general").trim();
    const message = String(body.message ?? "").trim().slice(0, MAX.message + 1);
    const articleSlug = String(body.articleSlug ?? "").trim().slice(0, MAX.articleSlug + 1);
    const productId = String(body.productId ?? "").trim().slice(0, MAX.productId + 1);
    const propertySlug = String(body.propertySlug ?? "").trim().slice(0, MAX.propertySlug + 1);
    const consent = body.consent === true;

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, error: "Name, email and message are required." }, { status: 400 });
    }
    if (!consent) {
      return NextResponse.json({ success: false, error: "Please agree to be contacted." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Invalid email address." }, { status: 400 });
    }
    if (
      name.length > MAX.name || email.length > MAX.email || phone.length > MAX.phone ||
      message.length > MAX.message || articleSlug.length > MAX.articleSlug
    ) {
      return NextResponse.json({ success: false, error: "One or more fields are too long." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(enquiryType)) {
      return NextResponse.json({ success: false, error: "Invalid enquiry type." }, { status: 400 });
    }
    if (articleSlug && !isValidSlug(articleSlug)) {
      return NextResponse.json({ success: false, error: "Invalid article reference." }, { status: 400 });
    }
    if (propertySlug && !isValidSlug(propertySlug)) {
      return NextResponse.json({ success: false, error: "Invalid property reference." }, { status: 400 });
    }

    const ip = clientIp(request.headers);
    const limit = await checkRateLimit(`journal-enquiry:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: false, error: "Too many enquiries. Please try again later." }, { status: 429 });
    }

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recent = await db
      .select({ id: enquiries.id })
      .from(enquiries)
      .where(and(eq(enquiries.email, email), gt(enquiries.createdAt, fiveMinutesAgo)))
      .limit(1);
    if (recent.length) {
      return NextResponse.json({ success: false, error: "We already received an enquiry from this email recently." }, { status: 429 });
    }

    const context: string[] = [];
    if (articleSlug) context.push(`Article: ${articleSlug}`);
    if (productId) context.push(`Product: ${productId}`);
    if (propertySlug) context.push(`Property: ${propertySlug}`);
    const subject = `Journal enquiry — ${enquiryType}`;
    const fullMessage = context.length ? `${message}\n\n${context.join("\n")}` : message;

    await db.insert(enquiries).values({
      name,
      email,
      phone: phone || null,
      subject,
      message: fullMessage,
      status: "new",
      articleSlug: articleSlug || null,
      enquiryType,
      source: "journal",
      consentAt: new Date(),
    });

    after(async () => {
      await notifyAdmin({ name, email, phone, type: enquiryType, articleSlug, productId, propertySlug, message: fullMessage });
    });

    return NextResponse.json({ success: true, message: "Enquiry sent." });
  } catch (err) {
    console.error("[Volttam] journal enquiry error", err);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}

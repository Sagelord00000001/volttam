import { NextRequest, NextResponse } from "next/server";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import {
  buildPaintQuoteMessage,
  paintQuoteSubject,
  projectTypeLabel,
  validatePaintQuote,
  type PaintQuoteValues,
} from "@/lib/paintQuote";

const EMAIL_FROM = process.env.EMAIL_FROM || "Volttam <orders@volttam.com>";
const ADMIN_TO = process.env.CONTACT_EMAIL || "hello@volttam.com";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeSubject(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 160);
}

function buildEmail(values: PaintQuoteValues) {
  const label = projectTypeLabel(values.projectType);
  const rows: Array<[string, string]> = [
    ["Name", values.name],
    ["Business", values.company || "Not provided"],
    ["Email", values.email],
    ["Phone / WhatsApp", values.phone],
    ["Project type", label],
    ["Project location", values.location],
    ["Products / finishes", values.products || "Not specified"],
    ["Estimated quantity", values.quantity || "Not specified"],
  ];

  const html = `
    <div style="background:#f6f8f7;padding:24px 12px">
      <div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #eceff0;border-radius:16px;padding:28px;font-family:Arial,sans-serif">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:.14em;color:#8a6418;text-transform:uppercase">Volttam Paints</p>
        <h2 style="color:#15241c;font-size:20px;margin:0 0 4px">New paint project quotation request</h2>
        <p style="color:#586b60;font-size:13px;margin:0 0 20px">${esc(label)}</p>
        <table style="font-size:14px;border-collapse:collapse;width:100%">
          ${rows
            .map(
              ([key, value]) =>
                `<tr><td style="padding:8px 14px 8px 0;color:#8a9a90;vertical-align:top;white-space:nowrap">${esc(key)}</td><td style="padding:8px 0;color:#15241c"><strong>${esc(value)}</strong></td></tr>`,
            )
            .join("")}
        </table>
        <div style="margin-top:18px;padding-top:16px;border-top:1px solid #eceff0">
          <div style="color:#8a9a90;font-size:12px;margin-bottom:6px">Additional project details</div>
          <div style="white-space:pre-wrap;color:#15241c;font-size:14px;line-height:1.6">${esc(values.details || "None provided")}</div>
        </div>
        <hr style="border:none;border-top:1px solid #eceff0;margin:24px 0">
        <p style="font-family:Arial,sans-serif;font-size:12px;color:#8a9a90;margin:0;line-height:1.5">
          Reply directly to this email to contact the customer.<br>
          Volttam · Beside Lekki Gardens Phase 4, Ajah, Lagos<br>
          +234 812 694 9927 · hello@volttam.com
        </p>
      </div>
    </div>`;

  return {
    subject: safeSubject(`[Volttam Paint Quote] ${label} — ${values.name}`),
    html,
    text: buildPaintQuoteMessage(values),
  };
}

async function sendAdminEmail(values: PaintQuoteValues): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[Volttam paint quote] RESEND_API_KEY is not configured; enquiry stored in the database only.");
    return false;
  }

  const email = buildEmail(values);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: ADMIN_TO,
        reply_to: values.email,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(`[Volttam paint quote] Resend error ${response.status}:`, body);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[Volttam paint quote] Email delivery failed:", error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { success: false, error: "Unsupported request format." },
        { status: 415 },
      );
    }

    const body: unknown = await request.json();
    const payload = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

    // Honeypot: accept quietly so bots do not learn they were filtered.
    if (typeof payload.website === "string" && payload.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const ip = clientIp(request.headers);
    const rateLimit = await checkRateLimit(`paint-quote:${ip}`, 6, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please wait a few minutes, or contact us on WhatsApp.",
        },
        { status: 429 },
      );
    }

    const { values, errors, valid } = validatePaintQuote(payload);
    if (!valid) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check the highlighted fields and try again.",
          fields: errors,
        },
        { status: 400 },
      );
    }

    const email = values.email.toLowerCase();

    // Prevent accidental duplicate enquiries caused by a refresh or retry.
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    try {
      const recent = await db
        .select({ id: enquiries.id })
        .from(enquiries)
        .where(
          and(
            eq(enquiries.email, email),
            gt(enquiries.createdAt, fiveMinutesAgo),
          ),
        )
        .limit(1);

      if (recent.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: "We have already received a recent enquiry from this email address. Please wait a few minutes, or contact us on WhatsApp if you need to add anything.",
          },
          { status: 429 },
        );
      }
    } catch (error) {
      // A limiter lookup outage must not block a genuine enquiry.
      console.warn("[Volttam paint quote] Duplicate check failed:", error);
    }

    let stored = false;
    try {
      await db.insert(enquiries).values({
        name: values.name,
        email,
        phone: values.phone,
        subject: paintQuoteSubject(values),
        message: buildPaintQuoteMessage(values),
      });
      stored = true;
    } catch (error) {
      console.error("[Volttam paint quote] Failed to save enquiry to DB:", error);
    }

    const emailed = await sendAdminEmail({ ...values, email });

    if (!stored && !emailed) {
      return NextResponse.json(
        {
          success: false,
          error: "We could not submit your request. Please try again, or contact us directly on WhatsApp or by email.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your quotation request has been received.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Volttam paint quote] Unexpected error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong. Please try again, or contact us directly on WhatsApp.",
      },
      { status: 500 },
    );
  }
}

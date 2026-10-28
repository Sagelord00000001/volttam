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
import { paintQuoteWhatsAppHref, paintQuoteWhatsAppMessage } from "@/lib/paintContact";

const EMAIL_FROM = process.env.EMAIL_FROM || "Volttam <orders@volttam.com>";
const BUSINESS_NOTIFY_EMAIL =
  process.env.QUOTE_NOTIFY_EMAIL || process.env.CONTACT_EMAIL || "hello@volttam.com";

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

function buildBusinessEmail(values: PaintQuoteValues) {
  const label = projectTypeLabel(values.projectType);
  const rows: Array<[string, string]> = [
    ["Name", values.name],
    ["Business/Company", values.company || "Not provided"],
    ["Email", values.email],
    ["Phone / WhatsApp", values.phone],
    ["Project type", label],
    ["Project location", values.location],
    ["Products / finishes of interest", values.products || "Not specified"],
    ["Estimated quantity / units", values.quantity || "Not specified"],
  ];

  const html = `
    <div style="background:#f6f8f7;padding:24px 12px">
      <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #eceff0;border-radius:16px;padding:28px;font-family:Arial,sans-serif">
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
          <div style="color:#8a9a90;font-size:12px;margin-bottom:6px;text-transform:uppercase;letter-spacing:.08em">Additional project details</div>
          <div style="white-space:pre-wrap;color:#15241c;font-size:14px;line-height:1.6">${esc(values.details || "None provided")}</div>
        </div>
        <hr style="border:none;border-top:1px solid #eceff0;margin:24px 0">
        <p style="font-family:Arial,sans-serif;font-size:12px;color:#8a9a90;margin:0;line-height:1.5">
          Reply directly to this email to contact the customer.<br>
          Volttam · Beside Lekki Gardens Phase 4, Ajah, Lagos<br>
          ${esc(BUSINESS_NOTIFY_EMAIL)}
        </p>
      </div>
    </div>`;

  return {
    subject: safeSubject(`[Volttam Paint Quote] ${label} — ${values.name}`),
    html,
    text: buildPaintQuoteMessage(values),
  };
}

function buildCustomerEmail(values: PaintQuoteValues) {
  const label = projectTypeLabel(values.projectType);
  const waMessage = paintQuoteWhatsAppMessage(values);
  const waHref = paintQuoteWhatsAppHref(waMessage);
  const firstName = values.name.trim().split(/\s+/)[0] || values.name;

  const items: Array<[string, string]> = [
    ["Project type", label],
    ["Project location", values.location],
    ["Products / finishes of interest", values.products || "Not specified"],
    ["Estimated quantity / units", values.quantity || "Not specified"],
    ["Company/Business", values.company || "Not provided"],
  ];

  const html = `
    <div style="background:#f6f8f7;padding:24px 12px">
      <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #eceff0;border-radius:16px;overflow:hidden;font-family:Arial,sans-serif">
        <div style="background:linear-gradient(90deg,#15241c 0%,#1f3b2b 100%);padding:28px">
          <p style="margin:0 0 4px;font-size:11px;letter-spacing:.14em;color:rgba(255,255,255,.7);text-transform:uppercase">Volttam Paints</p>
          <h1 style="margin:0;color:#fff;font-size:22px;line-height:1.3">We received your paint quote request</h1>
          <p style="margin:10px 0 0;color:rgba(255,255,255,.82);font-size:14px;line-height:1.6">Hi ${esc(firstName)}, thank you for reaching out. Our team will review your requirements and get back to you with pricing and availability.</p>
        </div>
        <div style="padding:28px">
          <h2 style="margin:0 0 16px;color:#15241c;font-size:18px">Your request summary</h2>
          <table style="font-size:14px;border-collapse:collapse;width:100%">
            ${items
              .map(
                ([key, value]) =>
                  `<tr><td style="padding:9px 14px 9px 0;color:#8a9a90;vertical-align:top;white-space:nowrap">${esc(key)}</td><td style="padding:9px 0;color:#15241c"><strong>${esc(value)}</strong></td></tr>`,
              )
              .join("")}
          </table>
          <div style="margin-top:18px;padding:18px 20px;background:#f7f9f8;border-radius:12px;border:1px solid #eef2f0">
            <div style="color:#8a9a90;font-size:12px;margin-bottom:8px;text-transform:uppercase;letter-spacing:.08em">Additional details</div>
            <div style="white-space:pre-wrap;color:#15241c;font-size:14px;line-height:1.7">${esc(values.details || "None provided")}</div>
          </div>
          <div style="margin-top:24px;text-align:center">
            <a href="${esc(waHref)}" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;padding:14px 26px;border-radius:999px;font-weight:700;font-size:15px">Continue the conversation on WhatsApp</a>
            <p style="margin:12px 0 0;color:#586b60;font-size:13px">All of your project details are already included in this WhatsApp message.</p>
          </div>
          <hr style="border:none;border-top:1px solid #eceff0;margin:28px 0 18px">
          <p style="margin:0;color:#8a9a90;font-size:12px;line-height:1.6">
            This is an automated confirmation from Volttam. If you need to add anything to this quote, just reply to this email or continue on WhatsApp.<br>
            Volttam · Beside Lekki Gardens Phase 4, Ajah, Lagos
          </p>
        </div>
      </div>
    </div>`;

  const text = [
    `Hi ${firstName},`,
    "",
    "We received your paint quote request. Here's a quick summary:",
    "",
    ...items.map(([k, v]) => `${k}: ${v}`),
    "",
    "Additional details:",
    values.details || "None provided",
    "",
    "To keep the conversation going with all details attached, reply or chat here:",
    waHref,
    "",
    "Our team will review and get back to you shortly.",
    "",
    "— Volttam Paints",
    "Beside Lekki Gardens Phase 4, Ajah, Lagos",
  ].join("\n");

  return {
    subject: safeSubject(`Your Volttam paint quote request — ${label}`),
    html,
    text,
  };
}

async function sendEmails(values: PaintQuoteValues): Promise<{ business: boolean; customer: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[Volttam paint quote] RESEND_API_KEY is not configured; emails not sent.");
    return { business: false, customer: false };
  }

  const business = buildBusinessEmail(values);
  const customer = buildCustomerEmail(values);

  try {
    const [bRes, cRes] = await Promise.allSettled([
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: BUSINESS_NOTIFY_EMAIL,
          reply_to: values.email,
          subject: business.subject,
          html: business.html,
          text: business.text,
        }),
        signal: AbortSignal.timeout(10_000),
      }),
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: values.email,
          subject: customer.subject,
          html: customer.html,
          text: customer.text,
        }),
        signal: AbortSignal.timeout(10_000),
      }),
    ]);

    let businessOk = false;
    let customerOk = false;

    if (bRes.status === "fulfilled") {
      businessOk = bRes.value.ok;
      if (!businessOk) {
        const body = await bRes.value.text().catch(() => "");
        console.error(`[Volttam paint quote] Business email error ${bRes.value.status}:`, body);
      }
    } else {
      console.error("[Volttam paint quote] Business email failed:", bRes.reason);
    }

    if (cRes.status === "fulfilled") {
      customerOk = cRes.value.ok;
      if (!customerOk) {
        const body = await cRes.value.text().catch(() => "");
        console.error(`[Volttam paint quote] Customer email error ${cRes.value.status}:`, body);
      }
    } else {
      console.error("[Volttam paint quote] Customer email failed:", cRes.reason);
    }

    return { business: businessOk, customer: customerOk };
  } catch (error) {
    console.error("[Volttam paint quote] Email delivery failed:", error);
    return { business: false, customer: false };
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

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    try {
      const recent = await db
        .select({ id: enquiries.id })
        .from(enquiries)
        .where(and(eq(enquiries.email, email), gt(enquiries.createdAt, fiveMinutesAgo)))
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

    const emailResult = await sendEmails({ ...values, email });

    if (!stored && !emailResult.business && !emailResult.customer) {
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
        message: "Your quotation request has been received. A confirmation email has been sent to you.",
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

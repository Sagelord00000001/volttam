import { NextRequest, NextResponse, after } from "next/server";
import { db } from '@/db';
import { enquiries, subscribers } from '@/db/schema';
import { and, eq, gt } from 'drizzle-orm';
import { checkRateLimit, clientIp } from '@/lib/rateLimit';
import {
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
  calculateOrder,
  formatNaira,
  unitPriceFor,
} from '@/lib/pricing';

interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: string;
}

interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  /** Property the enquiry relates to (from a Book a Viewing / Brochure link). */
  property?: string;
  items?: OrderItem[];
  /** Honeypot — real users never fill this; bots do. */
  honeypot?: string;
}

const MAX_LEN = { name: 120, email: 254, phone: 32, subject: 160, property: 120, message: 5000 };

const EMAIL_FROM = process.env.EMAIL_FROM || "Volttam <orders@volttam.com>";
const ADMIN_TO = process.env.CONTACT_EMAIL || "hello@volttam.com";
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || "2348126949927";

function esc(s: string = ""): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeSubject(s: string): string {
  return String(s).replace(/[\r\n]+/g, " ").trim().slice(0, 160);
}

function waLink(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

function sanitizeItems(raw: unknown): OrderItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((it): it is Record<string, unknown> => !!it && typeof it === "object")
    .slice(0, 50)
    .map((it) => {
      const productId = String(it.productId ?? "").trim().slice(0, 60);
      const name = String(it.name ?? "").trim().slice(0, 120);
      return {
        productId,
        name,
        qty: Math.min(999, Math.max(1, Math.floor(Number(it.qty) || 1))),
        // Never trust a client-supplied price for a catalogue product. Both
        // the unit price and the discount are derived from shared pricing rules.
        price: formatNaira(
          unitPriceFor({
            productId,
            name,
            price: String(it.price ?? "").trim().slice(0, 40),
          }),
        ),
      };
    })
    .filter((it) => it.name.length > 0);
}

function itemsTable(items: OrderItem[]): string {
  const rows = items
    .map(
      (it) => `
        <tr>
          <td style="padding:8px 0;color:#15241c">${esc(it.name)}</td>
          <td style="padding:8px 0;text-align:center;color:#15241c">${it.qty}</td>
          <td style="padding:8px 0;text-align:right;color:#15241c;white-space:nowrap">${esc(it.price)}</td>
        </tr>`,
    )
    .join("");
  const pricing = calculateOrder(items);
  const discountRow = pricing.qualifiesForBulkDiscount
    ? `
        <tr>
          <td colspan="2" style="padding:10px 0;color:#1f7a43;font-weight:700">Bulk discount (${Math.round(BULK_DISCOUNT_RATE * 100)}%, ${BULK_DISCOUNT_MIN_BUCKETS}+ buckets)</td>
          <td style="padding:10px 0;text-align:right;color:#1f7a43;font-weight:800">-${formatNaira(pricing.discountAmount)}</td>
        </tr>`
    : "";
  return `
    <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse;width:100%;margin:14px 0">
      <thead>
        <tr style="border-bottom:1px solid #eceff0;color:#8a9a90;font-size:11px;letter-spacing:.08em;text-transform:uppercase">
          <th style="text-align:left;padding:6px 0;font-weight:600">Item</th>
          <th style="text-align:center;padding:6px 0;font-weight:600">Qty</th>
          <th style="text-align:right;padding:6px 0;font-weight:600">Unit price</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr style="border-top:1px solid #eceff0">
          <td colspan="2" style="padding:10px 0;color:#8a9a90">${pricing.bucketCount} bucket${pricing.bucketCount === 1 ? "" : "s"} (20L each)</td>
          <td style="padding:10px 0;text-align:right;color:#8a9a90">—</td>
        </tr>
        <tr>
          <td colspan="2" style="padding:10px 0;color:#15241c;font-weight:700">Subtotal (est.)</td>
          <td style="padding:10px 0;text-align:right;color:#15241c;font-weight:700">${formatNaira(pricing.subtotal)}</td>
        </tr>
        ${discountRow}
        <tr style="border-top:1px solid #eceff0">
          <td colspan="2" style="padding:10px 0;color:#15241c;font-weight:700">Total payable</td>
          <td style="padding:10px 0;text-align:right;color:#c4922b;font-weight:800">${formatNaira(pricing.total)}</td>
        </tr>
      </tfoot>
    </table>`;
}

function shell(body: string): string {
  return `<div style="background:#f6f8f7;padding:24px 12px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #eceff0;border-radius:16px;padding:28px;font-family:sans-serif">
      ${body}
      <hr style="border:none;border-top:1px solid #eceff0;margin:24px 0">
      <p style="font-family:sans-serif;font-size:12px;color:#8a9a90;margin:0;line-height:1.5">
        Volttam · Beside Lekki Gardens Phase 4, Ajah, Lagos<br>
        +234 812 694 9927 · hello@volttam.com
      </p>
    </div>
  </div>`;
}

async function resendSend(message: {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[Volttam email — no RESEND_API_KEY]", message.subject, "→", message.to);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: message.to,
      reply_to: message.replyTo,
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    console.error(`[Volttam] Resend error ${res.status}:`, errBody);
  }
}

function buildAdminEmail(payload: ContactPayload, items: OrderItem[]) {
  const isOrder = items.length > 0;
  const pricing = calculateOrder(items);
  const property = payload.property?.trim();
  const subject = isOrder
    ? `[Volttam Order] ${items.length} item${items.length === 1 ? "" : "s"} · ${formatNaira(pricing.total)} · ${safeSubject(payload.name)}`
    : `[Volttam Enquiry] ${safeSubject(payload.subject)}${property ? ` — ${safeSubject(property)}` : ""} — ${safeSubject(payload.name)}`;

  const customerWa = payload.phone ? waLink(payload.phone, `Hello ${payload.name}`) : "";

  const text = [
    isOrder ? "NEW PAINT ORDER" : "NEW ENQUIRY",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || "Not provided"}`,
    `Subject: ${payload.subject}`,
    ...(property ? [`Property: ${property}`] : []),
    ...(isOrder
      ? [
          "",
          `Buckets: ${pricing.bucketCount}`,
          "Items:",
          ...items.map((it) => `  ${it.qty} × ${it.name} — ${it.price} per 20L bucket`),
          `Subtotal (est.): ${formatNaira(pricing.subtotal)}`,
          ...(pricing.qualifiesForBulkDiscount
            ? [
                `Bulk discount (${Math.round(BULK_DISCOUNT_RATE * 100)}%, ${BULK_DISCOUNT_MIN_BUCKETS}+ buckets): -${formatNaira(pricing.discountAmount)}`,
              ]
            : []),
          `Total payable: ${formatNaira(pricing.total)}`,
        ]
      : []),
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const html = shell(`
    <h2 style="color:#15241c;font-size:19px;margin:0 0 4px">${isOrder ? "New Paint Order" : "New Enquiry"}</h2>
    <p style="color:#8a9a90;font-size:13px;margin:0 0 16px">${esc(payload.subject)}</p>
    <table style="font-family:sans-serif;font-size:15px;border-collapse:collapse;width:100%">
      <tr><td style="padding:8px 0;color:#8a9a90;width:110px">Name</td><td style="padding:8px 0;color:#15241c"><strong>${esc(payload.name)}</strong></td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Email</td><td style="padding:8px 0;color:#15241c">${esc(payload.email)}</td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Phone</td><td style="padding:8px 0;color:#15241c">${esc(payload.phone || "Not provided")}</td></tr>
      <tr><td style="padding:8px 0;color:#8a9a90">Subject</td><td style="padding:8px 0;color:#15241c">${esc(payload.subject)}</td></tr>
      ${property ? `<tr><td style="padding:8px 0;color:#8a9a90">Property</td><td style="padding:8px 0;color:#15241c"><strong>${esc(property)}</strong></td></tr>` : ""}
    </table>
    ${isOrder ? itemsTable(items) : ""}
    <div style="margin-top:8px">
      <div style="color:#8a9a90;font-size:12px;margin-bottom:4px">Message</div>
      <div style="white-space:pre-wrap;color:#15241c;font-size:14px">${esc(payload.message)}</div>
    </div>
    ${customerWa ? `<p style="font-family:sans-serif;font-size:13px;color:#8a9a90;margin-top:16px">Customer WhatsApp: <a href="${customerWa}" style="color:#1f7a43">${esc(payload.phone || "")}</a></p>` : ""}
  `);

  return { subject, html, text };
}

function buildCustomerEmail(payload: ContactPayload, items: OrderItem[]) {
  const isOrder = items.length > 0;
  const pricing = calculateOrder(items);
  const wa = waLink(
    WHATSAPP_NUMBER,
    `Hi Volttam, I just requested a quote for ${pricing.bucketCount} bucket${pricing.bucketCount === 1 ? "" : "s"}. My name is ${payload.name}.`,
  );
  const subject = isOrder
    ? "We received your order request — Volttam"
    : "We received your message — Volttam";

  const text = [
    `Thanks, ${payload.name}!`,
    "",
    isOrder
      ? "We've received your order request and our team will confirm pricing and availability within 24 hours."
      : "We've received your message and will be in touch within 24 hours.",
    ...(isOrder
      ? [
          "",
          "Your items:",
          ...items.map((it) => `  ${it.qty} × ${it.name} — ${it.price} per 20L bucket`),
          `Subtotal (est.): ${formatNaira(pricing.subtotal)}`,
          ...(pricing.qualifiesForBulkDiscount
            ? [
                `Bulk discount (${Math.round(BULK_DISCOUNT_RATE * 100)}%, ${BULK_DISCOUNT_MIN_BUCKETS}+ buckets): -${formatNaira(pricing.discountAmount)}`,
              ]
            : []),
          `Total payable: ${formatNaira(pricing.total)}`,
        ]
      : []),
    "",
    "Need it faster? Chat with us on WhatsApp:",
    wa,
  ].join("\n");

  const html = shell(`
    <h2 style="color:#15241c;font-size:19px;margin:0 0 10px">Thanks, ${esc(payload.name)}!</h2>
    <p style="color:#4a5a52;font-size:14px;line-height:1.6;margin:0">
      ${isOrder
        ? "We&rsquo;ve received your order request and our team will confirm pricing and availability within 24 hours."
        : "We&rsquo;ve received your message and will be in touch within 24 hours."}
    </p>
    ${isOrder ? itemsTable(items) : ""}
    <p style="color:#15241c;font-size:14px;font-weight:700;margin:20px 0 10px">Need it faster? Chat with us on WhatsApp</p>
    <a href="${wa}" style="display:inline-block;padding:13px 24px;border-radius:12px;background:#25D366;color:#ffffff;font-weight:700;text-decoration:none;font-size:14px">Chat on WhatsApp</a>
    <p style="color:#8a9a90;font-size:13px;margin:14px 0 0">Or call / WhatsApp us on +234 812 694 9927.</p>
  `);

  return { subject, html, text };
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactPayload = await request.json();
    const { name, email, subject, message } = body;

    // Honeypot: silently accept so bots don't learn they were caught.
    if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
      return NextResponse.json(
        { success: true, message: "Enquiry received. We will be in touch within 24 hours." },
        { status: 200 }
      );
    }

    // Rate limit by IP before doing any work (email/DB abuse prevention).
    const ip = clientIp(request.headers);
    const rl = await checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json(
        { success: false, error: "Name, email, subject and message are required." },
        { status: 400 }
      );
    }

    if (
      name.trim().length > MAX_LEN.name ||
      email.trim().length > MAX_LEN.email ||
      (body.phone?.trim().length ?? 0) > MAX_LEN.phone ||
      subject.trim().length > MAX_LEN.subject ||
      (body.property?.trim().length ?? 0) > MAX_LEN.property ||
      message.trim().length > MAX_LEN.message
    ) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum length." },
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

    const orderItems = sanitizeItems(body.items);

    // Save to database — the DB is the source of truth; email is best-effort.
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

    const customerEmail = email.trim().toLowerCase();

    // Add customers to the mailing list so we can reach them again.
    // onConflictDoNothing keeps existing rows untouched — an unsubscribe is never
    // silently reversed by placing another order.
    if (orderItems.length > 0) {
      try {
        await db
          .insert(subscribers)
          .values({
            email: customerEmail,
            name: name.trim() || undefined,
            source: 'order',
          })
          .onConflictDoNothing();
      } catch (subErr) {
        console.error('[Volttam] Failed to add customer to subscribers:', subErr);
      }
    }

    // Send emails after the response so a slow mail API never delays or fails the submit.
    after(async () => {
      const admin = buildAdminEmail(body, orderItems);
      try {
        await resendSend({
          to: ADMIN_TO,
          replyTo: customerEmail,
          subject: admin.subject,
          html: admin.html,
          text: admin.text,
        });
      } catch (err) {
        console.error('[Volttam] Admin email failed:', err);
      }

      if (orderItems.length > 0) {
        const customer = buildCustomerEmail(body, orderItems);
        try {
          await resendSend({
            to: customerEmail,
            replyTo: ADMIN_TO,
            subject: customer.subject,
            html: customer.html,
            text: customer.text,
          });
        } catch (err) {
          console.error('[Volttam] Customer email failed:', err);
        }
      }
    });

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
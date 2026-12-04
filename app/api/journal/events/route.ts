import { NextRequest, NextResponse } from "next/server";
import { isValidSlug } from "@/lib/journal";
import { recordJournalEvent, type JournalEventType } from "@/lib/journalQueries";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

const ALLOWED_EVENTS = new Set<JournalEventType>([
  "view_article",
  "article_engaged",
  "article_scroll",
  "journal_cta_click",
  "journal_whatsapp_click",
  "journal_calculator_click",
  "journal_quote_click",
  "journal_property_click",
  "journal_share",
]);

function cleanMetadata(value: unknown): Record<string, string | number | boolean> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string | number | boolean> = {};
  for (const [key, raw] of Object.entries(value).slice(0, 12)) {
    const k = key.slice(0, 40);
    if (typeof raw === "string") out[k] = raw.slice(0, 160);
    else if (typeof raw === "number" && Number.isFinite(raw)) out[k] = raw;
    else if (typeof raw === "boolean") out[k] = raw;
  }
  return out;
}

/** Durable, PII-free reading signals. Data-layer events are sent separately. */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      articleSlug?: unknown;
      eventType?: unknown;
      sessionKey?: unknown;
      referrer?: unknown;
      metadata?: unknown;
    };

    const articleSlug = String(body.articleSlug ?? "");
    const eventType = String(body.eventType ?? "");
    if (!isValidSlug(articleSlug) || !ALLOWED_EVENTS.has(eventType as JournalEventType)) {
      return NextResponse.json({ success: false, error: "Invalid event." }, { status: 400 });
    }

    const ip = clientIp(request.headers);
    const limit = await checkRateLimit(`journal-event:${ip}`, 120, 10 * 60 * 1000);
    if (!limit.allowed) return new NextResponse(null, { status: 429 });

    await recordJournalEvent({
      articleSlug,
      eventType: eventType as JournalEventType,
      sessionKey: typeof body.sessionKey === "string" ? body.sessionKey.slice(0, 120) : undefined,
      referrer: typeof body.referrer === "string" ? body.referrer.slice(0, 500) : undefined,
      metadata: cleanMetadata(body.metadata),
    });

    return NextResponse.json({ success: true });
  } catch {
    // Analytics failures must never interrupt a reader.
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

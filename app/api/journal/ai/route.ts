import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import {
  generateJournalDraft,
  normalizeJournalAiInput,
} from "@/lib/journalAi";

export const dynamic = "force-dynamic";

/** Edit-only drafting suggestions. Never writes or publishes. */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const ip = clientIp(request.headers);
    const limit = await checkRateLimit(`journal-ai:${admin.email || ip}`, 20, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: false, error: "Too many draft requests." }, { status: 429 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const input = normalizeJournalAiInput(body);
    if (!input.title && !input.focusKeyword) {
      return NextResponse.json({ success: false, error: "Add a title or focus keyword first." }, { status: 400 });
    }

    const draft = await generateJournalDraft(input);
    return NextResponse.json({ success: true, draft });
  } catch (err) {
    const message = err instanceof Error && err.message === "Unauthorized" ? "Unauthorized" : "Could not generate a draft.";
    return NextResponse.json(
      { success: false, error: message },
      { status: message === "Unauthorized" ? 401 : 500 },
    );
  }
}

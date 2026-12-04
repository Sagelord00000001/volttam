import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyUnsubscribeToken } from "@/lib/newsletterToken";

export const dynamic = "force-dynamic";

function page(title: string, body: string): NextResponse {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | Volttam</title><style>body{font-family:system-ui,sans-serif;background:#f6f7f5;color:#15241c;margin:0;display:grid;place-items:center;min-height:100vh;padding:24px}main{background:#fff;border:1px solid #e8ede9;border-radius:18px;padding:36px;max-width:520px;text-align:center}h1{font-size:26px;margin:0 0 12px}p{line-height:1.6;color:#5a6b61}a{color:#1f7a43;font-weight:700}</style></head><body><main><h1>${title}</h1><p>${body}</p><p><a href="/">Return to Volttam</a></p></main></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const email = await verifyUnsubscribeToken(token).catch(() => null);

  if (!email) return page("Link expired", "This unsubscribe link is invalid or has expired.");

  try {
    await db.update(subscribers).set({ status: "unsubscribed" }).where(eq(subscribers.email, email));
  } catch (err) {
    console.error("[Volttam] unsubscribe failed", err);
    return page("Could not unsubscribe", "Please try the link again or contact hello@volttam.com.");
  }

  return page("You're unsubscribed", "You will no longer receive Volttam newsletter emails.");
}

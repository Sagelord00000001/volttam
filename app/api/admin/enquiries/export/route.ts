import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { desc } from "drizzle-orm";

function getSecret(): Uint8Array | null {
  const s = process.env.JWT_SECRET;
  if (!s) return null;
  return new TextEncoder().encode(s);
}

export async function GET() {
  const secret = getSecret();
  if (!secret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await jwtVerify(token, secret);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        name: enquiries.name,
        email: enquiries.email,
        phone: enquiries.phone,
        subject: enquiries.subject,
        createdAt: enquiries.createdAt,
      })
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt));

    const header = ["name", "email", "phone", "subject", "created_at"];
    const csv = [
      header.join(","),
      ...rows.map((r) => {
        const created = r.createdAt ? new Date(r.createdAt).toISOString() : "";
        const vals = [
          r.name ?? "",
          r.email ?? "",
          r.phone ?? "",
          r.subject ?? "",
          created,
        ].map((v) => {
          const s = String(v).replace(/"/g, '""');
          return /[",\n\r]/.test(s) ? `"${s}"` : s;
        });
        return vals.join(",");
      }),
    ].join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="volttam-enquiries-emails-${Date.now()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("enquiries export failed", e);
    return NextResponse.json({ error: "Failed to export" }, { status: 500 });
  }
}

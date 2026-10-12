import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth';

function formatDate(ts: number | Date | null): string {
  if (!ts) return '';
  const d =
    ts instanceof Date
      ? ts
      : new Date(typeof ts === 'number' && ts < 1e10 ? ts * 1000 : ts);
  return d.toISOString().slice(0, 10);
}

function escapeCsv(value: unknown): string {
  const s = value == null ? '' : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value;
  const user = token ? await verifyToken(token) : null;
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const source = request.nextUrl.searchParams.get('source');
  const all = await db.select().from(subscribers).orderBy(desc(subscribers.createdAt));

  // Campaign-ready export: active subscribers only, so unsubscribes are never re-imported.
  const rows = all.filter(
    (s) => s.status === 'active' && (source === 'newsletter' || source === 'order' ? s.source === source : true),
  );

  const header = ['Email', 'Name', 'Source', 'Date Joined'];
  const lines = rows.map((s) =>
    [s.email, s.name ?? '', s.source, formatDate(s.createdAt)].map(escapeCsv).join(','),
  );
  const csv = [header.join(','), ...lines].join('\r\n') + '\r\n';

  const date = new Date().toISOString().slice(0, 10);
  const scope = source === 'newsletter' || source === 'order' ? `-${source}` : '';
  const filename = `volttam-subscribers${scope}-${date}.csv`;

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}

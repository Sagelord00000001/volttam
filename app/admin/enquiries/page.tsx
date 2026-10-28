import { db } from '@/db';
import { enquiries } from '@/db/schema';
import { desc } from 'drizzle-orm';
import Link from 'next/link';
import type { InferSelectModel } from 'drizzle-orm';
import type { CSSProperties } from 'react';

type Enquiry = InferSelectModel<typeof enquiries>;
type StatusFilter = 'all' | 'new' | 'read' | 'replied' | 'archived';

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    new:      { bg: '#fef3cd', color: '#92690a' },
    read:     { bg: '#e0e7ff', color: '#3730a3' },
    replied:  { bg: '#d1fae5', color: '#065f46' },
    archived: { bg: '#f3f4f6', color: '#6b7280' },
  };
  const s = styles[status] ?? { bg: '#f3f4f6', color: '#6b7280' };
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        borderRadius: 20,
        padding: '3px 10px',
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
}

function formatDate(ts: number | Date | null): string {
  if (!ts) return '—';
  const d =
    ts instanceof Date
      ? ts
      : new Date(typeof ts === 'number' && ts < 1e10 ? ts * 1000 : ts);
  return d.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = (status as StatusFilter) || 'all';

  const allEnquiries: Enquiry[] = await db
    .select()
    .from(enquiries)
    .orderBy(desc(enquiries.createdAt));

  const filtered =
    filter === 'all'
      ? allEnquiries
      : allEnquiries.filter((e) => e.status === filter);

  const counts = {
    all:      allEnquiries.length,
    new:      allEnquiries.filter((e) => e.status === 'new').length,
    read:     allEnquiries.filter((e) => e.status === 'read').length,
    replied:  allEnquiries.filter((e) => e.status === 'replied').length,
    archived: allEnquiries.filter((e) => e.status === 'archived').length,
  };

  const filterTabs = ['all', 'new', 'read', 'replied', 'archived'] as const;
  const tableHeaders = ['Name', 'Email', 'Subject', 'Status', 'Date', 'View'];

  const thStyle: CSSProperties = {
    textAlign: 'left',
    padding: '12px 20px',
    fontSize: 11,
    fontWeight: 600,
    color: '#8a9a90',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  };

  return (
    <div className="admin-page">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h1
          style={{
            font: '700 24px var(--font-jakarta)',
            color: '#15241c',
            margin: 0,
          }}
        >
          Enquiries
        </h1>
        <a
          href="/api/admin/enquiries/export"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 16px",
            borderRadius: 12,
            border: "1px solid var(--line)",
            background: "#fff",
            color: "var(--ink)",
            font: "600 14px var(--font-jakarta)",
            textDecoration: "none",
          }}
        >
          Export emails (CSV)
        </a>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {filterTabs.map((s) => (
          <Link
            key={s}
            href={s === 'all' ? '/admin/enquiries' : `/admin/enquiries?status=${s}`}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              background: filter === s ? '#0e3a24' : '#fff',
              color: filter === s ? '#fff' : '#15241c',
              border: '1px solid #e8ede9',
              textDecoration: 'none',
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f7f5' }}>
              {tableHeaders.map((h) => (
                <th key={h} style={thStyle}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} style={{ borderTop: '1px solid #f0f2f0' }}>
                <td
                  style={{
                    padding: '14px 20px',
                    fontWeight: 600,
                    color: '#15241c',
                    fontSize: 14,
                  }}
                >
                  {e.name}
                </td>
                <td style={{ padding: '14px 20px', color: '#4a5a52', fontSize: 14 }}>
                  {e.email}
                </td>
                <td
                  style={{
                    padding: '14px 20px',
                    color: '#4a5a52',
                    fontSize: 14,
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {e.subject}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <StatusBadge status={e.status} />
                </td>
                <td style={{ padding: '14px 20px', color: '#8a9a90', fontSize: 13 }}>
                  {formatDate(e.createdAt)}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <Link
                    href={`/admin/enquiries/${e.id}`}
                    style={{
                      color: '#c4922b',
                      fontWeight: 600,
                      fontSize: 14,
                      textDecoration: 'none',
                    }}
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              color: '#8a9a90',
              fontSize: 15,
            }}
          >
            No enquiries found.
          </div>
        )}
      </div>
    </div>
  );
}

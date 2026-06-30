import { db } from '@/db';
import { properties, paintProducts, enquiries, subscribers } from '@/db/schema';
import { count, eq, desc } from 'drizzle-orm';
import Link from 'next/link';

// ── Status badge config ────────────────────────────────────────────────────────
const STATUS_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  new:      { bg: '#fef3cd', color: '#92690a', label: 'New' },
  read:     { bg: '#e0e7ff', color: '#3730a3', label: 'Read' },
  replied:  { bg: '#d1fae5', color: '#065f46', label: 'Replied' },
  archived: { bg: '#f3f4f6', color: '#6b7280', label: 'Archived' },
};

function formatDate(d: Date | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-NG');
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number | string;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: 12,
        border: '1px solid #e8ede9',
        padding: '20px 24px',
        flex: 1,
        minWidth: 0,
      }}
    >
      <div
        style={{
          fontSize: 32,
          fontWeight: 800,
          color: highlight ? '#92690a' : '#c4922b',
          background: highlight ? '#fef3cd' : undefined,
          display: highlight ? 'inline-block' : undefined,
          borderRadius: highlight ? 8 : undefined,
          padding: highlight ? '2px 10px' : undefined,
          lineHeight: 1.2,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 13,
          color: '#8a9a90',
          marginTop: 6,
          fontWeight: 500,
        }}
      >
        {label}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function AdminDashboard() {
  const [propCountRow, paintCountRow, enquiryCountRow, subCountRow, newEnquiriesRow, recentEnquiries] =
    await Promise.all([
      db.select({ total: count() }).from(properties),
      db.select({ total: count() }).from(paintProducts),
      db.select({ total: count() }).from(enquiries),
      db.select({ total: count() }).from(subscribers),
      db.select({ total: count() }).from(enquiries).where(eq(enquiries.status, 'new')),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(5),
    ]);
  const propCount    = propCountRow[0]?.total ?? 0;
  const paintCount   = paintCountRow[0]?.total ?? 0;
  const enquiryCount = enquiryCountRow[0]?.total ?? 0;
  const subCount     = subCountRow[0]?.total ?? 0;
  const newEnquiries = newEnquiriesRow[0]?.total ?? 0;

  return (
    <div style={{ padding: '32px 40px', fontFamily: 'var(--font-jakarta)' }}>

      {/* Page header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 24,
            fontWeight: 700,
            color: '#15241c',
            fontFamily: 'var(--font-jakarta)',
          }}
        >
          Dashboard
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#8a9a90' }}>
          Welcome back — here&apos;s what&apos;s happening in Volttam.
        </p>
      </div>

      {/* Primary stats row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <StatCard label="Total Properties"  value={propCount} />
        <StatCard label="Paint Products"    value={paintCount} />
        <StatCard label="Total Enquiries"   value={enquiryCount} />
        <StatCard label="Subscribers"       value={subCount} />
      </div>

      {/* New enquiries callout */}
      {newEnquiries > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: '#fef3cd',
              border: '1px solid #f5d88e',
              borderRadius: 10,
              padding: '12px 20px',
            }}
          >
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: '#92690a',
                lineHeight: 1,
              }}
            >
              {newEnquiries}
            </span>
            <span style={{ fontSize: 14, color: '#92690a', fontWeight: 600 }}>
              new {newEnquiries === 1 ? 'enquiry' : 'enquiries'} awaiting review
            </span>
            <Link
              href="/admin/enquiries"
              style={{
                fontSize: 13,
                color: '#92690a',
                fontWeight: 700,
                textDecoration: 'underline',
                marginLeft: 4,
              }}
            >
              View →
            </Link>
          </div>
        </div>
      )}

      {/* Content row: recent enquiries + quick links */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 280px',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Recent Enquiries */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e8ede9',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '18px 24px',
              borderBottom: '1px solid #f0f2f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 700, color: '#15241c' }}>
              Recent Enquiries
            </span>
            <Link
              href="/admin/enquiries"
              style={{ fontSize: 13, color: '#c4922b', fontWeight: 600, textDecoration: 'none' }}
            >
              View all →
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <div style={{ padding: '32px 24px', textAlign: 'center', color: '#8a9a90', fontSize: 14 }}>
              No enquiries yet.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#fafbfa' }}>
                  {['Name', 'Subject', 'Status', 'Date'].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left',
                        padding: '10px 24px',
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#8a9a90',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        borderBottom: '1px solid #f0f2f0',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((enq: {
                  id: number;
                  name: string;
                  subject: string;
                  status: string;
                  createdAt: Date | null;
                }) => {
                  const badge = STATUS_BADGE[enq.status] ?? STATUS_BADGE.archived;
                  return (
                    <tr
                      key={enq.id}
                      style={{ borderBottom: '1px solid #f0f2f0' }}
                    >
                      <td
                        style={{
                          padding: '13px 24px',
                          fontSize: 14,
                          color: '#15241c',
                          fontWeight: 500,
                        }}
                      >
                        {enq.name}
                      </td>
                      <td
                        style={{
                          padding: '13px 24px',
                          fontSize: 14,
                          color: '#4a5a52',
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {enq.subject}
                      </td>
                      <td style={{ padding: '13px 24px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            background: badge.bg,
                            color: badge.color,
                            borderRadius: 6,
                            padding: '3px 10px',
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: '13px 24px',
                          fontSize: 13,
                          color: '#8a9a90',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatDate(enq.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick Links */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e8ede9',
            padding: '18px 20px',
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: '#15241c',
              marginBottom: 16,
            }}
          >
            Quick Actions
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link
              href="/admin/properties/new"
              style={{
                display: 'block',
                padding: '10px 16px',
                borderRadius: 8,
                background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
                color: '#231703',
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              + Add Property
            </Link>

            <Link
              href="/admin/paint/new"
              style={{
                display: 'block',
                padding: '10px 16px',
                borderRadius: 8,
                background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
                color: '#231703',
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              + Add Paint Product
            </Link>

            <Link
              href="/admin/enquiries"
              style={{
                display: 'block',
                padding: '10px 16px',
                borderRadius: 8,
                background: '#f4f7f5',
                border: '1px solid #e8ede9',
                color: '#15241c',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              View Enquiries
            </Link>

            <Link
              href="/admin/subscribers"
              style={{
                display: 'block',
                padding: '10px 16px',
                borderRadius: 8,
                background: '#f4f7f5',
                border: '1px solid #e8ede9',
                color: '#15241c',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              View Subscribers
            </Link>

            <Link
              href="/admin/testimonials"
              style={{
                display: 'block',
                padding: '10px 16px',
                borderRadius: 8,
                background: '#f4f7f5',
                border: '1px solid #e8ede9',
                color: '#15241c',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
                textAlign: 'center',
              }}
            >
              View Testimonials
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { desc } from 'drizzle-orm';
import Link from 'next/link';
import type { InferSelectModel } from 'drizzle-orm';
import type { CSSProperties } from 'react';
import { toggleSubscriberStatus } from './actions';

type Subscriber = InferSelectModel<typeof subscribers>;
type SourceFilter = 'all' | 'newsletter' | 'order';

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    active:       { bg: '#d1fae5', color: '#065f46' },
    unsubscribed: { bg: '#f3f4f6', color: '#6b7280' },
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

function SourceBadge({ source }: { source: string }) {
  const styles: Record<string, { bg: string; color: string; label: string }> = {
    newsletter: { bg: '#e0ecff', color: '#1e40af', label: 'Newsletter' },
    order:      { bg: '#fef3c7', color: '#92400e', label: 'Order' },
  };
  const s = styles[source] ?? { bg: '#f3f4f6', color: '#6b7280', label: source };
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
      {s.label}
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

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '12px 20px',
  fontSize: 11,
  fontWeight: 600,
  color: '#8a9a90',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
};

export default async function SubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string }>;
}) {
  const { source } = await searchParams;
  const filter = (source as SourceFilter) || 'all';

  const allSubscribers: Subscriber[] = await db
    .select()
    .from(subscribers)
    .orderBy(desc(subscribers.createdAt));

  const filtered =
    filter === 'all'
      ? allSubscribers
      : allSubscribers.filter((s) => s.source === filter);

  const activeCount = allSubscribers.filter((s) => s.status === 'active').length;
  const totalCount = allSubscribers.length;

  const counts = {
    all:        allSubscribers.length,
    newsletter: allSubscribers.filter((s) => s.source === 'newsletter').length,
    order:      allSubscribers.filter((s) => s.source === 'order').length,
  };

  const filterTabs = ['all', 'newsletter', 'order'] as const;
  const exportHref =
    filter === 'all'
      ? '/admin/subscribers/export'
      : `/admin/subscribers/export?source=${filter}`;

  const boundToggle = toggleSubscriberStatus.bind(null, null);

  return (
    <div className="admin-page">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              font: '700 24px var(--font-jakarta)',
              color: '#15241c',
              margin: '0 0 4px',
            }}
          >
            Subscribers
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#8a9a90' }}>
            {totalCount} subscriber{totalCount !== 1 ? 's' : ''} &mdash;{' '}
            {activeCount} active
          </p>
        </div>
      </div>

      {/* Filter tabs + export */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {filterTabs.map((s) => (
            <Link
              key={s}
              href={s === 'all' ? '/admin/subscribers' : `/admin/subscribers?source=${s}`}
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
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
            </Link>
          ))}
        </div>
        <a
          href={exportHref}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
            color: '#231703',
            textDecoration: 'none',
            fontFamily: 'var(--font-jakarta)',
          }}
        >
          ↓ Export CSV (active)
        </a>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f7f5' }}>
              {['Email', 'Name', 'Source', 'Status', 'Date Joined', 'Action'].map((h) => (
                <th key={h} style={thStyle}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((sub) => (
              <tr key={sub.id} style={{ borderTop: '1px solid #f0f2f0' }}>
                <td
                  style={{
                    padding: '14px 20px',
                    fontSize: 14,
                    color: '#15241c',
                    fontWeight: 500,
                  }}
                >
                  {sub.email}
                </td>
                <td style={{ padding: '14px 20px', fontSize: 14, color: '#4a5a52' }}>
                  {sub.name ?? <span style={{ color: '#c4d0ca' }}>—</span>}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <SourceBadge source={sub.source} />
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <StatusBadge status={sub.status} />
                </td>
                <td style={{ padding: '14px 20px', fontSize: 13, color: '#8a9a90' }}>
                  {formatDate(sub.createdAt)}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <form action={boundToggle}>
                    <input type="hidden" name="id" value={sub.id} />
                    <input type="hidden" name="currentStatus" value={sub.status} />
                    <button
                      type="submit"
                      style={{
                        padding: '5px 14px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'var(--font-jakarta)',
                        border: '1px solid #e8ede9',
                        background:
                          sub.status === 'active' ? '#fff' : 'linear-gradient(180deg,#d4a23b,#c4922b)',
                        color: sub.status === 'active' ? '#dc2626' : '#231703',
                      }}
                    >
                      {sub.status === 'active' ? 'Unsubscribe' : 'Reactivate'}
                    </button>
                  </form>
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
            No subscribers yet.
          </div>
        )}
      </div>
    </div>
  );
}

import { db } from '@/db';
import { subscribers } from '@/db/schema';
import { desc } from 'drizzle-orm';
import type { InferSelectModel } from 'drizzle-orm';
import type { CSSProperties } from 'react';
import { toggleSubscriberStatus } from './actions';

type Subscriber = InferSelectModel<typeof subscribers>;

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

export default async function SubscribersPage() {
  const allSubscribers: Subscriber[] = db
    .select()
    .from(subscribers)
    .orderBy(desc(subscribers.createdAt))
    .all();

  const activeCount = allSubscribers.filter((s) => s.status === 'active').length;
  const totalCount = allSubscribers.length;

  const boundToggle = toggleSubscriberStatus.bind(null, null);

  return (
    <div style={{ padding: '32px 40px' }}>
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

      {/* Table */}
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          border: '1px solid #e8ede9',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f7f5' }}>
              {['Email', 'Name', 'Status', 'Date Joined', 'Action'].map((h) => (
                <th key={h} style={thStyle}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allSubscribers.map((sub) => (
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

        {allSubscribers.length === 0 && (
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

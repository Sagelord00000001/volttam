import { db } from '@/db';
import { testimonials } from '@/db/schema';
import { desc } from 'drizzle-orm';
import type { InferSelectModel } from 'drizzle-orm';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { toggleTestimonialVisibility } from './actions';

type Testimonial = InferSelectModel<typeof testimonials>;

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

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '…' : str;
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

export default async function TestimonialsPage() {
  const allTestimonials: Testimonial[] = db
    .select()
    .from(testimonials)
    .orderBy(desc(testimonials.createdAt))
    .all();

  const boundToggleVisibility = toggleTestimonialVisibility.bind(null, null);

  return (
    <div style={{ padding: '32px 40px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <h1
          style={{
            font: '700 24px var(--font-jakarta)',
            color: '#15241c',
            margin: 0,
          }}
        >
          Testimonials
        </h1>
        <Link
          href="/admin/testimonials/new"
          style={{
            padding: '10px 20px',
            borderRadius: 8,
            background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
            color: '#231703',
            fontWeight: 700,
            fontSize: 14,
            textDecoration: 'none',
          }}
        >
          + Add Testimonial
        </Link>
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
              {['Name', 'Role', 'Quote', 'Visible', 'Date', 'Actions'].map((h) => (
                <th key={h} style={thStyle}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allTestimonials.map((t) => (
              <tr key={t.id} style={{ borderTop: '1px solid #f0f2f0' }}>
                <td
                  style={{
                    padding: '14px 20px',
                    fontWeight: 600,
                    color: '#15241c',
                    fontSize: 14,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.name}
                </td>
                <td
                  style={{
                    padding: '14px 20px',
                    color: '#4a5a52',
                    fontSize: 13,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.role}
                </td>
                <td
                  style={{
                    padding: '14px 20px',
                    color: '#4a5a52',
                    fontSize: 13,
                    maxWidth: 280,
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={t.quote}
                  >
                    &ldquo;{truncate(t.quote, 80)}&rdquo;
                  </span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <form action={boundToggleVisibility}>
                    <input type="hidden" name="id" value={t.id} />
                    <input
                      type="hidden"
                      name="visible"
                      value={t.visible ? 'true' : 'false'}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '4px 12px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'var(--font-jakarta)',
                        border: '1px solid #e8ede9',
                        background: t.visible ? '#d1fae5' : '#f3f4f6',
                        color: t.visible ? '#065f46' : '#6b7280',
                      }}
                    >
                      {t.visible ? 'Visible' : 'Hidden'}
                    </button>
                  </form>
                </td>
                <td
                  style={{
                    padding: '14px 20px',
                    fontSize: 13,
                    color: '#8a9a90',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatDate(t.createdAt)}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <Link
                    href={`/admin/testimonials/${t.id}`}
                    style={{
                      color: '#c4922b',
                      fontWeight: 600,
                      fontSize: 13,
                      textDecoration: 'none',
                    }}
                  >
                    Edit →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {allTestimonials.length === 0 && (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              color: '#8a9a90',
              fontSize: 15,
            }}
          >
            No testimonials yet.{' '}
            <Link
              href="/admin/testimonials/new"
              style={{ color: '#c4922b', fontWeight: 600, textDecoration: 'none' }}
            >
              Add the first one →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

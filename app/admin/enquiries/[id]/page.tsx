import { db } from '@/db';
import { enquiries } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { updateEnquiryStatus, deleteEnquiry } from '../actions';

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

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 600,
  color: '#8a9a90',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: 4,
};

const valueStyle: CSSProperties = {
  fontSize: 14,
  color: '#15241c',
  fontWeight: 500,
};

const fieldGroupStyle: CSSProperties = {
  marginBottom: 20,
};

export default async function EnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const rows = await db
    .select()
    .from(enquiries)
    .where(eq(enquiries.id, Number(id)));
  const enquiry = rows[0];

  if (!enquiry) notFound();

  // Auto-mark as read when viewing
  if (enquiry.status === 'new') {
    await db.update(enquiries)
      .set({ status: 'read' })
      .where(eq(enquiries.id, Number(id)));
    revalidatePath('/admin/enquiries');
    enquiry.status = 'read';
  }

  // Bind actions so they receive (null, formData) correctly
  const boundUpdateStatus = updateEnquiryStatus.bind(null, null);
  const boundDeleteEnquiry = deleteEnquiry.bind(null, null);

  return (
    <div style={{ padding: '32px 40px' }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: 20 }}>
        <Link
          href="/admin/enquiries"
          style={{
            fontSize: 13,
            color: '#8a9a90',
            textDecoration: 'none',
            fontWeight: 500,
          }}
        >
          ← Back to Enquiries
        </Link>
      </div>

      {/* Page header */}
      <h1
        style={{
          font: '700 24px var(--font-jakarta)',
          color: '#15241c',
          margin: '0 0 24px',
        }}
      >
        Enquiry #{enquiry.id}
      </h1>

      {/* Two-column layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Left: Details card */}
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            border: '1px solid #e8ede9',
            padding: '28px 32px',
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: '#15241c',
              marginBottom: 24,
              paddingBottom: 16,
              borderBottom: '1px solid #f0f2f0',
            }}
          >
            Enquiry Details
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0 24px',
            }}
          >
            <div style={fieldGroupStyle}>
              <span style={labelStyle}>Name</span>
              <span style={valueStyle}>{enquiry.name}</span>
            </div>

            <div style={fieldGroupStyle}>
              <span style={labelStyle}>Email</span>
              <a
                href={`mailto:${enquiry.email}`}
                style={{ ...valueStyle, color: '#c4922b', textDecoration: 'none' }}
              >
                {enquiry.email}
              </a>
            </div>

            {enquiry.phone && (
              <div style={fieldGroupStyle}>
                <span style={labelStyle}>Phone</span>
                <a
                  href={`tel:${enquiry.phone}`}
                  style={{ ...valueStyle, color: '#c4922b', textDecoration: 'none' }}
                >
                  {enquiry.phone}
                </a>
              </div>
            )}

            <div style={fieldGroupStyle}>
              <span style={labelStyle}>Status</span>
              <StatusBadge status={enquiry.status} />
            </div>

            <div style={{ ...fieldGroupStyle, gridColumn: '1 / -1' }}>
              <span style={labelStyle}>Subject</span>
              <span style={{ ...valueStyle, fontSize: 15, fontWeight: 600 }}>
                {enquiry.subject}
              </span>
            </div>

            <div style={fieldGroupStyle}>
              <span style={labelStyle}>Date Received</span>
              <span style={valueStyle}>{formatDate(enquiry.createdAt)}</span>
            </div>
          </div>

          {/* Message */}
          <div style={{ marginTop: 4 }}>
            <span style={labelStyle}>Message</span>
            <pre
              style={{
                margin: '8px 0 0',
                padding: '16px 20px',
                background: '#f4f7f5',
                borderRadius: 8,
                fontSize: 14,
                color: '#15241c',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: 'var(--font-jakarta)',
              }}
            >
              {enquiry.message}
            </pre>
          </div>

          {/* Notes (if any) */}
          {enquiry.notes && (
            <div style={{ marginTop: 20 }}>
              <span style={labelStyle}>Admin Notes</span>
              <pre
                style={{
                  margin: '8px 0 0',
                  padding: '14px 18px',
                  background: '#fef3cd',
                  borderRadius: 8,
                  fontSize: 14,
                  color: '#92690a',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'var(--font-jakarta)',
                }}
              >
                {enquiry.notes}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Actions card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Status update card */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              border: '1px solid #e8ede9',
              padding: '24px',
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#15241c',
                marginBottom: 20,
              }}
            >
              Update Status
            </div>

            <form action={boundUpdateStatus}>
              <input type="hidden" name="id" value={enquiry.id} />

              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    ...labelStyle,
                    marginBottom: 6,
                  }}
                >
                  Status
                </label>
                <select
                  name="status"
                  defaultValue={enquiry.status}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: '1px solid #e8ede9',
                    fontSize: 14,
                    color: '#15241c',
                    background: '#fff',
                    fontFamily: 'var(--font-jakarta)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ ...labelStyle, marginBottom: 6 }}>
                  Admin Notes
                </label>
                <textarea
                  name="notes"
                  defaultValue={enquiry.notes ?? ''}
                  rows={4}
                  placeholder="Internal notes about this enquiry..."
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: '1px solid #e8ede9',
                    fontSize: 14,
                    color: '#15241c',
                    fontFamily: 'var(--font-jakarta)',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '10px 20px',
                  borderRadius: 8,
                  background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
                  color: '#231703',
                  fontWeight: 700,
                  fontSize: 14,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-jakarta)',
                }}
              >
                Update Status
              </button>
            </form>
          </div>

          {/* Delete card */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              border: '1px solid #e8ede9',
              padding: '24px',
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: '#15241c',
                marginBottom: 8,
              }}
            >
              Danger Zone
            </div>
            <p
              style={{
                fontSize: 13,
                color: '#8a9a90',
                margin: '0 0 14px',
                lineHeight: 1.5,
              }}
            >
              Permanently delete this enquiry. This action cannot be undone.
            </p>
            <form action={boundDeleteEnquiry}>
              <input type="hidden" name="id" value={enquiry.id} />
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '10px 20px',
                  borderRadius: 8,
                  background: '#dc2626',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-jakarta)',
                }}
              >
                Delete Enquiry
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

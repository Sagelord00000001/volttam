import Link from 'next/link';
import { db } from '@/db';
import { properties } from '@/db/schema';
import { desc } from 'drizzle-orm';
import type { CSSProperties } from 'react';

export default async function PropertiesPage() {
  const items = await db.select().from(properties).orderBy(desc(properties.createdAt));

  const thStyle: CSSProperties = {
    textAlign: 'left',
    padding: '12px 20px',
    fontSize: 11,
    fontWeight: 600,
    color: '#8a9a90',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  };

  const tdStyle: CSSProperties = {
    padding: '14px 20px',
    fontSize: 14,
    color: '#4a5e52',
    verticalAlign: 'middle',
  };

  function statusChipStyle(statusColor: string): CSSProperties {
    const map: Record<string, { bg: string; color: string }> = {
      green: { bg: '#dcfce7', color: '#065f46' },
      gold: { bg: '#fef3c7', color: '#92400e' },
      muted: { bg: '#f1f5f9', color: '#64748b' },
    };
    const { bg, color } = map[statusColor] ?? map.muted;
    return {
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      background: bg,
      color,
    };
  }

  return (
    <div style={{ padding: '32px 40px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <h1 style={{ margin: 0, font: '700 24px var(--font-jakarta)', color: '#15241c' }}>
          Properties
        </h1>
        <Link
          href="/admin/properties/new"
          style={{
            padding: '10px 20px',
            background: 'linear-gradient(180deg,#d4a23b,#c4922b)',
            color: '#231703',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 14,
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          + Add Property
        </Link>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          border: '1px solid #e8ede9',
          overflow: 'hidden',
        }}
      >
        {items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#8a9a90', fontSize: 14 }}>
            No properties yet.{' '}
            <Link
              href="/admin/properties/new"
              style={{ color: '#c4922b', textDecoration: 'none' }}
            >
              Add one →
            </Link>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f7f5' }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle}>Price</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Published</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} style={{ borderTop: '1px solid #f0f2f0' }}>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#15241c' }}>{p.name}</td>
                  <td style={tdStyle}>{p.location}</td>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{p.price}</td>
                  <td style={tdStyle}>
                    <span style={statusChipStyle(p.statusColor)}>{p.statusLabel}</span>
                  </td>
                  <td style={tdStyle}>
                    {p.published ? (
                      <span style={{ color: '#065f46', fontSize: 13 }}>● Live</span>
                    ) : (
                      <span style={{ color: '#8a9a90', fontSize: 13 }}>○ Draft</span>
                    )}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <Link
                      href={`/admin/properties/${p.id}`}
                      style={{
                        color: '#c4922b',
                        textDecoration: 'none',
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

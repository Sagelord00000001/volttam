import Link from 'next/link';
import { db } from '@/db';
import { paintProducts } from '@/db/schema';
import { desc } from 'drizzle-orm';
import type { CSSProperties } from 'react';

export default async function PaintPage() {
  const items = await db.select().from(paintProducts).orderBy(desc(paintProducts.createdAt));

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

  return (
    <div className="admin-page">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <h1 style={{ margin: 0, font: '700 24px var(--font-jakarta)', color: '#15241c' }}>
          Paint Products
        </h1>
        <Link
          href="/admin/paint/new"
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
          + Add Paint Product
        </Link>
      </div>

      <div className="admin-table-wrap">
        {items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#8a9a90', fontSize: 14 }}>
            No paint products yet.{' '}
            <Link href="/admin/paint/new" style={{ color: '#c4922b', textDecoration: 'none' }}>
              Add one →
            </Link>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f7f5' }}>
                <th style={thStyle}>Product ID</th>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Price</th>
                <th style={thStyle}>Published</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} style={{ borderTop: '1px solid #f0f2f0' }}>
                  <td
                    style={{
                      ...tdStyle,
                      fontFamily: 'monospace',
                      fontSize: 13,
                      color: '#8a9a90',
                    }}
                  >
                    {p.productId}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#15241c' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: p.gradient,
                          flexShrink: 0,
                          border: '1px solid rgba(0,0,0,0.06)',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        {p.img && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.img}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        )}
                      </div>
                      <div>
                        <div>{p.name}</div>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 400,
                            color: '#8a9a90',
                            marginTop: 1,
                          }}
                        >
                          {p.desc}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{p.price}</td>
                  <td style={tdStyle}>
                    {p.published ? (
                      <span style={{ color: '#065f46', fontSize: 13 }}>● Live</span>
                    ) : (
                      <span style={{ color: '#8a9a90', fontSize: 13 }}>○ Draft</span>
                    )}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <Link
                      href={`/admin/paint/${p.id}`}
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

// Shared loading-skeleton building blocks for admin routes.
// Kept visually close to the real layout (same header/table/card shells) so the
// swap from skeleton -> real content doesn't cause layout shift.

export function AdminPageHeader({ title, withButton }: { title: string; withButton?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
      <h1 style={{ margin: 0, font: '700 24px var(--font-jakarta)', color: '#15241c' }}>{title}</h1>
      {withButton && <div className="skeleton" style={{ width: 150, height: 38, borderRadius: 8 }} />}
    </div>
  );
}

export function AdminTableSkeleton({
  title,
  columns = 4,
  rows = 6,
  withButton = false,
}: {
  title: string;
  columns?: number;
  rows?: number;
  withButton?: boolean;
}) {
  return (
    <div className="admin-page">
      <AdminPageHeader title={title} withButton={withButton} />
      <div className="admin-table-wrap" style={{ padding: 20 }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            style={{
              display: 'flex',
              gap: 24,
              padding: '14px 4px',
              borderTop: r === 0 ? undefined : '1px solid #f0f2f0',
            }}
          >
            {Array.from({ length: columns }).map((_, c) => (
              <div
                key={c}
                className="skeleton"
                style={{ height: 14, flex: c === 0 ? 2 : 1, borderRadius: 4 }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminFormSkeleton({ title, fields = 6 }: { title: string; fields?: number }) {
  return (
    <div className="admin-page">
      <h1 style={{ font: '700 24px var(--font-jakarta)', color: '#15241c', marginTop: 0, marginBottom: 24 }}>
        {title}
      </h1>
      <div style={{ maxWidth: 800, background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 24 }}>
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} style={{ marginBottom: 20 }}>
            <div className="skeleton" style={{ width: 90, height: 11, borderRadius: 4, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: '100%', height: 40, borderRadius: 8 }} />
          </div>
        ))}
        <div className="skeleton" style={{ width: 140, height: 42, borderRadius: 8 }} />
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="admin-page">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#15241c', fontFamily: 'var(--font-jakarta)' }}>
          Dashboard
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#8a9a90' }}>
          Welcome back — here&apos;s what&apos;s happening in Volttam.
        </p>
      </div>

      <div className="admin-stat-row">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="admin-stat-card" style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: '20px 24px' }}>
            <div className="skeleton" style={{ width: 48, height: 32, borderRadius: 6, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: 90, height: 12, borderRadius: 4 }} />
          </div>
        ))}
      </div>

      <div className="admin-dash-grid" style={{ marginTop: 16 }}>
        <div className="admin-table-wrap" style={{ padding: 20 }}>
          {Array.from({ length: 5 }).map((_, r) => (
            <div key={r} style={{ display: 'flex', gap: 24, padding: '13px 4px', borderTop: r === 0 ? undefined : '1px solid #f0f2f0' }}>
              {Array.from({ length: 4 }).map((_, c) => (
                <div key={c} className="skeleton" style={{ height: 14, flex: c === 0 ? 2 : 1, borderRadius: 4 }} />
              ))}
            </div>
          ))}
        </div>
        <div style={{ background: '#ffffff', borderRadius: 12, border: '1px solid #e8ede9', padding: '18px 20px' }}>
          <div className="skeleton" style={{ width: 100, height: 15, borderRadius: 4, marginBottom: 16 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ width: '100%', height: 40, borderRadius: 8, marginBottom: 10 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminDetailSkeleton({ title }: { title: string }) {
  return (
    <div className="admin-page">
      <div className="skeleton" style={{ width: 140, height: 13, borderRadius: 4, marginBottom: 20 }} />
      <h1 style={{ font: '700 24px var(--font-jakarta)', color: '#15241c', margin: '0 0 24px' }}>{title}</h1>
      <div className="admin-enquiry-grid">
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: '28px 32px' }}>
          <div className="admin-form-grid-2" style={{ gap: '0 24px', marginBottom: 20 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="skeleton" style={{ width: 60, height: 11, borderRadius: 4, marginBottom: 8 }} />
                <div className="skeleton" style={{ width: '80%', height: 15, borderRadius: 4 }} />
              </div>
            ))}
          </div>
          <div className="skeleton" style={{ width: '100%', height: 120, borderRadius: 8 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 24 }}>
            <div className="skeleton" style={{ width: '100%', height: 38, borderRadius: 8, marginBottom: 16 }} />
            <div className="skeleton" style={{ width: '100%', height: 80, borderRadius: 8, marginBottom: 16 }} />
            <div className="skeleton" style={{ width: '100%', height: 42, borderRadius: 8 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

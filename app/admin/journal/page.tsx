import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { CSSProperties } from 'react';
import { requireAdmin } from '@/lib/requireAdmin';
import { JOURNAL_STATUSES, JOURNAL_STATUS_LABELS } from '@/lib/journal';
import { getAdminJournalPosts } from '@/lib/journalQueries';
import RedirectForm from './RedirectForm';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ status?: string }> };

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  published: { bg: '#dcfce7', text: '#065f46' },
  scheduled: { bg: '#e0e7ff', text: '#3730a3' },
  approved: { bg: '#d1fae5', text: '#065f46' },
  review: { bg: '#fef3c7', text: '#92400e' },
  draft: { bg: '#f1f5f9', text: '#475569' },
  idea: { bg: '#f1f5f9', text: '#94a3b8' },
  outline: { bg: '#f1f5f9', text: '#94a3b8' },
  archived: { bg: '#f3f4f6', text: '#6b7280' },
};

const th: CSSProperties = { textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#8a9a90', letterSpacing: '.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' };
const td: CSSProperties = { padding: '14px 16px', fontSize: 13, color: '#4a5e52', verticalAlign: 'middle' };

export default async function AdminJournalPage({ searchParams }: Props) {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const { status } = await searchParams;
  const posts = await getAdminJournalPosts();
  const active = status && JOURNAL_STATUSES.includes(status as typeof JOURNAL_STATUSES[number]) ? status : 'all';
  const filtered = active === 'all' ? posts : posts.filter((post) => post.status === active);
  const published = posts.filter((p) => p.status === 'published').length;
  const inWorkflow = posts.filter((p) => ['draft', 'review', 'approved', 'scheduled'].includes(p.status)).length;

  return (
    <div style={{ maxWidth: 1180 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.14em', color: '#1f7a43' }}>EDITORIAL</div>
          <h1 style={{ margin: '6px 0 4px', fontSize: 28, color: '#15241c' }}>Journal</h1>
          <p style={{ margin: 0, fontSize: 14, color: '#6b7d71' }}>{published} published · {inWorkflow} in workflow · {posts.length} total articles</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/admin/journal/analytics" style={{ padding: '11px 16px', borderRadius: 10, border: '1px solid #e1e8e3', color: '#245238', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>Analytics</Link>
          <Link href="/admin/journal/calendar" style={{ padding: '11px 16px', borderRadius: 10, border: '1px solid #e1e8e3', color: '#245238', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>Calendar</Link>
          <Link href="/admin/journal/new" style={{ padding: '11px 18px', borderRadius: 10, background: '#1f7a43', color: '#fff', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>New article</Link>
        </div>
      </div>

      <nav style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        <Link href="/admin/journal" style={filterStyle(active === 'all')}>All</Link>
        {JOURNAL_STATUSES.map((s) => (
          <Link key={s} href={`/admin/journal?status=${s}`} style={filterStyle(active === s)}>{JOURNAL_STATUS_LABELS[s]}</Link>
        ))}
      </nav>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={th}>Article</th><th style={th}>Status</th><th style={th}>Category</th>
            <th style={th}>Updated</th><th style={th}>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.length ? filtered.map((post) => {
              const colors = STATUS_COLORS[post.status] ?? { bg: '#f1f5f9', text: '#475569' };
              return (
                <tr key={post.id} style={{ borderTop: '1px solid #eef2ef' }}>
                  <td style={td}>
                    <strong style={{ color: '#15241c', display: 'block' }}>{post.title}</strong>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>/journal/{post.slug}</span>
                  </td>
                  <td style={td}><span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 20, background: colors.bg, color: colors.text, fontWeight: 700, fontSize: 11 }}>{JOURNAL_STATUS_LABELS[post.status as keyof typeof JOURNAL_STATUS_LABELS] ?? post.status}</span></td>
                  <td style={td}>{post.categorySlug}</td>
                  <td style={td}>{new Date(post.updatedAt).toLocaleDateString('en-NG')}</td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <Link href={`/admin/journal/${post.id}`} style={{ color: '#1f7a43', fontWeight: 700 }}>Edit</Link>
                      <Link href={`/admin/journal/preview/${post.id}`} style={{ color: '#1f7a43', fontWeight: 700 }}>Preview</Link>
                      {post.status === 'published' ? <Link href={`/journal/${post.slug}`} target="_blank" style={{ color: '#1f7a43', fontWeight: 700 }}>Live ↗</Link> : null}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan={5} style={{ ...td, textAlign: 'center', padding: 32 }}>No articles in this status.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 20, marginTop: 24, maxWidth: 620 }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 6 }}>SLUG REDIRECTS</div>
        <p style={{ fontSize: 13, color: '#6b7d71', margin: '0 0 14px' }}>When a published slug changes, a 301 is created automatically. Add one manually here if needed.</p>
        <RedirectForm />
      </div>
    </div>
  );
}

function filterStyle(active: boolean): CSSProperties {
  return {
    padding: '8px 13px', borderRadius: 20, fontSize: 12, fontWeight: 700, textDecoration: 'none',
    background: active ? '#1f7a43' : '#fff', color: active ? '#fff' : '#5a6b61',
    border: '1px solid ' + (active ? '#1f7a43' : '#e1e8e3'),
  };
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { CSSProperties } from 'react';
import { requireAdmin } from '@/lib/requireAdmin';
import { getAdminJournalPosts, type JournalPost } from '@/lib/journalQueries';
import { JOURNAL_STATUS_LABELS } from '@/lib/journal';

export const dynamic = 'force-dynamic';

const card: CSSProperties = { background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 20 };
const muted: CSSProperties = { fontSize: 13, color: '#6b7d71' };

export default async function JournalCalendarPage() {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const posts = await getAdminJournalPosts();
  type CalendarEntry = { post: JournalPost; date: Date };
  const dated: CalendarEntry[] = posts
    .map((post) => ({
      post,
      date: post.status === 'scheduled' ? post.scheduledFor : post.status === 'published' ? post.publishedAt : post.lastModifiedAt,
    }))
    .filter((entry): entry is CalendarEntry => Boolean(entry.date))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const groups = new Map<string, typeof dated>();
  for (const entry of dated) {
    const key = entry.date.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }

  const scheduled = posts.filter((p) => p.status === 'scheduled').length;

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ marginBottom: 22 }}>
        <Link href="/admin/journal" style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>← Journal</Link>
        <h1 style={{ margin: '10px 0 4px', fontSize: 27, color: '#15241c' }}>Editorial calendar</h1>
        <p style={{ margin: 0, ...muted }}>{scheduled} scheduled article{scheduled === 1 ? '' : 's'} · {dated.length} dated items</p>
      </div>

      {groups.size ? [...groups.entries()].map(([label, entries]) => (
        <section key={label} style={{ ...card, marginBottom: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>{label.toUpperCase()}</div>
          <div style={{ display: 'grid', gap: 10 }}>
            {entries.map(({ post, date }) => (
              <Link
                key={post.id}
                href={`/admin/journal/${post.id}`}
                style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '12px 14px', borderRadius: 10, border: '1px solid #eef2ef', textDecoration: 'none', color: 'inherit' }}
              >
                <div style={{ minWidth: 76, textAlign: 'center', color: '#245238' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{date.getDate()}</div>
                  <div style={{ fontSize: 11, color: '#8a9a90', marginTop: 2 }}>{date.toLocaleDateString('en-NG', { weekday: 'short' })}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: 14, color: '#15241c', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{post.title}</strong>
                  <div style={{ fontSize: 12, color: '#8a9a90', marginTop: 3 }}>/journal/{post.slug}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 10px', borderRadius: 20, background: post.status === 'scheduled' ? '#e0e7ff' : '#dcfce7', color: post.status === 'scheduled' ? '#3730a3' : '#065f46' }}>
                  {JOURNAL_STATUS_LABELS[post.status as keyof typeof JOURNAL_STATUS_LABELS] ?? post.status}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )) : (
        <div style={card}>
          <p style={{ margin: 0, ...muted }}>No dated articles yet. Save an article with Scheduled status to place it on the calendar.</p>
        </div>
      )}
    </div>
  );
}

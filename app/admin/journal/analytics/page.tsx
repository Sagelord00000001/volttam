import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { CSSProperties } from 'react';
import { requireAdmin } from '@/lib/requireAdmin';
import { getJournalAnalytics } from '@/lib/journalQueries';

export const dynamic = 'force-dynamic';

const card: CSSProperties = { background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 20 };
const th: CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: '#8a9a90', letterSpacing: '.08em', textTransform: 'uppercase' };
const td: CSSProperties = { padding: '12px', fontSize: 13, color: '#4a5e52', borderTop: '1px solid #eef2ef' };

const CTA_EVENTS = new Set([
  'journal_cta_click', 'journal_quote_click', 'journal_calculator_click',
  'journal_property_click', 'journal_whatsapp_click',
]);

export default async function JournalAnalyticsPage() {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const { events, leads } = await getJournalAnalytics();
  const sum = (predicate: (type: string) => boolean) =>
    events.filter((event) => predicate(event.eventType)).reduce((total, event) => total + event.total, 0);

  const views = sum((type) => type === 'view_article');
  const engaged = sum((type) => type === 'article_engaged');
  const scrolls = sum((type) => type === 'article_scroll');
  const ctaClicks = sum((type) => CTA_EVENTS.has(type));
  const shares = sum((type) => type === 'journal_share');

  const byArticle = new Map<string, number>();
  for (const event of events) {
    byArticle.set(event.articleSlug, (byArticle.get(event.articleSlug) ?? 0) + event.total);
  }
  const topArticles = [...byArticle.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  const metrics = [
    { label: 'Article views', value: views, note: 'Durable journal events' },
    { label: 'Engaged reads', value: engaged, note: '20+ seconds on page' },
    { label: 'Scroll signals', value: scrolls, note: '25/50/75/100% marks' },
    { label: 'CTA clicks', value: ctaClicks, note: 'Quote, calculator, property, contact' },
    { label: 'Shares', value: shares, note: 'Copy and social networks' },
    { label: 'Journal leads', value: leads.length, note: 'Enquiries with article attribution' },
  ];

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ marginBottom: 22 }}>
        <Link href="/admin/journal" style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>← Journal</Link>
        <h1 style={{ margin: '10px 0 4px', fontSize: 27, color: '#15241c' }}>Journal analytics</h1>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7d71' }}>First-party reading and conversion signals. GTM/GA4 remains the system of record for marketing attribution.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, marginBottom: 18 }}>
        {metrics.map((metric) => (
          <div key={metric.label} style={card}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.1em', color: '#8a9a90', textTransform: 'uppercase' }}>{metric.label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: '#15241c', margin: '8px 0 2px' }}>{metric.value.toLocaleString('en-NG')}</div>
            <div style={{ fontSize: 11, color: '#8a9a90' }}>{metric.note}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18, alignItems: 'start' }}>
        <section style={card}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>TOP ARTICLES BY EVENTS</div>
          {topArticles.length ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {topArticles.map(([slug, total], index) => (
                <div key={slug} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
                  <span style={{ color: '#4a5e52' }}>{index + 1}. /journal/{slug}</span>
                  <strong style={{ color: '#15241c' }}>{total.toLocaleString('en-NG')}</strong>
                </div>
              ))}
            </div>
          ) : <p style={{ fontSize: 13, color: '#8a9a90' }}>No journal events recorded yet.</p>}
        </section>

        <section style={card}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>EVENT BREAKDOWN</div>
          {events.length ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><th style={th}>Article</th><th style={th}>Event</th><th style={th}>Total</th></tr></thead>
              <tbody>
                {events.slice(0, 12).map((event, index) => (
                  <tr key={`${event.articleSlug}-${event.eventType}-${index}`}>
                    <td style={td}>{event.articleSlug}</td>
                    <td style={td}>{event.eventType}</td>
                    <td style={td}><strong>{event.total}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p style={{ fontSize: 13, color: '#8a9a90' }}>No events yet.</p>}
        </section>
      </div>

      <section style={{ ...card, marginTop: 18, overflowX: 'auto' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>RECENT JOURNAL LEADS</div>
        {leads.length ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={th}>Date</th><th style={th}>Name</th><th style={th}>Article</th>
              <th style={th}>Type</th><th style={th}>Status</th>
            </tr></thead>
            <tbody>
              {leads.slice(0, 25).map((lead, index) => (
                <tr key={`${lead.name}-${index}`}>
                  <td style={td}>{lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-NG') : '—'}</td>
                  <td style={td}>{lead.name}</td>
                  <td style={td}>{lead.articleSlug ? <Link href={`/journal/${lead.articleSlug}`} style={{ color: '#1f7a43' }}>{lead.articleSlug}</Link> : '—'}</td>
                  <td style={td}>{lead.enquiryType}</td>
                  <td style={td}>{lead.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p style={{ fontSize: 13, color: '#8a9a90' }}>No attributed enquiries yet.</p>}
      </section>
    </div>
  );
}

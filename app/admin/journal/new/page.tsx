import Link from 'next/link';
import { redirect } from 'next/navigation';
import JournalEditorForm from '../_form';
import { requireAdmin } from '@/lib/requireAdmin';
import { getJournalAuthors, getJournalCategories, getJournalTags } from '@/lib/journalQueries';
import { getPaintProducts, getPublishedProperties } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function NewJournalArticlePage() {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const [authors, categories, tags, products, properties] = await Promise.all([
    getJournalAuthors(),
    getJournalCategories(),
    getJournalTags(),
    getPaintProducts(),
    getPublishedProperties(),
  ]);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link href="/admin/journal" style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>← Journal</Link>
        <h1 style={{ margin: '10px 0 4px', fontSize: 26, color: '#15241c' }}>New article</h1>
        <p style={{ margin: 0, fontSize: 14, color: '#6b7d71' }}>Drafts stay private. Publication is gated by the editorial workflow and guardrails.</p>
      </div>
      <JournalEditorForm
        authors={authors}
        categories={categories}
        tags={tags}
        products={products.map((p) => ({ productId: p.productId, name: p.name }))}
        properties={properties.map((p) => ({ slug: p.slug, name: p.name }))}
      />
    </div>
  );
}

import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import JournalEditorForm from '../_form';
import { requireAdmin } from '@/lib/requireAdmin';
import { getJournalAuthors, getJournalCategories, getJournalPostById, getJournalTags } from '@/lib/journalQueries';
import { getPaintProducts, getPublishedProperties } from '@/lib/queries';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function EditJournalArticlePage({ params }: Props) {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) notFound();

  const [post, authors, categories, tags, products, properties] = await Promise.all([
    getJournalPostById(id),
    getJournalAuthors(),
    getJournalCategories(),
    getJournalTags(),
    getPaintProducts(),
    getPublishedProperties(),
  ]);
  if (!post) notFound();

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link href="/admin/journal" style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>← Journal</Link>
        <h1 style={{ margin: '10px 0 4px', fontSize: 26, color: '#15241c' }}>Edit article</h1>
        <p style={{ margin: 0, fontSize: 14, color: '#6b7d71' }}>{post.title}</p>
      </div>
      <JournalEditorForm
        post={post}
        authors={authors}
        categories={categories}
        tags={tags}
        products={products.map((p) => ({ productId: p.productId, name: p.name }))}
        properties={properties.map((p) => ({ slug: p.slug, name: p.name }))}
      />
    </div>
  );
}

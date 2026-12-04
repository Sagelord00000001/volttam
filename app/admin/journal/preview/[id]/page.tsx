import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import '@/app/journal/journal.css';
import JournalArticleBody from '@/app/components/journal/JournalArticleBody';
import { requireAdmin } from '@/lib/requireAdmin';
import { checkPublishReadiness } from '@/lib/journal';
import { getJournalPostById } from '@/lib/journalQueries';
import { getPaintProducts, getPublishedProperties } from '@/lib/queries';
import { JOURNAL_STATUS_LABELS } from '@/lib/journal';
import { categoryLabel, getJournalTaxonomy } from '@/lib/journalView';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function JournalPreviewPage({ params }: Props) {
  try { await requireAdmin(); } catch { redirect('/admin/login'); }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) notFound();

  const [post, taxonomy, products, properties] = await Promise.all([
    getJournalPostById(id),
    getJournalTaxonomy(),
    getPaintProducts(),
    getPublishedProperties(),
  ]);
  if (!post) notFound();

  const readiness = checkPublishReadiness(post);
  const author = taxonomy.authors.get(post.authorSlug);

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <Link href={`/admin/journal/${post.id}`} style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>← Back to editor</Link>
          <h1 style={{ margin: '8px 0 0', fontSize: 24, color: '#15241c' }}>Preview · {JOURNAL_STATUS_LABELS[post.status as keyof typeof JOURNAL_STATUS_LABELS] ?? post.status}</h1>
        </div>
        <div style={{ fontSize: 13, padding: '10px 14px', borderRadius: 10, background: readiness.ready ? '#e8f7ed' : '#fff7e6', color: readiness.ready ? '#165c32' : '#8a6200' }}>
          {readiness.ready ? 'Publish guardrails passed' : `${readiness.errors.length} guardrail issue(s)`}
        </div>
      </div>

      {readiness.errors.length ? (
        <ul style={{ fontSize: 13, color: '#a32b22', marginBottom: 18 }}>
          {readiness.errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      ) : null}

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: '0 0 32px' }}>
        <nav className="j-shell j-breadcrumbs" aria-label="Breadcrumb">
          <span>Admin</span><span>/</span><span>Journal</span><span>/</span><span aria-current="page">Preview</span>
        </nav>

        <header className="j-shell j-article-head">
          <div className="j-eyebrow">PREVIEW · {categoryLabel(post.categorySlug, taxonomy)}</div>
          <h1>{post.title}</h1>
          <p className="j-article-intro">{post.excerpt}</p>
          <div className="j-article-meta">
            <span>By {author?.name || post.authorSlug}</span>
            <span>{post.status}</span>
            {post.scheduledFor ? <span>Scheduled {new Date(post.scheduledFor).toLocaleString('en-NG')}</span> : null}
          </div>
        </header>

        <div className="j-shell">
          <div className="j-article-hero" style={{ position: 'relative', width: '100%', aspectRatio: '16 / 8', borderRadius: 18, overflow: 'hidden', background: 'var(--surface)' }}>
            <Image src={post.featuredImage} alt={post.featuredImageAlt} fill sizes="(max-width: 767px) 100vw, 1080px" />
          </div>
          <div style={{ maxWidth: 760, margin: '32px auto 0' }}>
            <JournalArticleBody
              blocks={post.body}
              articleSlug={post.slug}
              products={products.map((p) => ({ productId: p.productId, name: p.name, desc: p.desc, price: p.price, img: p.img }))}
              properties={properties.map((p) => ({ slug: p.slug, name: p.name, location: p.location, statusLabel: p.statusLabel, priceShort: p.priceShort, img: p.img }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

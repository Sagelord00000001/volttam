'use client';

import { useActionState, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  buildDistributionPackage,
  JOURNAL_STATUSES,
  JOURNAL_STATUS_LABELS,
  type JournalBlock,
} from '@/lib/journal';
import type { JournalAiDraft } from '@/lib/journalAi';
import type {
  JournalAuthor,
  JournalCategory,
  JournalPost,
  JournalTag,
} from '@/lib/journalQueries';
import { absoluteUrl } from '@/lib/site';
import { saveJournalPost, type JournalActionState } from './actions';

type Props = {
  post?: JournalPost;
  authors: JournalAuthor[];
  categories: JournalCategory[];
  tags: JournalTag[];
  products: { productId: string; name: string }[];
  properties: { slug: string; name: string }[];
};

type EditorBlock = { key: string; data: JournalBlock };

type DistributionState = {
  summary: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  x: string;
  whatsapp: string;
  reelConcepts: string;
};

const BLOCK_TYPES: JournalBlock['type'][] = [
  'paragraph', 'heading', 'list', 'quote', 'image', 'table',
  'callout', 'cta', 'product', 'property', 'faq', 'toc',
];

const inputStyle: CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 8,
  border: '1px solid #dbe4dd', fontSize: 14, boxSizing: 'border-box',
  color: '#15241c', background: '#fff', fontFamily: 'var(--font-jakarta)',
};
const labelStyle: CSSProperties = { display: 'block', fontSize: 12, fontWeight: 700, color: '#3d5146', marginBottom: 5 };
const cardStyle: CSSProperties = { background: '#fff', borderRadius: 12, border: '1px solid #e8ede9', padding: 22, marginBottom: 20 };
const btnStyle: CSSProperties = {
  padding: '9px 14px', borderRadius: 8, border: '1px solid #dbe4dd', background: '#fff',
  color: '#245238', fontWeight: 700, fontSize: 12, cursor: 'pointer',
};
const primaryBtn: CSSProperties = { ...btnStyle, background: '#1f7a43', borderColor: '#1f7a43', color: '#fff' };

function keyFor(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function defaultBlock(type: JournalBlock['type']): JournalBlock {
  switch (type) {
    case 'heading': return { type: 'heading', level: 2, text: '' };
    case 'list': return { type: 'list', ordered: false, items: [''] };
    case 'quote': return { type: 'quote', text: '', attribution: '' };
    case 'image': return { type: 'image', src: '', alt: '', caption: '' };
    case 'table': return { type: 'table', headers: ['Option', 'Note'], rows: [['', '']] };
    case 'callout': return { type: 'callout', tone: 'note', title: '', text: '' };
    case 'cta': return { type: 'cta', label: '', href: '/contact', variant: 'primary', note: '' };
    case 'product': return { type: 'product', productId: 'emulsion', note: '' };
    case 'property': return { type: 'property', slug: '', note: '' };
    case 'faq': return { type: 'faq', items: [{ question: '', answer: '' }] };
    case 'toc': return { type: 'toc' };
    default: return { type: 'paragraph', text: '' };
  }
}

function initialDistribution(post?: JournalPost): DistributionState {
  const title = post?.title || '';
  const excerpt = post?.excerpt || '';
  const generated = buildDistributionPackage({
    title,
    excerpt,
    url: absoluteUrl(`/journal/${post?.slug || 'new-article'}`),
    focusKeyword: post?.focusKeyword || '',
  });
  const raw = post?.distribution as Record<string, unknown> | null;
  const concepts = Array.isArray(raw?.reelConcepts)
    ? raw.reelConcepts.filter((v): v is string => typeof v === 'string').join('\n')
    : generated.reelConcepts.join('\n');
  return {
    summary: String(raw?.summary ?? generated.summary),
    facebook: String(raw?.facebook ?? generated.facebook),
    instagram: String(raw?.instagram ?? generated.instagram),
    linkedin: String(raw?.linkedin ?? generated.linkedin),
    x: String(raw?.x ?? generated.x),
    whatsapp: String(raw?.whatsapp ?? generated.whatsapp),
    reelConcepts: concepts,
  };
}

const initialState: JournalActionState = { ok: false, message: '' };

export default function JournalEditorForm({
  post,
  authors,
  categories,
  tags,
  products,
  properties,
}: Props) {
  const [state, formAction, pending] = useActionState(saveJournalPost, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const initialBlocks: JournalBlock[] = post?.body.length ? post.body : [{ type: 'paragraph', text: '' }];
  const [blocks, setBlocks] = useState<EditorBlock[]>(
    initialBlocks.map((data) => ({ key: keyFor(), data })),
  );
  const [distribution, setDistribution] = useState<DistributionState>(() => initialDistribution(post));
  const [title, setTitle] = useState(post?.title || '');
  const [excerpt, setExcerpt] = useState(post?.excerpt || '');
  const [seoDescription, setSeoDescription] = useState(post?.seoDescription || '');
  const [aiDraft, setAiDraft] = useState<JournalAiDraft | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  function patch(index: number, changes: Record<string, unknown>) {
    setBlocks((current) => current.map((block, i) =>
      i === index ? { ...block, data: { ...block.data, ...changes } as JournalBlock } : block,
    ));
  }

  function addBlock(type: JournalBlock['type']) {
    setBlocks((current) => [...current, { key: keyFor(), data: defaultBlock(type) }]);
  }

  function removeBlock(index: number) {
    setBlocks((current) => current.length === 1
      ? [{ key: keyFor(), data: defaultBlock('paragraph') }]
      : current.filter((_, i) => i !== index));
  }

  function move(index: number, direction: -1 | 1) {
    setBlocks((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function distributionJson(): string {
    return JSON.stringify({
      ...distribution,
      reelConcepts: distribution.reelConcepts.split('\n').map((v) => v.trim()).filter(Boolean),
    });
  }

  function regenerateDistribution() {
    const form = formRef.current;
    const data = form ? new FormData(form) : null;
    const nextTitle = String(data?.get('title') ?? title);
    const nextExcerpt = String(data?.get('excerpt') ?? excerpt);
    const slug = String(data?.get('slug') ?? post?.slug ?? 'new-article');
    const focus = String(data?.get('focusKeyword') ?? '');
    const pkg = buildDistributionPackage({
      title: nextTitle,
      excerpt: nextExcerpt,
      url: absoluteUrl(`/journal/${slug}`),
      focusKeyword: focus,
    });
    setDistribution({
      ...pkg,
      reelConcepts: pkg.reelConcepts.join('\n'),
    });
  }

  async function requestDraft() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/journal/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.get('title'),
          excerpt: data.get('excerpt'),
          focusKeyword: data.get('focusKeyword'),
          relatedKeywords: String(data.get('relatedKeywords') || '').split(','),
          audience: data.get('audience'),
          tone: data.get('tone'),
          notes: data.get('notes'),
        }),
      });
      const body = (await res.json()) as { success?: boolean; draft?: JournalAiDraft; error?: string };
      if (!res.ok || !body.draft) throw new Error(body.error || 'Could not generate a draft.');
      setAiDraft(body.draft);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Draft unavailable.');
    } finally {
      setAiLoading(false);
    }
  }

  function applyHeadline(value: string) {
    setTitle(value);
    if (formRef.current) {
      const input = formRef.current.elements.namedItem('title') as HTMLInputElement | null;
      if (input) input.value = value;
    }
  }

  function applyMeta(value: string) {
    setSeoDescription(value);
    if (formRef.current) {
      const input = formRef.current.elements.namedItem('seoDescription') as HTMLTextAreaElement | null;
      if (input) input.value = value;
    }
  }

  function applyOutline() {
    if (!aiDraft?.outline.length) return;
    const additions: EditorBlock[] = [];
    for (const section of aiDraft.outline) {
      additions.push({ key: keyFor(), data: { type: 'heading', level: 2, text: section.heading } });
      additions.push({
        key: keyFor(),
        data: {
          type: 'list',
          ordered: false,
          items: section.points.length ? section.points : ['Add a practical point here.'],
        },
      });
    }
    setBlocks((current) => [...current, ...additions]);
  }

  function applyFaq() {
    if (!aiDraft?.faq.length) return;
    setBlocks((current) => [
      ...current,
      { key: keyFor(), data: { type: 'faq', items: aiDraft!.faq } },
    ]);
  }

  function renderFields(block: EditorBlock, index: number) {
    const data = block.data;
    const patchField = (changes: Record<string, unknown>) => patch(index, changes);

    switch (data.type) {
      case 'paragraph':
        return <textarea style={{ ...inputStyle, minHeight: 110 }} value={data.text} onChange={(e) => patchField({ text: e.target.value })} placeholder="Write plain prose. Use [label](/path) for links and **bold** for emphasis." />;
      case 'heading':
        return <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 10 }}>
          <select style={inputStyle} value={data.level} onChange={(e) => patchField({ level: Number(e.target.value) })}><option value={2}>H2</option><option value={3}>H3</option><option value={4}>H4</option></select>
          <input style={inputStyle} value={data.text} onChange={(e) => patchField({ text: e.target.value })} placeholder="Section heading" />
        </div>;
      case 'list':
        return <div>
          <label style={{ fontSize: 12, color: '#5a6b61' }}><input type="checkbox" checked={data.ordered} onChange={(e) => patchField({ ordered: e.target.checked })} /> Numbered list</label>
          <textarea style={{ ...inputStyle, minHeight: 90, marginTop: 8 }} value={data.items.join('\n')} onChange={(e) => patchField({ items: e.target.value.split('\n') })} placeholder="One item per line" />
        </div>;
      case 'quote':
        return <div style={{ display: 'grid', gap: 8 }}>
          <textarea style={{ ...inputStyle, minHeight: 80 }} value={data.text} onChange={(e) => patchField({ text: e.target.value })} />
          <input style={inputStyle} value={data.attribution || ''} onChange={(e) => patchField({ attribution: e.target.value })} placeholder="Attribution (optional)" />
        </div>;
      case 'image':
        return <div style={{ display: 'grid', gap: 8 }}>
          <input style={inputStyle} value={data.src} onChange={(e) => patchField({ src: e.target.value })} placeholder="/assets/... or Vercel Blob URL" />
          <input style={inputStyle} value={data.alt} onChange={(e) => patchField({ alt: e.target.value })} placeholder="Alt text (required)" />
          <input style={inputStyle} value={data.caption || ''} onChange={(e) => patchField({ caption: e.target.value })} placeholder="Caption (optional)" />
        </div>;
      case 'table':
        return <div style={{ display: 'grid', gap: 8 }}>
          <input style={inputStyle} value={data.headers.join(', ')} onChange={(e) => patchField({ headers: e.target.value.split(',').map((v) => v.trim()) })} placeholder="Column 1, Column 2" />
          <textarea style={{ ...inputStyle, minHeight: 90 }} value={data.rows.map((row) => row.join(' | ')).join('\n')} onChange={(e) => patchField({ rows: e.target.value.split('\n').filter(Boolean).map((line) => line.split('|').map((v) => v.trim())) })} placeholder="Cell | Cell (one row per line)" />
        </div>;
      case 'callout':
        return <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <select style={inputStyle} value={data.tone} onChange={(e) => patchField({ tone: e.target.value })}><option value="note">Note</option><option value="tip">Tip</option><option value="warning">Warning</option></select>
            <input style={inputStyle} value={data.title} onChange={(e) => patchField({ title: e.target.value })} placeholder="Callout title" />
          </div>
          <textarea style={{ ...inputStyle, minHeight: 70 }} value={data.text} onChange={(e) => patchField({ text: e.target.value })} />
        </div>;
      case 'cta':
        return <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <input style={inputStyle} value={data.label} onChange={(e) => patchField({ label: e.target.value })} placeholder="Button label" />
            <select style={inputStyle} value={data.variant} onChange={(e) => patchField({ variant: e.target.value })}><option value="primary">Primary</option><option value="secondary">Secondary</option></select>
          </div>
          <input style={inputStyle} value={data.href} onChange={(e) => patchField({ href: e.target.value })} placeholder="/contact, https://... or wa.me link" />
          <input style={inputStyle} value={data.note || ''} onChange={(e) => patchField({ note: e.target.value })} placeholder="Small note (optional)" />
        </div>;
      case 'product':
        return <div style={{ display: 'grid', gap: 8 }}>
          <select style={inputStyle} value={data.productId} onChange={(e) => patchField({ productId: e.target.value })}>
            {products.length ? products.map((product) => <option key={product.productId} value={product.productId}>{product.name}</option>) : <option value={data.productId}>{data.productId}</option>}
          </select>
          <input style={inputStyle} value={data.note || ''} onChange={(e) => patchField({ note: e.target.value })} placeholder="Why this product (optional)" />
        </div>;
      case 'property':
        return <div style={{ display: 'grid', gap: 8 }}>
          <select style={inputStyle} value={data.slug} onChange={(e) => patchField({ slug: e.target.value })}>
            <option value="">Select a property</option>
            {properties.map((property) => <option key={property.slug} value={property.slug}>{property.name}</option>)}
          </select>
          <input style={inputStyle} value={data.note || ''} onChange={(e) => patchField({ note: e.target.value })} placeholder="Why this property (optional)" />
        </div>;
      case 'faq':
        return <textarea style={{ ...inputStyle, minHeight: 100 }} value={data.items.map((item) => `${item.question} | ${item.answer}`).join('\n')} onChange={(e) => patchField({ items: e.target.value.split('\n').filter(Boolean).map((line) => { const [question, ...answer] = line.split('|'); return { question: question.trim(), answer: answer.join('|').trim() }; }) })} placeholder="Question | Answer (one per line)" />;
      case 'toc':
        return <div style={{ fontSize: 13, color: '#5a6b61' }}>Automatically lists the H2–H4 blocks in order.</div>;
      default:
        return null;
    }
  }

  return (
    <form ref={formRef} action={formAction} style={{ maxWidth: 1180 }}>
      <input type="hidden" name="id" value={post?.id ?? ''} />
      <input type="hidden" name="bodyJson" value={JSON.stringify(blocks.map((b) => b.data))} readOnly />
      <input type="hidden" name="distributionJson" value={distributionJson()} readOnly />
      <input type="hidden" name="aiDraftsJson" value={JSON.stringify(aiDraft ? { ...aiDraft } : {})} readOnly />

      {state.message ? (
        <div style={{ padding: 14, borderRadius: 10, marginBottom: 18, background: state.ok ? '#e8f7ed' : '#fff1f0', color: state.ok ? '#165c32' : '#a32b22', fontSize: 14 }}>
          <strong>{state.message}</strong>
          {state.errors?.length ? <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>{state.errors.map((e) => <li key={e}>{e}</li>)}</ul> : null}
          {state.warnings?.length ? <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: '#8a6200' }}>{state.warnings.map((w) => <li key={w}>{w}</li>)}</ul> : null}
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 20, alignItems: 'start' }}>
        <div>
          <section style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <div><div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43' }}>ARTICLE</div><h2 style={{ margin: '6px 0 0', fontSize: 20 }}>Core fields</h2></div>
              {post ? <Link href={`/journal/${post.slug}`} target="_blank" style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>View live ↗</Link> : null}
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              <div><label style={labelStyle}>Title</label><input style={inputStyle} name="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={labelStyle}>Slug</label><input style={inputStyle} name="slug" defaultValue={post?.slug ?? ''} placeholder="how-to-calculate-paint" required /></div>
                <div><label style={labelStyle}>Workflow status</label><select style={inputStyle} name="status" defaultValue={post?.status ?? 'draft'}>{JOURNAL_STATUSES.map((s) => <option key={s} value={s}>{JOURNAL_STATUS_LABELS[s]}</option>)}</select></div>
              </div>
              <div><label style={labelStyle}>Excerpt</label><textarea style={{ ...inputStyle, minHeight: 70 }} name="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} maxLength={1000} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div><label style={labelStyle}>Author</label><select style={inputStyle} name="authorSlug" defaultValue={post?.authorSlug ?? authors[0]?.slug}>{authors.map((a) => <option key={a.id} value={a.slug}>{a.name}</option>)}</select></div>
                <div><label style={labelStyle}>Category</label><select style={inputStyle} name="categorySlug" defaultValue={post?.categorySlug ?? categories[0]?.slug}>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></div>
                <div><label style={labelStyle}>Tags (comma separated)</label><input style={inputStyle} name="tags" defaultValue={post?.tags.join(', ') ?? ''} list="journal-tags" /><datalist id="journal-tags">{tags.map((t) => <option key={t.id} value={t.slug} />)}</datalist></div>
              </div>
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div><div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43' }}>BODY BLOCKS</div><h2 style={{ margin: '6px 0 0', fontSize: 20 }}>Editor</h2></div>
              <select style={{ ...inputStyle, width: 'auto' }} defaultValue="" onChange={(e) => { if (e.target.value) addBlock(e.target.value as JournalBlock['type']); e.target.value = ''; }}>
                <option value="">+ Add block…</option>
                {BLOCK_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {blocks.map((block, index) => (
                <div key={block.key} style={{ border: '1px solid #e3ebe5', borderRadius: 10, padding: 14, background: '#fbfcfb' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <strong style={{ fontSize: 12, color: '#245238', textTransform: 'uppercase', letterSpacing: '.08em' }}>{block.data.type}</strong>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" style={btnStyle} onClick={() => move(index, -1)} disabled={index === 0}>↑</button>
                      <button type="button" style={btnStyle} onClick={() => move(index, 1)} disabled={index === blocks.length - 1}>↓</button>
                      <button type="button" style={btnStyle} onClick={() => removeBlock(index)}>Remove</button>
                    </div>
                  </div>
                  {renderFields(block, index)}
                </div>
              ))}
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>AI DRAFT ASSISTANT (OPTIONAL)</div>
            <p style={{ fontSize: 13, color: '#5a6b61', marginTop: 0 }}>Suggestions only. Nothing is auto-published and the local fallback works without a provider.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div><label style={labelStyle}>Focus keyword</label><input style={inputStyle} name="focusKeyword" defaultValue={post?.focusKeyword ?? ''} /></div>
              <div><label style={labelStyle}>Related keywords</label><input style={inputStyle} name="relatedKeywords" defaultValue={post?.relatedKeywords.join(', ') ?? ''} /></div>
              <div><label style={labelStyle}>Audience</label><input style={inputStyle} name="audience" defaultValue="homeowners and project buyers in Lagos" /></div>
              <div><label style={labelStyle}>Tone</label><input style={inputStyle} name="tone" defaultValue="plain, practical and trustworthy" /></div>
            </div>
            <div style={{ marginTop: 10 }}><label style={labelStyle}>Editor notes</label><textarea style={{ ...inputStyle, minHeight: 70 }} name="notes" defaultValue={post?.reviewNotes ?? ''} /></div>
            <button type="button" style={{ ...primaryBtn, marginTop: 12 }} onClick={requestDraft} disabled={aiLoading}>{aiLoading ? 'Generating…' : 'Generate draft suggestions'}</button>
            {aiError ? <p style={{ color: '#a32b22', fontSize: 13 }}>{aiError}</p> : null}
            {aiDraft ? (
              <div style={{ marginTop: 14, padding: 14, border: '1px solid #e3ebe5', borderRadius: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Suggestions ({aiDraft.provider}{aiDraft.model ? ` · ${aiDraft.model}` : ''})</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {aiDraft.headlineOptions.map((option) => <button type="button" key={option} style={btnStyle} onClick={() => applyHeadline(option)}>Use: {option.slice(0, 48)}</button>)}
                </div>
                {aiDraft.metaDescription ? <button type="button" style={{ ...btnStyle, marginTop: 8 }} onClick={() => applyMeta(aiDraft.metaDescription)}>Apply meta description</button> : null}
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" style={btnStyle} onClick={applyOutline}>Add outline blocks</button>
                  <button type="button" style={btnStyle} onClick={applyFaq}>Add FAQ block</button>
                </div>
                {aiDraft.distributionCaption ? <p style={{ fontSize: 13, color: '#5a6b61', marginTop: 10 }}>{aiDraft.distributionCaption}</p> : null}
              </div>
            ) : null}
          </section>

          <section style={cardStyle}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>SOCIAL DISTRIBUTION PACKAGE</div>
            <button type="button" style={btnStyle} onClick={regenerateDistribution}>Regenerate from title &amp; excerpt</button>
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {(['summary', 'facebook', 'instagram', 'linkedin', 'x', 'whatsapp', 'reelConcepts'] as (keyof DistributionState)[]).map((key) => (
                <div key={key}>
                  <label style={labelStyle}>{key === 'reelConcepts' ? 'Reel concepts (one per line)' : key}</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: key === 'summary' || key === 'reelConcepts' ? 70 : 54 }}
                    value={distribution[key]}
                    onChange={(e) => setDistribution((current) => ({ ...current, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside style={{ position: 'sticky', top: 20 }}>
          <section style={cardStyle}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>PUBLISH</div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div><label style={labelStyle}>SEO title</label><input style={inputStyle} name="seoTitle" defaultValue={post?.seoTitle ?? ''} /></div>
              <div><label style={labelStyle}>SEO description</label><textarea style={{ ...inputStyle, minHeight: 80 }} name="seoDescription" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} /></div>
              <div><label style={labelStyle}>Scheduled for</label><input style={inputStyle} type="datetime-local" name="scheduledFor" defaultValue={post?.scheduledFor ? new Date(post.scheduledFor).toISOString().slice(0, 16) : ''} /></div>
              <div><label style={labelStyle}>Canonical URL (optional)</label><input style={inputStyle} name="canonicalUrl" defaultValue={post?.canonicalUrl ?? ''} /></div>
              <div><label style={labelStyle}>OG image (optional)</label><input style={inputStyle} name="ogImage" defaultValue={post?.ogImage ?? ''} /></div>
              <div><label style={labelStyle}>Primary CTA</label><input style={inputStyle} name="primaryCtaLabel" defaultValue={post?.primaryCta?.label ?? ''} placeholder="Label" /><input style={{ ...inputStyle, marginTop: 6 }} name="primaryCtaHref" defaultValue={post?.primaryCta?.href ?? ''} placeholder="/contact" /></div>
              <div><label style={labelStyle}>Secondary CTA</label><input style={inputStyle} name="secondaryCtaLabel" defaultValue={post?.secondaryCta?.label ?? ''} placeholder="Label" /><input style={{ ...inputStyle, marginTop: 6 }} name="secondaryCtaHref" defaultValue={post?.secondaryCta?.href ?? ''} placeholder="/paint" /></div>
              <div><label style={labelStyle}>Related products</label><input style={inputStyle} name="relatedProducts" defaultValue={post?.relatedProducts.join(', ') ?? ''} placeholder="emulsion, matt" /></div>
              <div><label style={labelStyle}>Related properties</label><input style={inputStyle} name="relatedProperties" defaultValue={post?.relatedProperties.join(', ') ?? ''} /></div>
              <label style={{ display: 'flex', gap: 8, fontSize: 13 }}><input type="checkbox" name="featured" defaultChecked={post?.featured ?? false} /> Feature this article</label>
              <label style={{ display: 'flex', gap: 8, fontSize: 13, color: '#8a6200' }}><input type="checkbox" name="guardrailOverride" /> Override guardrails (audit logged)</label>
              <button type="submit" style={{ ...primaryBtn, padding: '13px 18px', fontSize: 14 }} disabled={pending}>{pending ? 'Saving…' : 'Save article'}</button>
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 14 }}>FEATURED IMAGE</div>
            {post?.featuredImage ? <Image src={post.featuredImage} alt="" width={320} height={160} style={{ width: '100%', height: 'auto', borderRadius: 10, marginBottom: 10 }} /> : null}
            <input type="hidden" name="featuredImage" value={post?.featuredImage ?? ''} />
            <input style={inputStyle} type="file" name="imgFile" accept="image/jpeg,image/png,image/webp,image/avif" />
            <div style={{ marginTop: 10 }}><label style={labelStyle}>Alt text</label><input style={inputStyle} name="featuredImageAlt" defaultValue={post?.featuredImageAlt ?? ''} required /></div>
          </section>

          {post ? (
            <section style={cardStyle}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.12em', color: '#1f7a43', marginBottom: 10 }}>HISTORY</div>
              <Link href={`/admin/journal/preview/${post.id}`} style={{ fontSize: 13, color: '#1f7a43', fontWeight: 700 }}>Open preview ↗</Link>
              <div style={{ fontSize: 12, color: '#5a6b61', marginTop: 8 }}>Last updated {new Date(post.updatedAt).toLocaleString('en-NG')}</div>
            </section>
          ) : null}
        </aside>
      </div>
    </form>
  );
}

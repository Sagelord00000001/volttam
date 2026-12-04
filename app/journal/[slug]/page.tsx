import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import JsonLd from "@/app/components/JsonLd";
import JournalArticleBody from "@/app/components/journal/JournalArticleBody";
import JournalEnquiryForm from "@/app/components/journal/JournalEnquiryForm";
import JournalShareButtons from "@/app/components/journal/JournalShareButtons";
import JournalTracker from "@/app/components/journal/JournalTracker";
import JournalTrackedLink from "@/app/components/journal/JournalTrackedLink";
import NewsletterSection from "@/app/components/NewsletterSection";
import { safeHref } from "@/lib/journal";
import {
  getJournalRedirect,
  getPublicJournalPostBySlug,
  getPublishedJournalPosts,
} from "@/lib/journalQueries";
import { getPaintProducts, getPublishedProperties } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import {
  articlePath,
  authorFor,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  categoryLabel,
  formatJournalDate,
  getJournalTaxonomy,
  readingTimeFor,
  tocFor,
} from "@/lib/journalView";
import JournalCard from "@/app/components/journal/JournalCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicJournalPostBySlug(slug);
  if (!post) {
    const redirectTo = await getJournalRedirect(slug);
    if (redirectTo && safeHref(`/journal/${redirectTo}`)) {
      redirect(`/journal/${redirectTo}`);
    }
    notFound();
  }

  const image = post.ogImage || post.twitterImage || post.featuredImage;
  return pageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: articlePath(post.slug),
    ogImage: image,
    ogType: "article",
  });
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublicJournalPostBySlug(slug);

  if (!post) {
    const redirectTo = await getJournalRedirect(slug);
    if (redirectTo && safeHref(`/journal/${redirectTo}`)) redirect(`/journal/${redirectTo}`);
    notFound();
  }

  const [taxonomy, allPosts, products, properties] = await Promise.all([
    getJournalTaxonomy(),
    getPublishedJournalPosts(100),
    getPaintProducts(),
    getPublishedProperties(),
  ]);

  const author = authorFor(post, taxonomy);
  const category = categoryLabel(post.categorySlug, taxonomy);
  const toc = tocFor(post);
  const reading = readingTimeFor(post);
  const published = formatJournalDate(post.publishedAt ?? post.createdAt);
  const modified = formatJournalDate(post.lastModifiedAt ?? post.updatedAt);

  const propertyIntent =
    post.categorySlug.includes("property") ||
    post.tags.some((tag) => ["property-buying", "lagos"].includes(tag));
  const paintIntent =
    !propertyIntent &&
    (post.categorySlug.includes("paint") ||
      post.tags.some((tag) => ["paint-quantity", "interior-finishes", "bulk-orders", "finishing"].includes(tag)));
  const intent = propertyIntent ? "property" : paintIntent ? "paint" : "general";

  const selectedProducts = post.relatedProducts.length
    ? products.filter((p) => post.relatedProducts.includes(p.productId))
    : paintIntent
      ? products.slice(0, 3)
      : [];
  const selectedProperties = post.relatedProperties.length
    ? properties.filter((p) => post.relatedProperties.includes(p.slug))
    : propertyIntent
      ? properties.slice(0, 2)
      : [];

  const related = allPosts
    .filter((p) => p.categorySlug === post.categorySlug && p.id !== post.id)
    .slice(0, 3);

  const primaryHref = safeHref(post.primaryCta?.href);
  const secondaryHref = safeHref(post.secondaryCta?.href);
  const faqSchema = buildFaqSchema(post);

  return (
    <>
      <JournalTracker articleSlug={post.slug} />
      <JsonLd data={buildArticleSchema(post, taxonomy)} />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}
      <JsonLd data={buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Journal", path: "/journal" },
        { name: category, path: `/journal/category/${post.categorySlug}` },
        { name: post.title, path: articlePath(post.slug) },
      ])} />

      <nav className="j-shell j-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span>
        <Link href="/journal">Journal</Link><span>/</span>
        <Link href={`/journal/category/${post.categorySlug}`}>{category}</Link><span>/</span>
        <span aria-current="page">{post.title}</span>
      </nav>

      <header className="j-shell j-article-head">
        <div className="j-eyebrow">{category}</div>
        <h1>{post.title}</h1>
        <p className="j-article-intro">{post.excerpt}</p>
        <div className="j-article-meta">
          {author ? (
            <span>
              By <Link href={`/journal/author/${author.slug}`}>{author.name}</Link>
            </span>
          ) : (
            <span>By Volttam Editorial</span>
          )}
          <span>Published {published}</span>
          {modified && modified !== published ? <span>Updated {modified}</span> : null}
          <span>{reading} min read</span>
        </div>
      </header>

      <div className="j-shell">
        <div className="j-article-hero">
          <Image
            src={post.featuredImage || "/assets/building-hero.jpg"}
            alt={post.featuredImageAlt || post.title}
            fill
            priority
            sizes="(max-width: 767px) 100vw, 1240px"
          />
        </div>
      </div>

      <article className="j-shell j-article-layout">
        <aside className="j-aside j-toc-aside" aria-label="Table of contents">
          <div className="j-toc-title">ON THIS PAGE</div>
          <div className="j-toc">
            {toc.length ? (
              toc.map((item) => (
                <a key={item.id} href={`#${item.id}`} data-level={item.level}>{item.text}</a>
              ))
            ) : (
              <span style={{ fontSize: 13, color: "var(--muted)" }}>Short guide — no sections.</span>
            )}
          </div>
          <div style={{ marginTop: 24 }}>
            <JournalShareButtons title={post.title} slug={post.slug} />
          </div>
        </aside>

        <JournalArticleBody
          blocks={post.body}
          articleSlug={post.slug}
          products={selectedProducts.map((p) => ({
            productId: p.productId,
            name: p.name,
            desc: p.desc,
            price: p.price,
            img: p.img,
          }))}
          properties={selectedProperties.map((p) => ({
            slug: p.slug,
            name: p.name,
            location: p.location,
            statusLabel: p.statusLabel,
            priceShort: p.priceShort,
            img: p.img,
          }))}
        />

        <aside className="j-aside j-side-aside" aria-label="Next steps">
          <div className="j-side-card">
            <div className="j-eyebrow">NEXT STEP</div>
            <h3>Ready when you are.</h3>
            <p>Use the Volttam links in this guide, or tell us what you need and we will point you in the right direction.</p>
            {primaryHref ? (
              <JournalTrackedLink
                href={primaryHref}
                articleSlug={post.slug}
                eventName="journal_cta_click"
                metadata={{ label: post.primaryCta?.label || "Primary CTA", position: "sidebar" }}
                className="j-button"
                variant="primary"
              >
                {post.primaryCta?.label || "Learn more"}
              </JournalTrackedLink>
            ) : null}
            {secondaryHref ? (
              <JournalTrackedLink
                href={secondaryHref}
                articleSlug={post.slug}
                eventName="journal_cta_click"
                metadata={{ label: post.secondaryCta?.label || "Secondary CTA", position: "sidebar" }}
                className="j-button"
                variant="secondary"
              >
                {post.secondaryCta?.label || "Ask a question"}
              </JournalTrackedLink>
            ) : null}
          </div>

          <JournalEnquiryForm
            articleSlug={post.slug}
            intent={intent}
            products={selectedProducts.map((p) => ({ productId: p.productId, name: p.name }))}
            properties={selectedProperties.map((p) => ({ slug: p.slug, name: p.name }))}
          />

          {selectedProperties.length ? (
            <div className="j-side-card">
              <div className="j-eyebrow">RELATED PROPERTY</div>
              {selectedProperties.map((property) => (
                <JournalTrackedLink
                  key={property.id}
                  href={`/properties/${property.slug}`}
                  articleSlug={post.slug}
                  eventName="journal_property_click"
                  metadata={{ property: property.slug, position: "sidebar" }}
                  style={{ display: "block", marginTop: 10, fontWeight: 700, color: "var(--ink)", textDecoration: "none" }}
                >
                  {property.name} →
                </JournalTrackedLink>
              ))}
            </div>
          ) : null}
        </aside>
      </article>

      {post.tags.length ? (
        <div className="j-shell" style={{ paddingBottom: 24 }}>
          <div className="j-filter-bar">
            {post.tags.map((tag) => (
              <Link key={tag} href={`/journal/tag/${tag}`} className="j-tag">#{tag.replace(/-/g, " ")}</Link>
            ))}
          </div>
        </div>
      ) : null}

      {related.length ? (
        <section className="j-section" style={{ background: "var(--surface)", borderTop: "1px solid var(--line)" }}>
          <div className="j-shell">
            <div className="j-section-head">
              <div>
                <div className="j-eyebrow">KEEP READING</div>
                <h2>More in {category}</h2>
              </div>
              <Link href={`/journal/category/${post.categorySlug}`} className="j-section-link">See all →</Link>
            </div>
            <div className="j-grid">
              {related.map((item) => (
                <JournalCard
                  key={item.id}
                  post={item}
                  category={category}
                  author={authorFor(item, taxonomy)?.name || "Volttam Editorial"}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <NewsletterSection
        source="journal"
        articleSlug={post.slug}
        heading="Good information, occasionally."
        description="Get future Volttam guides on paint, finishing and property — only when there is something useful to share."
      />
    </>
  );
}

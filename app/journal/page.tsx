import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/app/components/JsonLd";
import JournalCard from "@/app/components/journal/JournalCard";
import NewsletterSection from "@/app/components/NewsletterSection";
import { pageMetadata } from "@/lib/seo";
import { getPublishedJournalPosts, type JournalPost } from "@/lib/journalQueries";
import { getPaintProducts, getPublishedProperties } from "@/lib/queries";
import {
  authorFor,
  buildItemListSchema,
  categoryLabel,
  getJournalTaxonomy,
} from "@/lib/journalView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Volttam Journal",
  description:
    "Practical guides on paint, finishing and property decisions from Volttam — written for homeowners, contractors and property buyers in Lagos.",
  path: "/journal",
});

export default async function JournalIndexPage() {
  const [posts, taxonomy, products, properties] = await Promise.all([
    getPublishedJournalPosts(100),
    getJournalTaxonomy(),
    getPaintProducts(),
    getPublishedProperties(),
  ]);

  const featured = posts.find((post) => post.featured) ?? posts[0];
  const rest = posts.filter((post) => post.id !== featured?.id);
  const activeCategories = [...taxonomy.categories.values()].filter((category) =>
    posts.some((post) => post.categorySlug === category.slug),
  );

  const card = (post: JournalPost) => (
    <JournalCard
      key={post.id}
      post={post}
      category={categoryLabel(post.categorySlug, taxonomy)}
      author={authorFor(post, taxonomy)?.name || "Volttam Editorial"}
    />
  );

  return (
    <>
      {posts.length > 1 ? (
        <JsonLd data={buildItemListSchema("Volttam Journal", posts, "/journal")} />
      ) : null}

      <header className="j-page-head">
        <div className="j-shell">
          <div className="j-eyebrow">THE VOLTTAM JOURNAL</div>
          <h1>Good decisions start with good information.</h1>
          <p>
            Straight answers on paint, finishing and property — grounded in the products and projects Volttam works on every day.
          </p>
          <form className="j-search-form" action="/journal/search" method="get" role="search">
            <input type="search" name="q" placeholder="Search guides, finishes, property questions…" aria-label="Search the Volttam Journal" />
            <button type="submit" className="j-button" data-variant="primary">Search</button>
          </form>
        </div>
      </header>

      {featured ? (
        <section className="j-section" style={{ paddingTop: 12 }}>
          <div className="j-shell">
            <div className="j-feature">
              <Link href={`/journal/${featured.slug}`} className="j-feature-media" aria-label={featured.title}>
                <Image
                  src={featured.featuredImage || "/assets/building-hero.jpg"}
                  alt={featured.featuredImageAlt || featured.title}
                  fill
                  priority
                  sizes="(max-width: 767px) 100vw, 60vw"
                />
              </Link>
              <div className="j-feature-copy">
                <div className="j-eyebrow">FEATURED GUIDE · {categoryLabel(featured.categorySlug, taxonomy)}</div>
                <h2>
                  <Link href={`/journal/${featured.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                    {featured.title}
                  </Link>
                </h2>
                <p>{featured.excerpt}</p>
                <Link href={`/journal/${featured.slug}`} className="j-button" data-variant="primary">
                  Read the guide
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {activeCategories.length ? (
        <nav className="j-shell" aria-label="Journal categories" style={{ paddingTop: 8 }}>
          <div className="j-filter-bar">
            <Link href="/journal" className="j-tag">All guides</Link>
            {activeCategories.map((category) => (
              <Link key={category.slug} href={`/journal/category/${category.slug}`} className="j-tag">
                {category.name}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}

      {rest.length ? (
        <section className="j-section">
          <div className="j-shell">
            <div className="j-section-head">
              <div>
                <div className="j-eyebrow">LATEST</div>
                <h2>More from the Journal</h2>
              </div>
              <Link href="/journal/category/paint-guides" className="j-section-link">Paint guides →</Link>
            </div>
            <div className="j-grid">{rest.map(card)}</div>
          </div>
        </section>
      ) : posts.length === 0 ? (
        <section className="j-section">
          <div className="j-shell">
            <div className="j-empty">
              No articles are published yet. Browse Volttam&apos;s <Link href="/paint">paint products</Link> or <Link href="/properties">properties</Link> in the meantime.
            </div>
          </div>
        </section>
      ) : null}

      {products.length || properties.length ? (
        <section className="j-section" style={{ background: "var(--surface)" }}>
          <div className="j-shell">
            <div className="j-section-head">
              <div>
                <div className="j-eyebrow">PUT IT INTO PRACTICE</div>
                <h2>Explore Volttam</h2>
              </div>
            </div>
            <div className="j-grid">
              {products.slice(0, 3).map((product) => (
                <div className="j-embed" key={product.productId}>
                  <div className="j-embed-label">PAINT</div>
                  <div className="j-embed-title">{product.name}</div>
                  <p>{product.desc}</p>
                  <Link href="/paint" className="j-button" data-variant="secondary">See the range</Link>
                </div>
              ))}
              {properties.slice(0, 2).map((property) => (
                <div className="j-embed" key={property.id}>
                  <div className="j-embed-label">PROPERTY</div>
                  <div className="j-embed-title">{property.name}</div>
                  <p>{property.location} · {property.priceShort}</p>
                  <Link href={`/properties/${property.slug}`} className="j-button" data-variant="secondary">View property</Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <NewsletterSection
        source="journal"
        heading="Get the next guide first."
        description="Practical paint and property guidance from Volttam, sent when there is something genuinely useful to read."
      />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import JournalCard from "@/app/components/journal/JournalCard";
import { pageMetadata } from "@/lib/seo";
import { searchPublishedJournalPosts } from "@/lib/journalQueries";
import {
  authorFor,
  categoryLabel,
  getJournalTaxonomy,
} from "@/lib/journalView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Search the Journal",
  description: "Search Volttam Journal guides on paint, finishing and property.",
  path: "/journal/search",
  noindex: true,
});

type Props = { searchParams: Promise<{ q?: string }> };

export default async function JournalSearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (q || "").trim().slice(0, 100);
  const [posts, taxonomy] = await Promise.all([
    searchPublishedJournalPosts(query),
    getJournalTaxonomy(),
  ]);

  return (
    <>
      <nav className="j-shell j-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span>
        <Link href="/journal">Journal</Link><span>/</span>
        <span aria-current="page">Search</span>
      </nav>

      <header className="j-page-head">
        <div className="j-shell">
          <div className="j-eyebrow">JOURNAL SEARCH</div>
          <h1>Find a guide</h1>
          <p>Search by paint product, finish, room, budget question or property concern.</p>
          <form className="j-search-form" action="/journal/search" method="get" role="search">
            <input type="search" name="q" defaultValue={query} placeholder="e.g. bulk paint, emulsion, Lagos property" aria-label="Search the Volttam Journal" />
            <button type="submit" className="j-button" data-variant="primary">Search</button>
          </form>
        </div>
      </header>

      <section className="j-section">
        <div className="j-shell">
          {query ? (
            posts.length ? (
              <>
                <div className="j-section-head">
                  <div>
                    <div className="j-eyebrow">{posts.length} RESULT{posts.length === 1 ? "" : "S"}</div>
                    <h2>For “{query}”</h2>
                  </div>
                </div>
                <div className="j-grid">
                  {posts.map((post) => (
                    <JournalCard
                      key={post.id}
                      post={post}
                      category={categoryLabel(post.categorySlug, taxonomy)}
                      author={authorFor(post, taxonomy)?.name || "Volttam Editorial"}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="j-empty">
                No articles matched “{query}”. Try <Link href="/journal/tag/paint-quantity">paint quantity</Link> or <Link href="/journal/category/property-guides">property guides</Link>.
              </div>
            )
          ) : (
            <div className="j-empty">
              Enter a search term above, or browse <Link href="/journal">all Journal guides</Link>.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

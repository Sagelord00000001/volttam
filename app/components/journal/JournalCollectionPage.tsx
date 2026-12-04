import Link from "next/link";
import JsonLd from "@/app/components/JsonLd";
import JournalCard from "@/app/components/journal/JournalCard";
import {
  authorFor,
  buildBreadcrumbSchema,
  buildItemListSchema,
  categoryLabel,
  type JournalTaxonomy,
} from "@/lib/journalView";
import type { JournalPost } from "@/lib/journalQueries";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  path: string;
  breadcrumbLabel: string;
  posts: JournalPost[];
  taxonomy: JournalTaxonomy;
  authorBio?: string;
};

export default function JournalCollectionPage({
  eyebrow,
  title,
  description,
  path,
  breadcrumbLabel,
  posts,
  taxonomy,
  authorBio,
}: Props) {
  return (
    <>
      {posts.length > 1 ? <JsonLd data={buildItemListSchema(title, posts, path)} /> : null}
      <JsonLd data={buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Journal", path: "/journal" },
        { name: breadcrumbLabel, path },
      ])} />

      <nav className="j-shell j-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span>/</span>
        <Link href="/journal">Journal</Link><span>/</span>
        <span aria-current="page">{breadcrumbLabel}</span>
      </nav>

      <header className="j-page-head">
        <div className="j-shell">
          <div className="j-eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p>{description}</p>
          {authorBio ? <p style={{ marginTop: 12, fontStyle: "italic" }}>{authorBio}</p> : null}
        </div>
      </header>

      <section className="j-section">
        <div className="j-shell">
          {posts.length ? (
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
          ) : (
            <div className="j-empty">
              Nothing published here yet. Browse <Link href="/journal">all Journal guides</Link>.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

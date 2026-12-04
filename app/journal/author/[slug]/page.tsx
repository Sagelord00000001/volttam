import type { Metadata } from "next";
import JournalCollectionPage from "@/app/components/journal/JournalCollectionPage";
import { pageMetadata } from "@/lib/seo";
import { getPublishedJournalPostsByAuthor } from "@/lib/journalQueries";
import { getJournalTaxonomy } from "@/lib/journalView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const [posts, taxonomy] = await Promise.all([
    getPublishedJournalPostsByAuthor(slug),
    getJournalTaxonomy(),
  ]);
  const author = taxonomy.authors.get(slug);
  return { posts, taxonomy, author };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { posts, author } = await load(slug);
  return pageMetadata({
    title: author ? `Articles by ${author.name}` : "Journal Author",
    description: author?.bio || `Articles from Volttam Journal author ${slug}.`,
    path: `/journal/author/${slug}`,
    noindex: !author || posts.length < 2,
  });
}

export default async function JournalAuthorPage({ params }: Props) {
  const { slug } = await params;
  const { posts, taxonomy, author } = await load(slug);

  return (
    <JournalCollectionPage
      eyebrow="JOURNAL AUTHOR"
      title={author?.name || "Journal Author"}
      description={author?.role || "Contributor to the Volttam Journal."}
      path={`/journal/author/${slug}`}
      breadcrumbLabel={author?.name || "Author"}
      posts={posts}
      taxonomy={taxonomy}
      authorBio={author?.bio}
    />
  );
}

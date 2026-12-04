import type { Metadata } from "next";
import JournalCollectionPage from "@/app/components/journal/JournalCollectionPage";
import { pageMetadata } from "@/lib/seo";
import { getPublishedJournalPostsByCategory } from "@/lib/journalQueries";
import { getJournalTaxonomy } from "@/lib/journalView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const [posts, taxonomy] = await Promise.all([
    getPublishedJournalPostsByCategory(slug),
    getJournalTaxonomy(),
  ]);
  const category = taxonomy.categories.get(slug);
  return { posts, taxonomy, category };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { posts, category } = await load(slug);
  const title = category?.name || slug.replace(/-/g, " ");
  return pageMetadata({
    title: `${title} Guides`,
    description: category?.description || `Volttam Journal articles filed under ${title}.`,
    path: `/journal/category/${slug}`,
    noindex: !category || posts.length < 2,
  });
}

export default async function JournalCategoryPage({ params }: Props) {
  const { slug } = await params;
  const { posts, taxonomy, category } = await load(slug);
  const title = category?.name || slug.replace(/-/g, " ");

  return (
    <JournalCollectionPage
      eyebrow="JOURNAL CATEGORY"
      title={title}
      description={category?.description || `Articles filed under ${title}.`}
      path={`/journal/category/${slug}`}
      breadcrumbLabel={title}
      posts={posts}
      taxonomy={taxonomy}
    />
  );
}

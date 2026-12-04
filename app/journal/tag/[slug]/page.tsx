import type { Metadata } from "next";
import JournalCollectionPage from "@/app/components/journal/JournalCollectionPage";
import { pageMetadata } from "@/lib/seo";
import { getPublishedJournalPostsByTag } from "@/lib/journalQueries";
import { getJournalTaxonomy } from "@/lib/journalView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const [posts, taxonomy] = await Promise.all([
    getPublishedJournalPostsByTag(slug),
    getJournalTaxonomy(),
  ]);
  const tag = taxonomy.tags.get(slug);
  return { posts, taxonomy, tag };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { posts, tag } = await load(slug);
  const name = tag?.name || slug.replace(/-/g, " ");
  return pageMetadata({
    title: `${name} Articles`,
    description: `Volttam Journal articles tagged ${name}.`,
    path: `/journal/tag/${slug}`,
    noindex: !tag || posts.length < 2,
  });
}

export default async function JournalTagPage({ params }: Props) {
  const { slug } = await params;
  const { posts, taxonomy, tag } = await load(slug);
  const name = tag?.name || slug.replace(/-/g, " ");

  return (
    <JournalCollectionPage
      eyebrow="JOURNAL TOPIC"
      title={name}
      description={`Volttam guidance on ${name}.`}
      path={`/journal/tag/${slug}`}
      breadcrumbLabel={name}
      posts={posts}
      taxonomy={taxonomy}
    />
  );
}

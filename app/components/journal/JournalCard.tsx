import Image from "next/image";
import Link from "next/link";
import type { JournalPost } from "@/lib/journalQueries";
import { formatJournalDate, readingTimeFor } from "@/lib/journalView";

type Props = {
  post: JournalPost;
  category: string;
  author: string;
  featured?: boolean;
};

export default function JournalCard({ post, category, author, featured = false }: Props) {
  const date = formatJournalDate(post.publishedAt ?? post.createdAt);
  const reading = readingTimeFor(post);

  return (
    <article className="j-card">
      <Link href={`/journal/${post.slug}`} className="j-card-media" aria-label={post.title}>
        <Image
          src={post.featuredImage || "/assets/building-hero.jpg"}
          alt={post.featuredImageAlt || post.title}
          fill
          sizes={featured ? "(max-width: 767px) 100vw, 60vw" : "(max-width: 767px) 100vw, 33vw"}
        />
      </Link>
      <div>
        <div className="j-card-meta">
          <span>{category}</span>
          <span aria-hidden="true">·</span>
          <span>{date}</span>
          <span aria-hidden="true">·</span>
          <span>{reading} min read</span>
        </div>
        <h3 style={{ marginTop: 10 }}>
          <Link href={`/journal/${post.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
            {post.title}
          </Link>
        </h3>
        <p>{post.excerpt}</p>
        <div className="j-card-meta" style={{ marginTop: 14 }}>
          <span>By {author}</span>
        </div>
      </div>
    </article>
  );
}

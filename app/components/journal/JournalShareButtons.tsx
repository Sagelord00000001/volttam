"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { sendJournalEvent } from "@/lib/journalClient";

type Props = {
  title: string;
  slug: string;
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.volttam.com";

export default function JournalShareButtons({ title, slug }: Props) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL.replace(/\/$/, "")}/journal/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  function record(network: string) {
    trackEvent("journal_share", { article_slug: slug, network });
    sendJournalEvent(slug, "journal_share", { network });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      record("copy");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <div className="j-eyebrow" style={{ marginBottom: 10 }}>SHARE THIS ARTICLE</div>
      <div className="j-share" aria-label="Share this article">
        <a
          data-network="whatsapp"
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => record("whatsapp")}
        >
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => record("facebook")}
        >
          Facebook
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => record("linkedin")}
        >
          LinkedIn
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => record("x")}
        >
          X
        </a>
        <button type="button" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}

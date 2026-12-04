"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { sendJournalEvent } from "@/lib/journalClient";

type Props = { articleSlug: string };

/** Privacy-neutral reading signals: no PII, no cookies, no third-party script. */
export default function JournalTracker({ articleSlug }: Props) {
  const scrollMarks = useRef(new Set<number>());

  useEffect(() => {
    const viewKey = `journal-view-${articleSlug}`;
    let alreadyViewed = false;
    try {
      alreadyViewed = window.sessionStorage.getItem(viewKey) === "1";
      window.sessionStorage.setItem(viewKey, "1");
    } catch {
      // sessionStorage can be disabled; still record the view.
    }

    if (!alreadyViewed) {
      trackEvent("journal_article_view", { article_slug: articleSlug });
      sendJournalEvent(articleSlug, "view_article", { source: "article_page" });
    }

    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const percent = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      const mark = [25, 50, 75, 100].find((m) => percent >= m && !scrollMarks.current.has(m));
      if (!mark) return;
      scrollMarks.current.add(mark);
      trackEvent("journal_article_scroll", { article_slug: articleSlug, percent: mark });
      sendJournalEvent(articleSlug, "article_scroll", { percent: mark });
    };

    const engaged = window.setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      trackEvent("journal_article_engaged", { article_slug: articleSlug });
      sendJournalEvent(articleSlug, "article_engaged", { seconds: 20 });
    }, 20000);

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.clearTimeout(engaged);
      window.removeEventListener("scroll", onScroll);
    };
  }, [articleSlug]);

  return null;
}

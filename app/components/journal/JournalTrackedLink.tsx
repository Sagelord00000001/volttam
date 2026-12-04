"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { safeHref } from "@/lib/journal";
import { trackEvent } from "@/lib/analytics";
import {
  sendJournalEvent,
  type JournalClientEvent,
} from "@/lib/journalClient";

type Props = {
  href: string;
  articleSlug: string;
  eventName: JournalClientEvent;
  metadata?: Record<string, string | number | boolean>;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  variant?: "primary" | "secondary" | "gold";
  ariaLabel?: string;
};

/** A link that records both a GTM data-layer event and a durable journal event. */
export default function JournalTrackedLink({
  href,
  articleSlug,
  eventName,
  metadata = {},
  children,
  className,
  style,
  variant,
  ariaLabel,
}: Props) {
  const clean = safeHref(href);
  const label = ariaLabel || (typeof children === "string" ? children : undefined);
  const external = Boolean(clean && /^https?:\/\//i.test(clean));
  const dataVariant = variant ? { "data-variant": variant } : {};

  function record() {
    trackEvent(eventName, {
      article_slug: articleSlug,
      ...Object.fromEntries(
        Object.entries(metadata).map(([key, value]) => [key, String(value)]),
      ),
    });
    sendJournalEvent(articleSlug, eventName, metadata);
  }

  function onClick() {
    record();
  }

  if (!clean) return <span>{children}</span>;

  if (external) {
    return (
      <a
        href={clean}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className={className}
        style={style}
        onClick={onClick}
        {...dataVariant}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={clean}
      aria-label={label}
      className={className}
      style={style}
      onClick={onClick}
      {...dataVariant}
    >
      {children}
    </Link>
  );
}

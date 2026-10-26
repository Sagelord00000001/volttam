"use client";

import type { CSSProperties, ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { paintWhatsAppHref } from "@/lib/paintContact";

type Props = {
  children: ReactNode;
  /** Where on the page the click happened, for reporting only (never PII). */
  location: string;
  className?: string;
  message?: string;
  ariaLabel?: string;
  style?: CSSProperties;
};

/** Opens WhatsApp with the prefilled project enquiry and records a separate event. */
export default function TrackedWhatsAppLink({
  children,
  location,
  className,
  message,
  ariaLabel,
  style,
}: Props) {
  return (
    <a
      href={paintWhatsAppHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      style={style}
      onClick={() => trackEvent("whatsapp_click", { location })}
    >
      {children}
    </a>
  );
}

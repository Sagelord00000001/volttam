/** Browser-only helpers for Journal analytics. Safe to import from client components. */

export type JournalClientEvent =
  | "view_article"
  | "article_engaged"
  | "article_scroll"
  | "journal_cta_click"
  | "journal_whatsapp_click"
  | "journal_calculator_click"
  | "journal_quote_click"
  | "journal_property_click"
  | "journal_share";

const SESSION_KEY = "volttam-journal-session";

export function journalSessionKey(): string {
  if (typeof window === "undefined") return "anonymous";
  try {
    let key = window.localStorage.getItem(SESSION_KEY);
    if (!key) {
      key =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      window.localStorage.setItem(SESSION_KEY, key);
    }
    return key;
  } catch {
    return "anonymous";
  }
}

export function sendJournalEvent(
  articleSlug: string,
  eventType: JournalClientEvent,
  metadata: Record<string, string | number | boolean> = {},
): void {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({
    articleSlug,
    eventType,
    sessionKey: journalSessionKey(),
    referrer: document.referrer || undefined,
    metadata,
  });

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/journal/events",
        new Blob([payload], { type: "application/json" }),
      );
      return;
    }
    void fetch("/api/journal/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics must never break the reading experience.
  }
}

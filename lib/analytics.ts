/**
 * Minimal analytics bridge.
 *
 * The site uses a single Google Tag Manager container (GTM-WGBTKSWC by
 * default) rather than multiple vendor snippets. Events are pushed to the GTM
 * data layer; the container owner maps them to GA4 events / Google Ads
 * conversions. No personal information is ever included in an event payload.
 *
 * GTM is loaded immediately by `app/components/GoogleTag.tsx`, so events are
 * recorded from the first interaction rather than waiting for the cookie
 * banner.
 */

import { GTM_ENABLED } from "@/lib/gtm";

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * Safe to call from any client component. It does nothing when there is no
 * browser or no GTM container ID has been resolved for the build.
 */
export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  if (!GTM_ENABLED) return;

  const cleanParams = Object.fromEntries(
    Object.entries(params).filter((entry): entry is [string, string | number | boolean] => {
      const value = entry[1];
      return value !== undefined && value !== "";
    }),
  );

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...cleanParams });
}

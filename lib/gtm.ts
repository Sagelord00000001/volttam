/**
 * Google Tag Manager configuration.
 *
 * The container ID is public (it ships in the page source), so it is safe to
 * keep here as a default. `NEXT_PUBLIC_GTM_ID` overrides it per environment
 * (for example a separate staging container).
 *
 * Loading is immediate in `app/components/GoogleTag.tsx`; this module only
 * resolves *which* container to use.
 */
const DEFAULT_GTM_ID = "GTM-WGBTKSWC";
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

function resolveGtmId(): string {
  const configured = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  const candidate = configured || DEFAULT_GTM_ID;
  return GTM_ID_PATTERN.test(candidate) ? candidate.toUpperCase() : "";
}

export const GTM_ID = resolveGtmId();
export const GTM_ENABLED = GTM_ID.length > 0;

export type SiteMode = 'main' | 'home' | 'paint';

/**
 * Canonical origin for the whole brand. Live traffic to the apex domain
 * (volttam.com) 308-redirects to www, so www is the canonical host that every
 * page — including the home./paint. subdomains — must point at.
 */
export const APEX_URL = 'https://www.volttam.com';

/**
 * Build an absolute canonical/OG URL on the canonical host. Always strips any
 * trailing slash (except the bare origin) so we never emit double-slash URLs.
 */
export function absoluteUrl(path = '/'): string {
  const clean = (path.startsWith('/') ? path : `/${path}`).replace(/\/+$/, '');
  return clean === '' ? APEX_URL : `${APEX_URL}${clean}`;
}

/**
 * Hostname is the source of truth in production (all three domains share one
 * Vercel project/env-var set, so an env var can't tell them apart at runtime).
 * SITE is only consulted as a local-dev convenience when the hostname gives
 * no signal (e.g. localhost).
 */
export function resolveSiteMode(host: string | null | undefined): SiteMode {
  const h = (host ?? '').toLowerCase();
  if (h.startsWith('home.')) return 'home';
  if (h.startsWith('paint.')) return 'paint';

  const siteEnv = process.env.SITE;
  if (siteEnv === 'home' || siteEnv === 'paint') return siteEnv;

  return 'main';
}

/** @deprecated Use absoluteUrl()/APEX_URL — kept for host-aware callers. */
export function siteUrl(mode: SiteMode): string {
  if (mode === 'home') return (process.env.HOMES_URL ?? 'https://home.volttam.com').replace(/\/+$/, '');
  if (mode === 'paint') return (process.env.PAINT_URL ?? 'https://paint.volttam.com').replace(/\/+$/, '');
  return APEX_URL;
}

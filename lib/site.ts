export type SiteMode = 'main' | 'home' | 'paint';

export const APEX_URL = 'https://volttam.com';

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

export function siteUrl(mode: SiteMode): string {
  if (mode === 'home') return process.env.HOMES_URL ?? 'https://home.volttam.com';
  if (mode === 'paint') return process.env.PAINT_URL ?? 'https://paint.volttam.com';
  return APEX_URL;
}

import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { resolveSiteMode } from '@/lib/site';
import { GTM_ENABLED } from '@/lib/gtm';

function getSecret(): Uint8Array | null {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) return null;
  return new TextEncoder().encode(s);
}

function buildCsp(nonce: string, isPaintProjects = false): string {
  const isDev = process.env.NODE_ENV !== 'production';
  // Only widen the policy when a GTM container is resolved, so a deployment
  // without analytics keeps the original strict policy.
  const gtmEnabled = GTM_ENABLED;
  const gtmScript = gtmEnabled
    ? ' https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net'
    : '';
  const gtmConnect = gtmEnabled
    ? ' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com'
    : '';
  const gtmFrame = gtmEnabled
    ? 'https://www.googletagmanager.com https://td.doubleclick.net https://bid.g.doubleclick.net https://www.google.com'
    : "'none'";

  // Spotify Ads Pixel permissions are scoped strictly to /paint-projects and its subpages.
  const spotifyScript = isPaintProjects
    ? ' https://pixel.byspotify.com'
    : '';
  const spotifyConnect = isPaintProjects
    ? ' https://pixels.spotify.com https://pixel.byspotify.com https://evnt.byspotify.com'
    : '';

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${isDev ? " 'unsafe-eval'" : ''}${gtmScript}${spotifyScript}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    `connect-src 'self' https://api.resend.com${gtmConnect}${spotifyConnect}`,
    `frame-src ${gtmFrame}`,
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') ?? '';
  const siteMode = resolveSiteMode(host);

  // Per-request nonce → strict CSP without unsafe-inline for scripts.
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const isPaintProjects = pathname === '/paint-projects' || pathname.startsWith('/paint-projects/');
  const csp = buildCsp(nonce, isPaintProjects);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('content-security-policy', csp);

  const withCsp = (res: NextResponse): NextResponse => {
    res.headers.set('content-security-policy', csp);
    return res;
  };

  // On the properties and paint domains, serve their dedicated landing page at /
  if (pathname === '/') {
    if (siteMode === 'home') {
      return withCsp(
        NextResponse.rewrite(new URL('/properties', request.url), {
          request: { headers: requestHeaders },
        }),
      );
    }
    if (siteMode === 'paint') {
      return withCsp(
        NextResponse.rewrite(new URL('/paint', request.url), {
          request: { headers: requestHeaders },
        }),
      );
    }
  }

  // Block direct URL access and hotlinking of asset files
  if (pathname.startsWith('/assets/')) {
    const referer = request.headers.get('referer') ?? '';
    const origin = request.nextUrl.origin;
    // Only block cross-origin hotlinks; allow empty referer (used by Next.js image optimisation and direct server-side fetches)
    if (referer && !referer.startsWith(origin)) {
      return new NextResponse('Forbidden', { status: 403 });
    }
  }

  // Guard /admin routes — skip the login page itself
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('admin_token')?.value;
    const secret = getSecret();

    // If we can't verify (no token, or JWT_SECRET unset), deny access rather
    // than throwing — a misconfigured secret must not 500 the whole site.
    if (!token || !secret) {
      return withCsp(NextResponse.redirect(new URL('/admin/login', request.url)));
    }

    try {
      await jwtVerify(token, secret);
    } catch {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.cookies.delete('admin_token');
      return withCsp(res);
    }
  }

  return withCsp(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
  // Apply to all document routes (skip static assets), plus /assets/* for hotlink checks.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|avif|gif|ico|css|js|txt|xml|woff|woff2|map)$).*)',
    '/assets/:path*',
  ],
};

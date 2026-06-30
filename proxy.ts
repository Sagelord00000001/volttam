import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET env var must be set (min 32 chars). Add it to .env.local.');
  }
  return new TextEncoder().encode(s);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') ?? '';
  const siteEnv = process.env.SITE ?? 'homes';

  // Detect paint site — env var takes priority, hostname is the fallback for production
  const isPaint = siteEnv === 'paint' || (siteEnv !== 'homes' && host.includes('paint'));

  // On the paint domain, serve the paint landing page at /
  if (isPaint && pathname === '/') {
    return NextResponse.rewrite(new URL('/paint', request.url));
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

    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    try {
      await jwtVerify(token, getSecret());
    } catch {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.cookies.delete('admin_token');
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/assets/:path*'],
};

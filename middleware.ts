import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ALLOWED_ORIGINS = new Set(
  [
    process.env.FRONTEND_ORIGIN || '',
    process.env.NEXTAUTH_URL || '',
    ...(
      process.env.FRONTEND_ORIGINS ||
      'http://localhost:8080,http://127.0.0.1:8080,http://localhost:3000,https://beardmancompany.com,https://www.beardmancompany.com,https://talented-yellowgreen-clam-77.hostingersite.com'
    ).split(','),
  ]
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

function withCors(req: NextRequest, res: NextResponse) {
  const origin = (req.headers.get('origin') || '').replace(/\/$/, '');
  // Exact allowlist only — never reflect *.hostingersite.com
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Access-Control-Allow-Credentials', 'true');
    res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Checkout-Token');
    res.headers.set('Vary', 'Origin');
  }
  return res;
}

const authMiddleware = withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    if (path.startsWith('/admin') && req.nextauth.token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/login?callbackUrl=/admin', req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        if (path.startsWith('/admin') || path.startsWith('/account')) {
          return !!token;
        }
        return true;
      },
    },
  }
);

export default function middleware(req: NextRequest, event: unknown) {
  const { pathname } = req.nextUrl;

  if (pathname === '/') {
    return NextResponse.rewrite(new URL('/index.html', req.url));
  }

  if (pathname.startsWith('/api')) {
    if (req.method === 'OPTIONS') {
      return withCors(req, new NextResponse(null, { status: 204 }));
    }
    return withCors(req, NextResponse.next());
  }

  if (pathname.startsWith('/admin') || pathname.startsWith('/account')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (authMiddleware as any)(req, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/account/:path*', '/api/:path*'],
};

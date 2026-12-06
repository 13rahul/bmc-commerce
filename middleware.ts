import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ALLOWED_ORIGINS = new Set(
  [
    process.env.FRONTEND_ORIGIN || '',
    ...(
      process.env.FRONTEND_ORIGINS ||
      'http://localhost:8080,http://127.0.0.1:8080,https://beardmancompany.com,https://www.beardmancompany.com,https://talented-yellowgreen-clam-77.hostingersite.com'
    ).split(','),
  ]
    .map((s) => s.trim())
    .filter(Boolean)
);

function withCors(req: NextRequest, res: NextResponse) {
  const origin = req.headers.get('origin') || '';
  if (ALLOWED_ORIGINS.has(origin) || origin.endsWith('.hostingersite.com')) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Access-Control-Allow-Credentials', 'true');
    res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.headers.set('Vary', 'Origin');
  }
  return res;
}

const authMiddleware = withAuth(
  function middleware(req) {
    if (req.nextUrl.pathname.startsWith('/admin')) {
      if (req.nextauth.token?.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', req.url));
      }
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (req.nextUrl.pathname.startsWith('/admin')) {
          return !!token && token.role === 'admin';
        }
        return true;
      },
    },
  }
);

export default function middleware(req: NextRequest, event: unknown) {
  const { pathname } = req.nextUrl;

  // Serve the original Beard Man Company static frontend at `/`
  if (pathname === '/') {
    return NextResponse.rewrite(new URL('/index.html', req.url));
  }

  if (pathname.startsWith('/api')) {
    if (req.method === 'OPTIONS') {
      return withCors(req, new NextResponse(null, { status: 204 }));
    }
    return withCors(req, NextResponse.next());
  }

  if (pathname.startsWith('/admin')) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (authMiddleware as any)(req, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/api/:path*'],
};

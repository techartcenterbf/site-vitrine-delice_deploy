import { NextResponse, type NextRequest } from 'next/server';

/**
 * Middleware: applies security headers to every response.
 *
 * Auth is enforced server-side in each admin route/layout via isAdmin(); we do
 * NOT rely on edge middleware for auth because session validation needs DB
 * access (Prisma). The middleware focuses on what belongs at the edge:
 * hardening headers.
 */

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  // A conservative CSP. 'unsafe-inline' for styles is required by Next.js
  // inline styles / Tailwind; scripts are restricted to self + Next.js nonce
  // mechanism. Inline scripts in Next require 'unsafe-inline' on scripts in
  // dev; in prod with nonces this can be tightened.
  'Content-Security-Policy': [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "connect-src 'self' ws: wss:",
    "upgrade-insecure-requests",
  ].join('; '),
};

export function middleware(_request: NextRequest) {
  const response = NextResponse.next();
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  // Run on everything except Next internals / static assets.
  matcher: [
    /*
     * Match all paths except:
     * - _next/static, _next/image, favicon.ico (static assets)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

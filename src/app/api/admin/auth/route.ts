import { NextResponse } from 'next/server';
import { authenticate, SESSION_COOKIE, isAuthConfigured } from '@/lib/admin-auth';
import { rateLimit, getClientId, retryAfterSeconds } from '@/lib/rate-limit';
import { z } from 'zod';

// Strict login schema: limit length to prevent abuse.
const loginSchema = z.object({
  password: z.string().min(1).max(1000),
});

export async function POST(request: Request) {
  // Rate limit BEFORE any work: 5 attempts per minute per client.
  // Blocks brute-force on the (now hashed) admin password.
  const clientId = getClientId(request);
  const limit = rateLimit({
    key: 'admin-login',
    clientId,
    limit: 5,
    windowMs: 60 * 1000,
  });
  if (!limit.success) {
    return NextResponse.json(
      { error: 'Trop de tentatives. Réessayez plus tard.' },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfterSeconds(limit.retryAfterMs)) },
      }
    );
  }

  // If no admin secret is configured, refuse explicitly rather than pretend.
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Authentification non configurée sur le serveur.' },
      { status: 503 }
    );
  }

  let parsed: z.infer<typeof loginSchema>;
  try {
    const body = await request.json();
    parsed = loginSchema.parse(body);
  } catch {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  }

  const token = await authenticate(parsed.password);

  if (!token) {
    return NextResponse.json({ error: 'Mot de passe incorrect' }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24h
    path: '/',
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  return response;
}

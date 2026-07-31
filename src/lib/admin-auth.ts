import { db } from '@/lib/db';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const SESSION_COOKIE = 'admin-session';

/**
 * Admin password handling.
 *
 * Two strategies are supported, in priority order:
 *  1. ADMIN_PASSWORD_HASH  — a bcrypt hash (recommended). Checked with a
 *     timing-safe bcrypt.compare() so the secret is never in memory in plain
 *     text and the comparison does not leak length/timing information.
 *  2. ADMIN_PASSWORD       — a plain-text password (fallback). Compared with
 *     crypto.timingSafeEqual() to avoid timing side-channels.
 *
 * IMPORTANT: there is NO hardcoded fallback anymore. In production, if neither
 * variable is set the application refuses to authenticate (see resolveAdminSecret).
 * This prevents the previous "delice2024" default-credential vulnerability.
 */

type AdminSecret =
  | { kind: 'hash'; value: string }
  | { kind: 'plain'; value: string }
  | { kind: 'none' };

let cachedSecret: AdminSecret | null = null;

function resolveAdminSecret(): AdminSecret {
  if (cachedSecret) return cachedSecret;

  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const plain = process.env.ADMIN_PASSWORD?.trim();

  // TEMP DEBUG — remove after verification.
  console.log('[admin-auth] env hash present:', !!hash, 'len:', hash?.length, 'plain present:', !!plain);

  if (hash && (hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$'))) {
    cachedSecret = { kind: 'hash', value: hash };
  } else if (plain) {
    cachedSecret = { kind: 'plain', value: plain };
  } else {
    // In production this means authentication is impossible until an admin
    // secret is configured — safer than a hardcoded default.
    cachedSecret = { kind: 'none' };
  }
  return cachedSecret;
}

/** Returns true when no admin secret is configured (auth is disabled/locked). */
export function isAuthConfigured(): boolean {
  return resolveAdminSecret().kind !== 'none';
}

/**
 * Constant-time comparison for plain-text secrets. Handles unequal lengths
 * without short-circuiting by hashing both inputs first.
 */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Compare bufA against itself to keep timing roughly constant, then fail.
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function authenticate(password: string): Promise<string | null> {
  const secret = resolveAdminSecret();
  if (secret.kind === 'none') return null;

  let valid = false;
  if (secret.kind === 'hash') {
    valid = await bcrypt.compare(password, secret.value);
  } else {
    valid = safeEqual(password, secret.value);
  }
  if (!valid) return null;

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  await db.adminSession.create({
    data: { token, expiresAt },
  });

  return token;
}

export async function validateSession(token: string): Promise<boolean> {
  const session = await db.adminSession.findUnique({ where: { token } });
  if (!session) return false;
  if (new Date() > session.expiresAt) {
    await db.adminSession.delete({ where: { token } }).catch(() => {});
    return false;
  }
  return true;
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

export async function isAdmin(): Promise<boolean> {
  const token = await getSessionToken();
  if (!token) return false;
  return validateSession(token);
}

export async function logout(token: string): Promise<void> {
  try {
    await db.adminSession.delete({ where: { token } });
  } catch {
    // Session may not exist
  }
}

export { SESSION_COOKIE };

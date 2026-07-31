import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdmin } from '@/lib/admin-auth';

/**
 * Shared helpers for API routes:
 *  - requireAdmin()  : enforce auth, returns null on success or a 401 response.
 *  - parseBody()     : validate a request body against a zod schema, returns
 *                      { data } on success or { error } (a ready Response).
 *  - errorResponse() : uniform JSON error helper.
 */

/** Returns null if authenticated, otherwise a 401 NextResponse. */
export async function requireAdmin(): Promise<NextResponse | null> {
  const ok = await isAdmin();
  if (!ok) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }
  return null;
}

type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse };

/**
 * Reads + validates a JSON request body. On failure returns a ready-to-send
 * NextResponse (400 for bad input, 400 for invalid JSON).
 */
export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>
): Promise<ParseResult<T>> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'JSON invalide' }, { status: 400 }),
    };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const firstError = result.error.issues[0];
    const message = firstError
      ? `${firstError.path.join('.') || 'valeur'}: ${firstError.message}`
      : 'Données invalides';
    return {
      ok: false,
      response: NextResponse.json({ error: message }, { status: 400 }),
    };
  }

  return { ok: true, data: result.data };
}

export function errorResponse(message: string, status = 500): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

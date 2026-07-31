import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { parseBody, errorResponse } from '@/lib/api-helpers';
import { contactSchema } from '@/lib/schemas';
import { rateLimit, getClientId, retryAfterSeconds } from '@/lib/rate-limit';

export async function POST(request: Request) {
  // Rate limit the public endpoint: 3 submissions / minute / client.
  // Prevents spam flooding the bundled SQLite DB.
  const clientId = getClientId(request);
  const limit = rateLimit({
    key: 'contact',
    clientId,
    limit: 3,
    windowMs: 60 * 1000,
  });
  if (!limit.success) {
    return NextResponse.json(
      { error: 'Trop de messages envoyés. Réessayez plus tard.' },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfterSeconds(limit.retryAfterMs)) },
      }
    );
  }

  const parsed = await parseBody(request, contactSchema);
  if (!parsed.ok) return parsed.response;

  const { nom, email, telephone, message, website } = parsed.data;

  // Honeypot: if the hidden "website" field is filled, this is a bot.
  // Pretend success so the bot doesn't retry with different inputs.
  if (website) {
    return NextResponse.json(
      { success: true, message: 'Message envoyé avec succès !' },
      { status: 200 }
    );
  }

  try {
    await db.contactMessage.create({
      data: {
        name: nom,
        email,
        phone: telephone ?? null,
        message,
      },
    });

    // NOTE: do NOT log the submitter's PII (was previously console.logged).
    return NextResponse.json(
      { success: true, message: 'Message envoyé avec succès !' },
      { status: 200 }
    );
  } catch (error) {
    // Log only an opaque error marker, never the user's message body.
    console.error('Contact form persistence error:', error instanceof Error ? error.message : 'unknown');
    return errorResponse('Erreur lors du traitement de la demande.');
  }
}

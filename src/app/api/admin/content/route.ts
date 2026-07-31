import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { updateSiteContentSchema } from '@/lib/schemas';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const content = await db.siteContent.findMany({
    orderBy: { key: 'asc' },
  });

  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, updateSiteContentSchema);
  if (!parsed.ok) return parsed.response;

  try {
    for (const item of parsed.data.items) {
      await db.siteContent.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

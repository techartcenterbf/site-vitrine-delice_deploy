import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { createGalleryImageSchema } from '@/lib/schemas';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const images = await db.galleryImage.findMany({
    orderBy: { order: 'asc' },
  });

  return NextResponse.json({ images });
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, createGalleryImageSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const image = await db.galleryImage.create({
      data: parsed.data,
    });
    return NextResponse.json({ image }, { status: 201 });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

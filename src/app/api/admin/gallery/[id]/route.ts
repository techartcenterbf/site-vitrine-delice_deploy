import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { updateGalleryImageSchema } from '@/lib/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, updateGalleryImageSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const { id } = await params;
    const image = await db.galleryImage.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ image });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const { id } = await params;
    await db.galleryImage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

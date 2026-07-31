import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { updateMenuItemSchema } from '@/lib/schemas';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  const item = await db.menuItem.findUnique({ where: { id } });
  if (!item) {
    return NextResponse.json({ error: 'Article non trouvé' }, { status: 404 });
  }
  return NextResponse.json({ item });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, updateMenuItemSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const { id } = await params;
    const item = await db.menuItem.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ item });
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
    await db.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, errorResponse } from '@/lib/api-helpers';

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const { id } = await params;
    const message = await db.contactMessage.update({
      where: { id },
      data: { isRead: true },
    });
    return NextResponse.json({ message });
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
    await db.contactMessage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { createMenuItemSchema } from '@/lib/schemas';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const items = await db.menuItem.findMany({
    orderBy: [{ category: 'asc' }, { order: 'asc' }],
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, createMenuItemSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const item = await db.menuItem.create({
      data: parsed.data,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

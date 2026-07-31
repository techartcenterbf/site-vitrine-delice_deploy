import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, parseBody, errorResponse } from '@/lib/api-helpers';
import { updateOpeningHoursSchema } from '@/lib/schemas';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const hours = await db.openingHour.findMany({
    orderBy: { order: 'asc' },
  });

  return NextResponse.json({ hours });
}

export async function PUT(request: Request) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const parsed = await parseBody(request, updateOpeningHoursSchema);
  if (!parsed.ok) return parsed.response;

  try {
    for (const hour of parsed.data.hours) {
      await db.openingHour.upsert({
        where: { id: hour.id },
        update: {
          day: hour.day,
          openTime: hour.openTime,
          closeTime: hour.closeTime,
          isClosed: hour.isClosed,
          order: hour.order,
        },
        create: {
          id: hour.id,
          day: hour.day,
          openTime: hour.openTime,
          closeTime: hour.closeTime,
          isClosed: hour.isClosed,
          order: hour.order,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return errorResponse('Erreur serveur');
  }
}

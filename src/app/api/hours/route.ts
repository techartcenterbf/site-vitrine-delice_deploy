import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const hours = await db.openingHour.findMany({
    orderBy: { order: 'asc' },
  });
  return NextResponse.json({ hours });
}

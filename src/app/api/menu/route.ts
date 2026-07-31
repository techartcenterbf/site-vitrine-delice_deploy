import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const items = await db.menuItem.findMany({
    where: { isAvailable: true },
    orderBy: [{ category: 'asc' }, { order: 'asc' }],
  });

  return NextResponse.json({ menu: items });
}

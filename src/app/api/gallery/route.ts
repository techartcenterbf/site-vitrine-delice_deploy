import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const images = await db.galleryImage.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });
  return NextResponse.json({ images });
}

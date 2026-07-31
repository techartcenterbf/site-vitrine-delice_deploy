import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/api-helpers';

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const messages = await db.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ messages });
}

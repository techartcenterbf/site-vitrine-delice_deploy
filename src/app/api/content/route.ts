import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const content = await db.siteContent.findMany();
  const contentMap: Record<string, string> = {};
  for (const item of content) {
    contentMap[item.key] = item.value;
  }
  return NextResponse.json(contentMap);
}

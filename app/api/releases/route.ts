import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { releases } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

export async function GET() {
  try {
    const allReleases = await db.select().from(releases).orderBy(desc(releases.date));
    return NextResponse.json(allReleases);
  } catch (error) {
    console.error('Failed to fetch releases:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, date, info } = body;

    if (!name || !date) {
      return NextResponse.json({ error: 'Name and date are required' }, { status: 400 });
    }

    const [newRelease] = await db.insert(releases).values({
      name,
      date: new Date(date),
      info: info || '',
      stepStates: {},
    }).returning();

    return NextResponse.json(newRelease, { status: 201 });
  } catch (error) {
    console.error('Failed to create release:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

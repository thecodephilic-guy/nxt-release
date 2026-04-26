import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { releases } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { info, stepStates } = body;

    const updateData: Partial<typeof releases.$inferInsert> = {};
    if (info !== undefined) updateData.info = info;
    if (stepStates !== undefined) updateData.stepStates = stepStates;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }

    const [updatedRelease] = await db
      .update(releases)
      .set(updateData)
      .where(eq(releases.id, id))
      .returning();

    if (!updatedRelease) {
      return NextResponse.json({ error: 'Release not found' }, { status: 404 });
    }

    return NextResponse.json(updatedRelease);
  } catch (error) {
    console.error('Failed to update release:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const [deletedRelease] = await db
      .delete(releases)
      .where(eq(releases.id, id))
      .returning();

    if (!deletedRelease) {
      return NextResponse.json({ error: 'Release not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete release:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

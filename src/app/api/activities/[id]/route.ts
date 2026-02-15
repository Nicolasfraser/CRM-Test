import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const include = {
  deal: { select: { id: true, title: true, stage: true } },
  contact: { select: { id: true, name: true } },
  organization: { select: { id: true, name: true } },
  assignedTo: { select: { id: true, name: true } },
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const activity = await prisma.activity.findUnique({ where: { id }, include });
  if (!activity) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(activity);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.type !== undefined) data.type = body.type;
  if (body.subject !== undefined) data.subject = body.subject;
  if (body.note !== undefined) data.note = body.note;
  if (body.dueDate !== undefined) data.dueDate = new Date(body.dueDate);
  if (body.dueTime !== undefined) data.dueTime = body.dueTime;
  if (body.duration !== undefined) data.duration = body.duration;
  if (body.done !== undefined) {
    data.done = body.done;
    data.doneAt = body.done ? new Date() : null;
  }
  if (body.busy !== undefined) data.busy = body.busy;
  if (body.dealId !== undefined) data.dealId = body.dealId || null;
  if (body.contactId !== undefined) data.contactId = body.contactId || null;
  if (body.organizationId !== undefined) data.organizationId = body.organizationId || null;
  if (body.assignedToId !== undefined) data.assignedToId = body.assignedToId || null;

  const activity = await prisma.activity.update({
    where: { id },
    data,
    include,
  });

  return NextResponse.json(activity);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.activity.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true } },
      contacts: { include: { contact: { select: { id: true, name: true, email: true, phone: true, jobTitle: true } } } },
      activities: {
        include: {
          contact: { select: { id: true, name: true } },
          assignedTo: { select: { id: true, name: true } },
          deal: { select: { id: true, title: true, stage: true } },
          organization: { select: { id: true, name: true } },
        },
        orderBy: { dueDate: 'desc' },
      },
    },
  });

  if (!deal) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(deal);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = body.title;
  if (body.value !== undefined) data.value = body.value;
  if (body.currency !== undefined) data.currency = body.currency;
  if (body.stage !== undefined) data.stage = body.stage;
  if (body.status !== undefined) data.status = body.status;
  if (body.organizationId !== undefined) data.organizationId = body.organizationId || null;
  if (body.expectedCloseDate !== undefined) data.expectedCloseDate = body.expectedCloseDate ? new Date(body.expectedCloseDate) : null;

  const deal = await prisma.deal.update({
    where: { id },
    data,
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(deal);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.deal.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

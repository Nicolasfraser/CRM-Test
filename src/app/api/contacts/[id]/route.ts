import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true } },
      deals: { include: { deal: { select: { id: true, title: true, stage: true, value: true, currency: true } } } },
      activities: {
        include: {
          deal: { select: { id: true, title: true, stage: true } },
          contact: { select: { id: true, name: true } },
          organization: { select: { id: true, name: true } },
          assignedTo: { select: { id: true, name: true } },
        },
        orderBy: { dueDate: 'desc' },
      },
    },
  });

  if (!contact) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(contact);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.email !== undefined) data.email = body.email;
  if (body.phone !== undefined) data.phone = body.phone;
  if (body.jobTitle !== undefined) data.jobTitle = body.jobTitle;
  if (body.organizationId !== undefined) data.organizationId = body.organizationId || null;

  const contact = await prisma.contact.update({
    where: { id },
    data,
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(contact);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.contact.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

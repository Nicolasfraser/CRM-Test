import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const org = await prisma.organization.findUnique({
    where: { id },
    include: {
      contacts: {
        include: { organization: { select: { id: true, name: true } } },
      },
      deals: {
        include: {
          organization: { select: { id: true, name: true } },
          contacts: { include: { contact: { select: { id: true, name: true, email: true } } } },
        },
      },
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

  if (!org) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(org);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.address !== undefined) data.address = body.address;
  if (body.phone !== undefined) data.phone = body.phone;
  if (body.website !== undefined) data.website = body.website;

  const org = await prisma.organization.update({ where: { id }, data });
  return NextResponse.json(org);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.organization.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

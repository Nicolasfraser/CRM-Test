import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const contacts = await prisma.contact.findMany({
    include: {
      organization: { select: { id: true, name: true } },
      deals: { include: { deal: { select: { id: true, title: true, stage: true } } } },
      _count: { select: { activities: true } },
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(contacts);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const contact = await prisma.contact.create({
    data: {
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      jobTitle: body.jobTitle || null,
      organizationId: body.organizationId || null,
    },
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(contact, { status: 201 });
}

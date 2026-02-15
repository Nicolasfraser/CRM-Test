import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const stage = req.nextUrl.searchParams.get('stage');
  const status = req.nextUrl.searchParams.get('status');

  const where: Record<string, unknown> = {};
  if (stage) where.stage = stage;
  if (status) where.status = status;

  const deals = await prisma.deal.findMany({
    where,
    include: {
      organization: { select: { id: true, name: true } },
      contacts: { include: { contact: { select: { id: true, name: true, email: true } } } },
      activities: {
        where: { done: false },
        orderBy: { dueDate: 'asc' },
        take: 1,
        include: {
          contact: { select: { id: true, name: true } },
        },
      },
      _count: { select: { activities: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json(deals);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const deal = await prisma.deal.create({
    data: {
      title: body.title,
      value: body.value || null,
      currency: body.currency || 'USD',
      stage: body.stage || 'Lead',
      status: body.status || 'open',
      organizationId: body.organizationId || null,
      expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : null,
    },
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  // Link contacts if provided
  if (body.contactIds?.length) {
    await prisma.dealContact.createMany({
      data: body.contactIds.map((contactId: string) => ({
        dealId: deal.id,
        contactId,
      })),
    });
  }

  return NextResponse.json(deal, { status: 201 });
}

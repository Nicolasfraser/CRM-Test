import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const include = {
  deal: { select: { id: true, title: true, stage: true } },
  contact: { select: { id: true, name: true } },
  organization: { select: { id: true, name: true } },
  assignedTo: { select: { id: true, name: true } },
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const filter = searchParams.get('filter'); // todo, done, overdue
  const dealId = searchParams.get('dealId');
  const contactId = searchParams.get('contactId');
  const organizationId = searchParams.get('organizationId');
  const dateFrom = searchParams.get('dateFrom');
  const dateTo = searchParams.get('dateTo');
  const type = searchParams.get('type');

  const where: Record<string, unknown> = {};

  if (filter === 'todo') {
    where.done = false;
    where.dueDate = { gte: new Date(new Date().setHours(0, 0, 0, 0)) };
  } else if (filter === 'done') {
    where.done = true;
  } else if (filter === 'overdue') {
    where.done = false;
    where.dueDate = { lt: new Date(new Date().setHours(0, 0, 0, 0)) };
  }

  if (dealId) where.dealId = dealId;
  if (contactId) where.contactId = contactId;
  if (organizationId) where.organizationId = organizationId;
  if (type) where.type = type;

  if (dateFrom || dateTo) {
    where.dueDate = {
      ...(where.dueDate as object || {}),
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo + 'T23:59:59.999Z') } : {}),
    };
  }

  const activities = await prisma.activity.findMany({
    where,
    include,
    orderBy: { dueDate: 'asc' },
  });

  return NextResponse.json(activities);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const activity = await prisma.activity.create({
    data: {
      type: body.type || 'task',
      subject: body.subject,
      note: body.note || null,
      dueDate: new Date(body.dueDate),
      dueTime: body.dueTime || null,
      duration: body.duration || null,
      busy: body.busy || false,
      dealId: body.dealId || null,
      contactId: body.contactId || null,
      organizationId: body.organizationId || null,
      assignedToId: body.assignedToId || null,
    },
    include,
  });

  return NextResponse.json(activity, { status: 201 });
}

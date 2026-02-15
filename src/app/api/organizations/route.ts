import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const organizations = await prisma.organization.findMany({
    include: {
      _count: { select: { contacts: true, deals: true, activities: true } },
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(organizations);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const org = await prisma.organization.create({
    data: {
      name: body.name,
      address: body.address || null,
      phone: body.phone || null,
      website: body.website || null,
    },
  });

  return NextResponse.json(org, { status: 201 });
}

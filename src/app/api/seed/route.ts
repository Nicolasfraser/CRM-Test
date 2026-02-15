import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST() {
  // Clean existing data
  await prisma.activity.deleteMany();
  await prisma.dealContact.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const user1 = await prisma.user.create({
    data: { name: 'John Doe', email: 'john@company.com' },
  });

  const user2 = await prisma.user.create({
    data: { name: 'Sarah Miller', email: 'sarah@company.com' },
  });

  // Create organizations
  const org1 = await prisma.organization.create({
    data: { name: 'Acme Corporation', address: '123 Main St, San Francisco, CA', phone: '+1 (555) 100-2000', website: 'acme.com' },
  });

  const org2 = await prisma.organization.create({
    data: { name: 'TechStart Inc', address: '456 Innovation Ave, Austin, TX', phone: '+1 (555) 200-3000', website: 'techstart.io' },
  });

  const org3 = await prisma.organization.create({
    data: { name: 'Global Solutions Ltd', address: '789 Commerce Blvd, New York, NY', phone: '+1 (555) 300-4000', website: 'globalsolutions.com' },
  });

  const org4 = await prisma.organization.create({
    data: { name: 'Pinnacle Dynamics', address: '321 Summit Dr, Denver, CO', phone: '+1 (555) 400-5000', website: 'pinnacledynamics.com' },
  });

  // Create contacts
  const contact1 = await prisma.contact.create({
    data: { name: 'Alice Johnson', email: 'alice@acme.com', phone: '+1 (555) 111-1111', jobTitle: 'VP of Sales', organizationId: org1.id },
  });

  const contact2 = await prisma.contact.create({
    data: { name: 'Bob Smith', email: 'bob@acme.com', phone: '+1 (555) 111-2222', jobTitle: 'CTO', organizationId: org1.id },
  });

  const contact3 = await prisma.contact.create({
    data: { name: 'Carol Williams', email: 'carol@techstart.io', phone: '+1 (555) 222-1111', jobTitle: 'CEO', organizationId: org2.id },
  });

  const contact4 = await prisma.contact.create({
    data: { name: 'David Brown', email: 'david@globalsolutions.com', phone: '+1 (555) 333-1111', jobTitle: 'Procurement Manager', organizationId: org3.id },
  });

  const contact5 = await prisma.contact.create({
    data: { name: 'Eva Chen', email: 'eva@pinnacle.com', phone: '+1 (555) 444-1111', jobTitle: 'Director of Operations', organizationId: org4.id },
  });

  const contact6 = await prisma.contact.create({
    data: { name: 'Frank Garcia', email: 'frank@techstart.io', phone: '+1 (555) 222-2222', jobTitle: 'Head of Engineering', organizationId: org2.id },
  });

  // Create deals
  const deal1 = await prisma.deal.create({
    data: { title: 'Acme Enterprise License', value: 85000, stage: 'Proposal', organizationId: org1.id, expectedCloseDate: new Date('2026-03-15') },
  });

  const deal2 = await prisma.deal.create({
    data: { title: 'TechStart Platform Integration', value: 42000, stage: 'Qualified', organizationId: org2.id, expectedCloseDate: new Date('2026-04-01') },
  });

  const deal3 = await prisma.deal.create({
    data: { title: 'Global Solutions Consulting', value: 120000, stage: 'Negotiation', organizationId: org3.id, expectedCloseDate: new Date('2026-02-28') },
  });

  const deal4 = await prisma.deal.create({
    data: { title: 'Pinnacle SaaS Migration', value: 65000, stage: 'Lead', organizationId: org4.id },
  });

  const deal5 = await prisma.deal.create({
    data: { title: 'Acme Support Contract', value: 24000, stage: 'Lead', organizationId: org1.id },
  });

  const deal6 = await prisma.deal.create({
    data: { title: 'TechStart Security Audit', value: 18000, stage: 'Proposal', organizationId: org2.id, expectedCloseDate: new Date('2026-03-20') },
  });

  const deal7 = await prisma.deal.create({
    data: { title: 'Global Solutions Training Program', value: 35000, stage: 'Closed Won', status: 'won', organizationId: org3.id },
  });

  // Link contacts to deals
  await prisma.dealContact.createMany({
    data: [
      { dealId: deal1.id, contactId: contact1.id },
      { dealId: deal1.id, contactId: contact2.id },
      { dealId: deal2.id, contactId: contact3.id },
      { dealId: deal2.id, contactId: contact6.id },
      { dealId: deal3.id, contactId: contact4.id },
      { dealId: deal4.id, contactId: contact5.id },
      { dealId: deal5.id, contactId: contact1.id },
      { dealId: deal6.id, contactId: contact3.id },
      { dealId: deal7.id, contactId: contact4.id },
    ],
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const addDays = (d: Date, n: number) => {
    const result = new Date(d);
    result.setDate(result.getDate() + n);
    return result;
  };

  const activities = [
    { type: 'call', subject: 'Follow up on proposal pricing', dueDate: addDays(today, -3), dueTime: '10:00', duration: 30, dealId: deal1.id, contactId: contact1.id, organizationId: org1.id, assignedToId: user1.id },
    { type: 'email', subject: 'Send revised contract terms', dueDate: addDays(today, -1), dueTime: '14:00', dealId: deal3.id, contactId: contact4.id, organizationId: org3.id, assignedToId: user1.id },
    { type: 'meeting', subject: 'Product demo with Carol', dueDate: today, dueTime: '09:30', duration: 60, dealId: deal2.id, contactId: contact3.id, organizationId: org2.id, assignedToId: user1.id, note: 'Demo the new dashboard features and API integration capabilities.' },
    { type: 'call', subject: 'Check in on migration timeline', dueDate: today, dueTime: '11:00', duration: 15, dealId: deal4.id, contactId: contact5.id, organizationId: org4.id, assignedToId: user1.id },
    { type: 'task', subject: 'Prepare Q1 pipeline report', dueDate: today, dueTime: '15:00', assignedToId: user1.id },
    { type: 'lunch', subject: 'Lunch with David to discuss expansion', dueDate: today, dueTime: '12:30', duration: 90, dealId: deal3.id, contactId: contact4.id, organizationId: org3.id, assignedToId: user1.id, busy: true },
    { type: 'meeting', subject: 'Contract review meeting', dueDate: addDays(today, 1), dueTime: '10:00', duration: 45, dealId: deal1.id, contactId: contact1.id, organizationId: org1.id, assignedToId: user1.id, note: 'Review final contract terms with Alice before sending to legal.' },
    { type: 'call', subject: 'Discovery call with Eva', dueDate: addDays(today, 1), dueTime: '14:00', duration: 30, dealId: deal4.id, contactId: contact5.id, organizationId: org4.id, assignedToId: user2.id },
    { type: 'email', subject: 'Send security audit proposal', dueDate: addDays(today, 2), dueTime: '09:00', dealId: deal6.id, contactId: contact3.id, organizationId: org2.id, assignedToId: user1.id },
    { type: 'deadline', subject: 'Proposal submission deadline', dueDate: addDays(today, 3), dealId: deal1.id, organizationId: org1.id, assignedToId: user1.id },
    { type: 'meeting', subject: 'Technical deep dive with Frank', dueDate: addDays(today, 4), dueTime: '11:00', duration: 90, dealId: deal2.id, contactId: contact6.id, organizationId: org2.id, assignedToId: user2.id, note: 'Cover API authentication, data migration, and deployment strategy.' },
    { type: 'task', subject: 'Update CRM pipeline stages', dueDate: addDays(today, 4), assignedToId: user1.id },
    { type: 'call', subject: 'Negotiate final pricing', dueDate: addDays(today, 5), dueTime: '16:00', duration: 30, dealId: deal3.id, contactId: contact4.id, organizationId: org3.id, assignedToId: user1.id },
    { type: 'meeting', subject: 'Quarterly business review', dueDate: addDays(today, 7), dueTime: '10:00', duration: 120, dealId: deal5.id, contactId: contact1.id, organizationId: org1.id, assignedToId: user1.id, busy: true },
    { type: 'email', subject: 'Share onboarding materials', dueDate: addDays(today, 6), dealId: deal4.id, contactId: contact5.id, organizationId: org4.id, assignedToId: user2.id },
    { type: 'call', subject: 'Initial discovery call', dueDate: addDays(today, -10), dueTime: '09:00', duration: 30, done: true, doneAt: addDays(today, -10), dealId: deal1.id, contactId: contact1.id, organizationId: org1.id, assignedToId: user1.id },
    { type: 'meeting', subject: 'Requirements gathering session', dueDate: addDays(today, -7), dueTime: '14:00', duration: 60, done: true, doneAt: addDays(today, -7), dealId: deal2.id, contactId: contact3.id, organizationId: org2.id, assignedToId: user1.id },
    { type: 'email', subject: 'Sent initial proposal', dueDate: addDays(today, -5), done: true, doneAt: addDays(today, -5), dealId: deal3.id, contactId: contact4.id, organizationId: org3.id, assignedToId: user1.id },
    { type: 'task', subject: 'Complete competitor analysis', dueDate: addDays(today, -4), done: true, doneAt: addDays(today, -4), assignedToId: user2.id },
    { type: 'lunch', subject: 'Welcome lunch with Carol', dueDate: addDays(today, -6), dueTime: '12:00', duration: 60, done: true, doneAt: addDays(today, -6), dealId: deal2.id, contactId: contact3.id, organizationId: org2.id, assignedToId: user1.id },
  ];

  for (const activity of activities) {
    await prisma.activity.create({ data: activity });
  }

  return NextResponse.json({
    message: 'Seed data created successfully!',
    counts: {
      users: 2,
      organizations: 4,
      contacts: 6,
      deals: 7,
      activities: activities.length,
    },
  });
}

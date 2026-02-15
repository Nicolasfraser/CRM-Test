export type ActivityType = 'call' | 'meeting' | 'email' | 'task' | 'deadline' | 'lunch';

export interface ActivityTypeConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}

export const ACTIVITY_TYPES: Record<ActivityType, ActivityTypeConfig> = {
  call: { label: 'Call', icon: 'Phone', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  meeting: { label: 'Meeting', icon: 'Calendar', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  email: { label: 'Email', icon: 'Mail', color: 'text-green-600', bgColor: 'bg-green-100' },
  task: { label: 'Task', icon: 'CheckSquare', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  deadline: { label: 'Deadline', icon: 'Clock', color: 'text-red-600', bgColor: 'bg-red-100' },
  lunch: { label: 'Lunch', icon: 'Coffee', color: 'text-amber-600', bgColor: 'bg-amber-100' },
};

export const PIPELINE_STAGES = [
  'Lead',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export interface ActivityWithRelations {
  id: string;
  type: string;
  subject: string;
  note: string | null;
  dueDate: string;
  dueTime: string | null;
  duration: number | null;
  done: boolean;
  doneAt: string | null;
  busy: boolean;
  dealId: string | null;
  contactId: string | null;
  organizationId: string | null;
  assignedToId: string | null;
  createdAt: string;
  updatedAt: string;
  deal?: { id: string; title: string; stage: string } | null;
  contact?: { id: string; name: string } | null;
  organization?: { id: string; name: string } | null;
  assignedTo?: { id: string; name: string } | null;
}

export interface DealWithRelations {
  id: string;
  title: string;
  value: number | null;
  currency: string;
  stage: string;
  status: string;
  organizationId: string | null;
  expectedCloseDate: string | null;
  createdAt: string;
  updatedAt: string;
  organization?: { id: string; name: string } | null;
  contacts?: { contact: { id: string; name: string; email: string | null } }[];
  activities?: ActivityWithRelations[];
  _count?: { activities: number };
}

export interface ContactWithRelations {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  organizationId: string | null;
  createdAt: string;
  updatedAt: string;
  organization?: { id: string; name: string } | null;
  deals?: { deal: { id: string; title: string; stage: string; value?: number | null; currency?: string } }[];
  activities?: ActivityWithRelations[];
}

export interface OrganizationWithRelations {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  createdAt: string;
  updatedAt: string;
  contacts?: ContactWithRelations[];
  deals?: DealWithRelations[];
  activities?: ActivityWithRelations[];
}

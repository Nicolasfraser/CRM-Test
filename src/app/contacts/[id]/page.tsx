'use client';

import { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Building2,
  Mail,
  Phone,
  Briefcase,
  User,
  AlertCircle,
} from 'lucide-react';
import ActivityRow from '@/components/ActivityRow';
import ActivityIcon from '@/components/ActivityIcon';
import { useApp, useToggleDone } from '@/components/AppShell';
import { formatCurrency, formatRelativeDate, isOverdue, cn } from '@/lib/utils';
import type { ContactWithRelations, ActivityWithRelations } from '@/types';

const STAGE_COLORS: Record<string, string> = {
  Lead: 'bg-gray-100 text-gray-700',
  Qualified: 'bg-blue-100 text-blue-700',
  Proposal: 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-green-100 text-green-700',
  'Closed Lost': 'bg-red-100 text-red-700',
};

export default function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { openActivityModal, refreshKey } = useApp();
  const toggleDone = useToggleDone();

  const [contact, setContact] = useState<ContactWithRelations | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchContact = useCallback(async () => {
    try {
      const res = await fetch(`/api/contacts/${id}`);
      if (res.ok) {
        const data = await res.json();
        setContact(data);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContact();
  }, [fetchContact, refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link href="/contacts" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={16} /> Back to contacts
        </Link>
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400">Contact not found</p>
        </div>
      </div>
    );
  }

  const activities = contact.activities || [];
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
  );

  const upcomingActivities = activities
    .filter((a) => !a.done && new Date(a.dueDate) >= new Date(new Date().toDateString()))
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const nextActivity = upcomingActivities[0] || null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back link */}
      <Link href="/contacts" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to contacts
      </Link>

      {/* Next Activity Indicator */}
      {nextActivity ? (
        <div className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 px-4 py-3">
          <ActivityIcon type={nextActivity.type} size={14} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{nextActivity.subject}</p>
            <p className="text-xs text-gray-500">
              Next activity - {formatRelativeDate(nextActivity.dueDate)}
            </p>
          </div>
          {nextActivity.assignedTo && (
            <div
              className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-medium text-indigo-600 flex-shrink-0"
              title={nextActivity.assignedTo.name}
            >
              {nextActivity.assignedTo.name.split(' ').map((n) => n[0]).join('')}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 bg-amber-50 rounded-xl border border-amber-200 px-4 py-3">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-700">No activities scheduled</p>
            <p className="text-xs text-amber-600">Schedule an activity to keep things moving</p>
          </div>
          <button
            onClick={() =>
              openActivityModal({
                prefillContactId: contact.id,
                prefillOrgId: contact.organizationId || undefined,
              })
            }
            className="text-xs font-medium text-amber-700 hover:text-amber-800 bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            Schedule now
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-lg font-semibold text-indigo-600 flex-shrink-0">
              {contact.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 truncate">{contact.name}</h1>

              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {/* Job title */}
                {contact.jobTitle && (
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Briefcase size={14} className="text-gray-400" />
                    {contact.jobTitle}
                  </div>
                )}

                {/* Email */}
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
                  >
                    <Mail size={14} className="text-gray-400" />
                    {contact.email}
                  </a>
                )}

                {/* Phone */}
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
                  >
                    <Phone size={14} className="text-gray-400" />
                    {contact.phone}
                  </a>
                )}

                {/* Organization */}
                {contact.organization && (
                  <Link
                    href={`/organizations/${contact.organization.id}`}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
                  >
                    <Building2 size={14} className="text-gray-400" />
                    {contact.organization.name}
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* + Activity button */}
          <button
            onClick={() =>
              openActivityModal({
                prefillContactId: contact.id,
                prefillOrgId: contact.organizationId || undefined,
              })
            }
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex-shrink-0 shadow-sm"
          >
            <Plus size={16} />
            Activity
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Activity Timeline - 2 cols */}
        <div className="col-span-2">
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">
                Activities ({activities.length})
              </h2>
            </div>
            {sortedActivities.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-gray-400">No activities yet</p>
                <button
                  onClick={() =>
                    openActivityModal({
                      prefillContactId: contact.id,
                      prefillOrgId: contact.organizationId || undefined,
                    })
                  }
                  className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Schedule the first activity
                </button>
              </div>
            ) : (
              <div>
                {sortedActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className={cn(
                      isOverdue(activity.dueDate, activity.done) && 'bg-red-50/50'
                    )}
                  >
                    <ActivityRow
                      activity={activity}
                      onToggleDone={toggleDone}
                      onEdit={(act) => openActivityModal({ activity: act })}
                      showDeal={true}
                      showContact={false}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Deals sidebar - 1 col */}
        <div>
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">
                Deals ({contact.deals?.length || 0})
              </h2>
            </div>
            {(!contact.deals || contact.deals.length === 0) ? (
              <div className="p-6 text-center">
                <p className="text-sm text-gray-400">No linked deals</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {contact.deals.map(({ deal }) => (
                  <Link
                    key={deal.id}
                    href={`/deals/${deal.id}`}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{deal.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium',
                            STAGE_COLORS[deal.stage] || 'bg-gray-100 text-gray-700'
                          )}
                        >
                          {deal.stage}
                        </span>
                        {deal.value !== undefined && deal.value !== null && (
                          <span className="text-xs text-gray-500 font-medium">
                            {formatCurrency(deal.value, deal.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Briefcase size={14} className="text-gray-300 flex-shrink-0 mt-1" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Building2,
  Users,
  Handshake,
  Globe,
  MapPin,
  Phone,
} from 'lucide-react';
import ActivityRow from '@/components/ActivityRow';
import { useApp, useToggleDone } from '@/components/AppShell';
import { formatCurrency, formatRelativeDate } from '@/lib/utils';
import type { OrganizationWithRelations, ActivityWithRelations } from '@/types';

const STAGE_COLORS: Record<string, string> = {
  Lead: 'bg-gray-100 text-gray-700',
  Qualified: 'bg-blue-100 text-blue-700',
  Proposal: 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-green-100 text-green-700',
  'Closed Lost': 'bg-red-100 text-red-700',
};

export default function OrganizationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { openActivityModal, refreshKey } = useApp();
  const toggleDone = useToggleDone();

  const [org, setOrg] = useState<OrganizationWithRelations | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrg = useCallback(async () => {
    try {
      const res = await fetch(`/api/organizations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setOrg(data);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrg();
  }, [fetchOrg, refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link href="/organizations" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={16} /> Back to organizations
        </Link>
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400">Organization not found</p>
        </div>
      </div>
    );
  }

  // Aggregate all activities from org-level, contacts, and deals
  const activityMap = new Map<string, ActivityWithRelations>();

  (org.activities || []).forEach((a) => activityMap.set(a.id, a));
  (org.contacts || []).forEach((contact) => {
    (contact.activities || []).forEach((a) => activityMap.set(a.id, a));
  });
  (org.deals || []).forEach((deal) => {
    (deal.activities || []).forEach((a) => activityMap.set(a.id, a));
  });

  const allActivities = Array.from(activityMap.values()).sort(
    (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
  );

  const contacts = org.contacts || [];
  const deals = org.deals || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back link */}
      <Link href="/organizations" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to organizations
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Building2 size={24} className="text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 truncate">{org.name}</h1>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {org.address && (
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                    <span>{org.address}</span>
                  </div>
                )}
                {org.phone && (
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Phone size={14} className="text-gray-400 flex-shrink-0" />
                    <span>{org.phone}</span>
                  </div>
                )}
                {org.website && (
                  <a
                    href={org.website.startsWith('http') ? org.website : `https://${org.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    <Globe size={14} className="flex-shrink-0" />
                    <span>{org.website}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* + Activity button */}
          <button
            onClick={() => openActivityModal({ prefillOrgId: org.id })}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex-shrink-0 shadow-sm"
          >
            <Plus size={16} />
            Activity
          </button>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">
            Activity Timeline ({allActivities.length})
          </h2>
        </div>
        {allActivities.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-gray-400">No activities yet</p>
            <button
              onClick={() => openActivityModal({ prefillOrgId: org.id })}
              className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Schedule the first activity
            </button>
          </div>
        ) : (
          <div>
            {allActivities.map((activity) => (
              <ActivityRow
                key={activity.id}
                activity={activity}
                onToggleDone={toggleDone}
                onEdit={(act) => openActivityModal({ activity: act })}
                showDeal={true}
                showContact={true}
              />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Contacts Section */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-50">
            <Users size={16} className="text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-900">
              Contacts ({contacts.length})
            </h2>
          </div>
          {contacts.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-gray-400">No contacts yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {contacts.map((contact) => (
                <Link
                  key={contact.id}
                  href={`/contacts/${contact.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-600 flex-shrink-0">
                    {contact.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{contact.name}</p>
                    {contact.jobTitle && (
                      <p className="text-xs text-gray-400 truncate">{contact.jobTitle}</p>
                    )}
                    {contact.email && (
                      <p className="text-xs text-gray-400 truncate">{contact.email}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Deals Section */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-50">
            <Handshake size={16} className="text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-900">
              Deals ({deals.length})
            </h2>
          </div>
          {deals.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-gray-400">No deals yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {deals.map((deal) => (
                <Link
                  key={deal.id}
                  href={`/deals/${deal.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{deal.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          STAGE_COLORS[deal.stage] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {deal.stage}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        {formatCurrency(deal.value, deal.currency)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

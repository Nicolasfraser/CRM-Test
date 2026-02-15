'use client';

import { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import {
  Plus,
  Building2,
  User,
  ArrowLeft,
  AlertCircle,
  DollarSign,
  CalendarClock,
  ChevronDown,
} from 'lucide-react';
import ActivityRow from '@/components/ActivityRow';
import ActivityIcon from '@/components/ActivityIcon';
import { useApp, useToggleDone } from '@/components/AppShell';
import { formatCurrency, formatRelativeDate, isOverdue, cn } from '@/lib/utils';
import { PIPELINE_STAGES } from '@/types';
import type { ActivityWithRelations } from '@/types';

interface DealWithRelations {
  id: string;
  title: string;
  value: number | null;
  currency: string;
  stage: string;
  status: string;
  organizationId: string | null;
  expectedCloseDate: string | null;
  organization?: { id: string; name: string } | null;
  contacts?: { contact: { id: string; name: string; email: string | null; phone: string | null; jobTitle: string | null } }[];
  activities?: ActivityWithRelations[];
}

const STAGE_COLORS: Record<string, string> = {
  Lead: 'bg-gray-100 text-gray-700',
  Qualified: 'bg-blue-100 text-blue-700',
  Proposal: 'bg-purple-100 text-purple-700',
  Negotiation: 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-green-100 text-green-700',
  'Closed Lost': 'bg-red-100 text-red-700',
};

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-50 text-blue-700 border-blue-200',
  won: 'bg-green-50 text-green-700 border-green-200',
  lost: 'bg-red-50 text-red-700 border-red-200',
};

export default function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { openActivityModal, refreshKey, triggerRefresh } = useApp();
  const toggleDone = useToggleDone();

  const [deal, setDeal] = useState<DealWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState('');
  const [stageDropdownOpen, setStageDropdownOpen] = useState(false);

  const fetchDeal = useCallback(async () => {
    try {
      const res = await fetch(`/api/deals/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDeal(data);
        setTitleValue(data.title);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDeal();
  }, [fetchDeal, refreshKey]);

  const updateDeal = async (updates: Partial<DealWithRelations>) => {
    const res = await fetch(`/api/deals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const updated = await res.json();
      setDeal(updated);
      setTitleValue(updated.title);
    }
  };

  const handleTitleSave = () => {
    if (titleValue.trim() && titleValue !== deal?.title) {
      updateDeal({ title: titleValue.trim() });
    }
    setEditingTitle(false);
  };

  const handleStageChange = (stage: string) => {
    updateDeal({ stage });
    setStageDropdownOpen(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link href="/pipeline" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft size={16} /> Back to pipeline
        </Link>
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <p className="text-gray-400">Deal not found</p>
        </div>
      </div>
    );
  }

  const activities = deal.activities || [];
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
      <Link href="/pipeline" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to pipeline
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
            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-medium text-indigo-600 flex-shrink-0" title={nextActivity.assignedTo.name}>
              {nextActivity.assignedTo.name.split(' ').map((n) => n[0]).join('')}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 bg-amber-50 rounded-xl border border-amber-200 px-4 py-3">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-700">No activities scheduled</p>
            <p className="text-xs text-amber-600">Schedule an activity to keep this deal moving forward</p>
          </div>
          <button
            onClick={() => openActivityModal({ prefillDealId: deal.id, prefillOrgId: deal.organizationId || undefined })}
            className="text-xs font-medium text-amber-700 hover:text-amber-800 bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            Schedule now
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {/* Editable title */}
            {editingTitle ? (
              <input
                autoFocus
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleSave();
                  if (e.key === 'Escape') {
                    setTitleValue(deal.title);
                    setEditingTitle(false);
                  }
                }}
                className="text-2xl font-bold text-gray-900 w-full border-b-2 border-indigo-500 outline-none bg-transparent pb-0.5"
              />
            ) : (
              <h1
                onClick={() => setEditingTitle(true)}
                className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-indigo-600 transition-colors truncate"
                title="Click to edit"
              >
                {deal.title}
              </h1>
            )}

            <div className="flex items-center gap-3 mt-3 flex-wrap">
              {/* Stage selector */}
              <div className="relative">
                <button
                  onClick={() => setStageDropdownOpen(!stageDropdownOpen)}
                  className={cn(
                    'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors',
                    STAGE_COLORS[deal.stage] || 'bg-gray-100 text-gray-700'
                  )}
                >
                  {deal.stage}
                  <ChevronDown size={12} />
                </button>
                {stageDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setStageDropdownOpen(false)} />
                    <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[160px]">
                      {PIPELINE_STAGES.map((stage) => (
                        <button
                          key={stage}
                          onClick={() => handleStageChange(stage)}
                          className={cn(
                            'w-full text-left px-3 py-1.5 text-sm hover:bg-gray-50 transition-colors',
                            deal.stage === stage && 'font-medium text-indigo-600 bg-indigo-50'
                          )}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Status */}
              <span
                className={cn(
                  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize',
                  STATUS_COLORS[deal.status] || 'bg-gray-50 text-gray-700 border-gray-200'
                )}
              >
                {deal.status}
              </span>

              {/* Value */}
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <DollarSign size={14} className="text-gray-400" />
                <span className="font-semibold">{formatCurrency(deal.value, deal.currency)}</span>
              </div>

              {/* Organization */}
              {deal.organization && (
                <Link
                  href={`/organizations/${deal.organization.id}`}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
                >
                  <Building2 size={14} />
                  {deal.organization.name}
                </Link>
              )}

              {/* Expected close date */}
              {deal.expectedCloseDate && (
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <CalendarClock size={13} />
                  Expected close: {new Date(deal.expectedCloseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              )}
            </div>
          </div>

          {/* + Activity button */}
          <button
            onClick={() => openActivityModal({ prefillDealId: deal.id, prefillOrgId: deal.organizationId || undefined })}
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
                  onClick={() => openActivityModal({ prefillDealId: deal.id, prefillOrgId: deal.organizationId || undefined })}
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
                      showDeal={false}
                      showContact={true}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Contacts sidebar - 1 col */}
        <div>
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">
                Contacts ({deal.contacts?.length || 0})
              </h2>
            </div>
            {(!deal.contacts || deal.contacts.length === 0) ? (
              <div className="p-6 text-center">
                <p className="text-sm text-gray-400">No contacts linked</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {deal.contacts.map(({ contact }) => (
                  <Link
                    key={contact.id}
                    href={`/contacts/${contact.id}`}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-600 flex-shrink-0 mt-0.5">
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
                      {contact.phone && (
                        <p className="text-xs text-gray-400">{contact.phone}</p>
                      )}
                    </div>
                    <User size={14} className="text-gray-300 flex-shrink-0 mt-1" />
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

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Filter, CheckCheck, ListTodo, AlertCircle, CheckCircle2, LayoutList, ChevronDown } from 'lucide-react';
import ActivityRow from '@/components/ActivityRow';
import { useApp, useToggleDone } from '@/components/AppShell';
import { ACTIVITY_TYPES } from '@/types';
import type { ActivityWithRelations, ActivityType } from '@/types';

type Tab = 'todo' | 'overdue' | 'done' | 'all';

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: 'todo', label: 'To Do', icon: ListTodo },
  { key: 'overdue', label: 'Overdue', icon: AlertCircle },
  { key: 'done', label: 'Done', icon: CheckCircle2 },
  { key: 'all', label: 'All', icon: LayoutList },
];

export default function ActivitiesPage() {
  const { openActivityModal, refreshKey } = useApp();
  const toggleDone = useToggleDone();

  const [activeTab, setActiveTab] = useState<Tab>('todo');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [activities, setActivities] = useState<ActivityWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();

    if (activeTab !== 'all') {
      params.set('filter', activeTab);
    }
    if (typeFilter) {
      params.set('type', typeFilter);
    }

    const res = await fetch(`/api/activities?${params.toString()}`);
    const data = await res.json();
    setActivities(data);
    setLoading(false);
    setSelectedIds(new Set());
  }, [activeTab, typeFilter]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities, refreshKey]);

  const counts = useMemo(() => {
    return {
      todo: activities.length,
      overdue: activities.length,
      done: activities.length,
      all: activities.length,
    };
  }, [activities]);

  const handleToggleDone = useCallback(
    async (id: string, done: boolean) => {
      await toggleDone(id, done);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
    [toggleDone]
  );

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === activities.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(activities.map((a) => a.id)));
    }
  }, [selectedIds.size, activities]);

  const handleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleBulkMarkDone = useCallback(async () => {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);

    const promises = Array.from(selectedIds).map((id) =>
      fetch(`/api/activities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: true, doneAt: new Date().toISOString() }),
      })
    );

    await Promise.all(promises);
    setBulkLoading(false);
    setSelectedIds(new Set());
    fetchActivities();
  }, [selectedIds, fetchActivities]);

  const allSelected = activities.length > 0 && selectedIds.size === activities.length;
  const someSelected = selectedIds.size > 0 && selectedIds.size < activities.length;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activities</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage your calls, meetings, tasks, and more.
          </p>
        </div>
        <button
          onClick={() => openActivityModal()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Activity
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                isActive
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={14} className={isActive && tab.key === 'overdue' ? 'text-red-500' : ''} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters & Bulk Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="appearance-none pl-8 pr-7 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer"
            >
              <option value="">All types</option>
              {(Object.entries(ACTIVITY_TYPES) as [ActivityType, (typeof ACTIVITY_TYPES)[ActivityType]][]).map(
                ([key, config]) => (
                  <option key={key} value={key}>
                    {config.label}
                  </option>
                )
              )}
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Bulk actions */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              {selectedIds.size} selected
            </span>
            <button
              onClick={handleBulkMarkDone}
              disabled={bulkLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
            >
              <CheckCheck size={14} />
              {bulkLoading ? 'Marking...' : 'Mark as done'}
            </button>
          </div>
        )}
      </div>

      {/* Activities List */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Table header */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-100 bg-gray-50/50">
          <input
            type="checkbox"
            checked={allSelected}
            ref={(el) => {
              if (el) el.indeterminate = someSelected;
            }}
            onChange={handleSelectAll}
            className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
          />
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex-1">
            Subject
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider w-[120px] text-right hidden sm:block">
            Deal
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider w-[100px] text-right hidden sm:block">
            Contact
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider w-[80px] text-right">
            Due
          </span>
          <div className="w-5 flex-shrink-0" />
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <ListTodo size={32} className="text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 mb-1">No activities found</p>
            <p className="text-xs text-gray-300">
              {activeTab === 'todo' && 'All caught up! Schedule a new activity to stay productive.'}
              {activeTab === 'overdue' && 'No overdue activities. Great job staying on track!'}
              {activeTab === 'done' && 'No completed activities yet.'}
              {activeTab === 'all' && 'Get started by creating your first activity.'}
            </p>
            <button
              onClick={() => openActivityModal()}
              className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              + New Activity
            </button>
          </div>
        ) : (
          <div>
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center">
                <div className="pl-4 flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(activity.id)}
                    onChange={() => handleSelect(activity.id)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
                  />
                </div>
                <div className="flex-1 min-w-0 -ml-8">
                  <ActivityRow
                    activity={activity}
                    onToggleDone={handleToggleDone}
                    onEdit={(act) => openActivityModal({ activity: act })}
                    showDeal
                    showContact
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && activities.length > 0 && (
        <div className="text-xs text-gray-400 text-center pb-4">
          Showing {activities.length} {activities.length === 1 ? 'activity' : 'activities'}
        </div>
      )}
    </div>
  );
}

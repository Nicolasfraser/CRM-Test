'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Users,
  Building2,
  ListTodo,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import ActivityRow from '@/components/ActivityRow';
import ActivityIcon from '@/components/ActivityIcon';
import { useApp, useToggleDone } from '@/components/AppShell';
import { formatRelativeDate, isOverdue, formatCurrency } from '@/lib/utils';
import type { ActivityWithRelations, DealWithRelations } from '@/types';

export default function Dashboard() {
  const { openActivityModal, refreshKey } = useApp();
  const toggleDone = useToggleDone();
  const [todayActivities, setTodayActivities] = useState<ActivityWithRelations[]>([]);
  const [overdueActivities, setOverdueActivities] = useState<ActivityWithRelations[]>([]);
  const [upcomingActivities, setUpcomingActivities] = useState<ActivityWithRelations[]>([]);
  const [recentDeals, setRecentDeals] = useState<DealWithRelations[]>([]);
  const [stats, setStats] = useState({ deals: 0, contacts: 0, orgs: 0, activities: 0 });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const [todayRes, overdueRes, upcomingRes, dealsRes, contactsRes, orgsRes] = await Promise.all([
      fetch(`/api/activities?dateFrom=${todayStr}&dateTo=${todayStr}`),
      fetch('/api/activities?filter=overdue'),
      fetch('/api/activities?filter=todo'),
      fetch('/api/deals?status=open'),
      fetch('/api/contacts'),
      fetch('/api/organizations'),
    ]);

    const [todayData, overdueData, upcomingData, dealsData, contactsData, orgsData] = await Promise.all([
      todayRes.json(),
      overdueRes.json(),
      upcomingRes.json(),
      dealsRes.json(),
      contactsRes.json(),
      orgsRes.json(),
    ]);

    setTodayActivities(todayData.filter((a: ActivityWithRelations) => !a.done));
    setOverdueActivities(overdueData);
    setUpcomingActivities(upcomingData.slice(0, 5));
    setRecentDeals(dealsData.slice(0, 5));
    setStats({
      deals: dealsData.length,
      contacts: contactsData.length,
      orgs: orgsData.length,
      activities: todayData.filter((a: ActivityWithRelations) => !a.done).length + overdueData.length,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back. Here&apos;s your overview for today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Open Deals', value: stats.deals, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Contacts', value: stats.contacts, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Organizations', value: stats.orgs, icon: Building2, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: "Today's Tasks", value: stats.activities, icon: ListTodo, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-3">
              <div className={`${stat.bg} ${stat.color} rounded-lg p-2`}>
                <stat.icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Left column: Activities */}
        <div className="space-y-4">
          {/* Overdue */}
          {overdueActivities.length > 0 && (
            <div className="bg-white rounded-xl border border-red-100">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-red-50">
                <AlertCircle size={16} className="text-red-500" />
                <h2 className="text-sm font-semibold text-red-700">Overdue ({overdueActivities.length})</h2>
              </div>
              <div>
                {overdueActivities.map((a) => (
                  <ActivityRow
                    key={a.id}
                    activity={a}
                    onToggleDone={toggleDone}
                    onEdit={(act) => openActivityModal({ activity: act })}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Today's Activities */}
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-500" />
                <h2 className="text-sm font-semibold text-gray-900">Today&apos;s Activities</h2>
              </div>
              <Link href="/activities" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {todayActivities.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-gray-400">No activities scheduled for today</p>
                <button
                  onClick={() => openActivityModal()}
                  className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Schedule one now
                </button>
              </div>
            ) : (
              <div>
                {todayActivities.map((a) => (
                  <ActivityRow
                    key={a.id}
                    activity={a}
                    onToggleDone={toggleDone}
                    onEdit={(act) => openActivityModal({ activity: act })}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Upcoming */}
          {upcomingActivities.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-50">
                <ListTodo size={16} className="text-gray-400" />
                <h2 className="text-sm font-semibold text-gray-900">Upcoming</h2>
              </div>
              <div>
                {upcomingActivities.map((a) => (
                  <ActivityRow
                    key={a.id}
                    activity={a}
                    onToggleDone={toggleDone}
                    onEdit={(act) => openActivityModal({ activity: act })}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Recent deals */}
        <div>
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
              <h2 className="text-sm font-semibold text-gray-900">Recent Deals</h2>
              <Link href="/pipeline" className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                Pipeline <ArrowRight size={12} />
              </Link>
            </div>
            {recentDeals.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-gray-400">No open deals yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {recentDeals.map((deal) => {
                  const nextActivity = deal.activities?.[0];
                  const hasOverdue = nextActivity && isOverdue(nextActivity.dueDate, false);

                  return (
                    <Link
                      key={deal.id}
                      href={`/deals/${deal.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{deal.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-400">{deal.stage}</span>
                          {deal.value && (
                            <span className="text-xs font-medium text-gray-600">
                              {formatCurrency(deal.value, deal.currency)}
                            </span>
                          )}
                        </div>
                      </div>
                      {nextActivity ? (
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <ActivityIcon type={nextActivity.type} size={12} showBg={false} />
                          <span className={`text-xs ${hasOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                            {formatRelativeDate(nextActivity.dueDate)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-500 font-medium flex-shrink-0">No activity</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

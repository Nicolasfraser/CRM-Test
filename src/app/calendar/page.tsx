'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Plus, X, Check } from 'lucide-react';
import { useApp, useToggleDone } from '@/components/AppShell';
import ActivityIcon from '@/components/ActivityIcon';
import { ACTIVITY_TYPES, type ActivityType, type ActivityWithRelations } from '@/types';
import { formatRelativeDate, isOverdue, cn } from '@/lib/utils';

type ViewMode = 'month' | 'week';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ACTIVITY_TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  call: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  meeting: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  email: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  task: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  deadline: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  lunch: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
};

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const days: { date: Date; isCurrentMonth: boolean }[] = [];

  // Previous month fill
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonthLastDay - i),
      isCurrentMonth: false,
    });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({
      date: new Date(year, month, d),
      isCurrentMonth: true,
    });
  }

  // Next month fill
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({
      date: new Date(year, month + 1, d),
      isCurrentMonth: false,
    });
  }

  return days;
}

function getWeekDays(year: number, month: number, day: number) {
  const current = new Date(year, month, day);
  const dayOfWeek = current.getDay();
  const startOfWeek = new Date(year, month, day - dayOfWeek);

  const days: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    days.push({
      date: d,
      isCurrentMonth: d.getMonth() === month,
    });
  }
  return days;
}

function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatTime(time: string): string {
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'p' : 'a';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${m}${ampm}`;
}

export default function CalendarPage() {
  const { openActivityModal, refreshKey } = useApp();
  const toggleDone = useToggleDone();

  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentDay, setCurrentDay] = useState(today.getDate());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [activities, setActivities] = useState<ActivityWithRelations[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityWithRelations | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const [activeFilters, setActiveFilters] = useState<Set<ActivityType>>(
    new Set(Object.keys(ACTIVITY_TYPES) as ActivityType[])
  );

  const days =
    viewMode === 'month'
      ? getMonthDays(currentYear, currentMonth)
      : getWeekDays(currentYear, currentMonth, currentDay);

  const visibleStart = days[0].date;
  const visibleEnd = days[days.length - 1].date;

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const dateFrom = formatDateKey(visibleStart);
      const dateTo = formatDateKey(visibleEnd);
      const res = await fetch(`/api/activities?dateFrom=${dateFrom}&dateTo=${dateTo}`);
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [visibleStart.getTime(), visibleEnd.getTime()]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities, refreshKey]);

  // Group activities by date key
  const activityMap = new Map<string, ActivityWithRelations[]>();
  for (const activity of activities) {
    const key = activity.dueDate.slice(0, 10);
    if (!activityMap.has(key)) activityMap.set(key, []);
    activityMap.get(key)!.push(activity);
  }

  const goToToday = () => {
    const t = new Date();
    setCurrentYear(t.getFullYear());
    setCurrentMonth(t.getMonth());
    setCurrentDay(t.getDate());
  };

  const navigatePrev = () => {
    if (viewMode === 'month') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      const d = new Date(currentYear, currentMonth, currentDay - 7);
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
      setCurrentDay(d.getDate());
    }
  };

  const navigateNext = () => {
    if (viewMode === 'month') {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    } else {
      const d = new Date(currentYear, currentMonth, currentDay + 7);
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
      setCurrentDay(d.getDate());
    }
  };

  const toggleFilter = (type: ActivityType) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const handleActivityClick = (activity: ActivityWithRelations, event: React.MouseEvent) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let top = rect.bottom + 4;
    let left = rect.left;

    // Adjust if popover would go off-screen
    if (left + 320 > viewportWidth) {
      left = viewportWidth - 340;
    }
    if (top + 300 > viewportHeight) {
      top = rect.top - 304;
    }

    setPopoverPosition({ top, left });
    setSelectedActivity(activity);
  };

  const closePopover = () => {
    setSelectedActivity(null);
    setPopoverPosition(null);
  };

  const handleMarkDone = async (activity: ActivityWithRelations) => {
    await toggleDone(activity.id, !activity.done);
    closePopover();
  };

  const monthLabel = new Date(currentYear, currentMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const weekLabel =
    viewMode === 'week'
      ? `${visibleStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${visibleEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
      : '';

  const rows: { date: Date; isCurrentMonth: boolean }[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7));
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {viewMode === 'month' ? monthLabel : weekLabel}
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={navigatePrev}
              className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm font-medium rounded-md hover:bg-gray-100 text-gray-600 border border-gray-300 transition-colors"
            >
              Today
            </button>
            <button
              onClick={navigateNext}
              className="p-1.5 rounded-md hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Activity type filters */}
          <div className="flex items-center gap-1">
            {(Object.entries(ACTIVITY_TYPES) as [ActivityType, (typeof ACTIVITY_TYPES)[ActivityType]][]).map(
              ([type, config]) => {
                const colors = ACTIVITY_TYPE_COLORS[type];
                const active = activeFilters.has(type);
                return (
                  <button
                    key={type}
                    onClick={() => toggleFilter(type)}
                    className={cn(
                      'px-2 py-1 text-xs font-medium rounded-md border transition-colors',
                      active
                        ? `${colors.bg} ${colors.text} ${colors.border}`
                        : 'bg-gray-50 text-gray-400 border-gray-200'
                    )}
                  >
                    {config.label}
                  </button>
                );
              }
            )}
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('month')}
              className={cn(
                'px-3 py-1 text-sm font-medium rounded-md transition-colors',
                viewMode === 'month' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={cn(
                'px-3 py-1 text-sm font-medium rounded-md transition-colors',
                viewMode === 'week' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              Week
            </button>
          </div>

          <button
            onClick={() => openActivityModal()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} />
            Activity
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 flex flex-col bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-200">
          {DAY_NAMES.map((day) => (
            <div
              key={day}
              className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar rows */}
        <div className="flex-1 grid" style={{ gridTemplateRows: `repeat(${rows.length}, 1fr)` }}>
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-7 border-b border-gray-100 last:border-b-0">
              {row.map((cell) => {
                const dateKey = formatDateKey(cell.date);
                const isToday = isSameDay(cell.date, new Date());
                const cellActivities = (activityMap.get(dateKey) || []).filter((a) =>
                  activeFilters.has(a.type as ActivityType)
                );

                // Separate all-day and timed activities
                const allDayActivities = cellActivities.filter((a) => !a.dueTime);
                const timedActivities = cellActivities
                  .filter((a) => a.dueTime)
                  .sort((a, b) => (a.dueTime || '').localeCompare(b.dueTime || ''));

                return (
                  <div
                    key={dateKey}
                    className={cn(
                      'border-r border-gray-100 last:border-r-0 p-1 min-h-0 flex flex-col overflow-hidden',
                      !cell.isCurrentMonth && 'bg-gray-50'
                    )}
                  >
                    {/* Date number */}
                    <div className="flex items-center justify-center mb-0.5">
                      <span
                        className={cn(
                          'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full',
                          isToday && 'bg-indigo-600 text-white ring-2 ring-indigo-300',
                          !isToday && cell.isCurrentMonth && 'text-gray-900',
                          !isToday && !cell.isCurrentMonth && 'text-gray-400'
                        )}
                      >
                        {cell.date.getDate()}
                      </span>
                    </div>

                    {/* Activities */}
                    <div className="flex-1 overflow-y-auto space-y-px min-h-0">
                      {/* All-day banners */}
                      {allDayActivities.map((activity) => {
                        const colors = ACTIVITY_TYPE_COLORS[activity.type] || ACTIVITY_TYPE_COLORS.task;
                        const overdue = isOverdue(activity.dueDate, activity.done);
                        return (
                          <button
                            key={activity.id}
                            onClick={(e) => handleActivityClick(activity, e)}
                            className={cn(
                              'w-full text-left px-1 py-0.5 text-[10px] leading-tight font-medium rounded truncate block border-l-2 transition-colors hover:opacity-80',
                              activity.done && 'opacity-50 line-through',
                              overdue && !activity.done && 'border-l-red-500 bg-red-50 text-red-700',
                              !overdue && !activity.done && `${colors.bg} ${colors.text} ${colors.border}`
                            )}
                            title={activity.subject}
                          >
                            {activity.subject}
                          </button>
                        );
                      })}

                      {/* Timed activities */}
                      {timedActivities.map((activity) => {
                        const colors = ACTIVITY_TYPE_COLORS[activity.type] || ACTIVITY_TYPE_COLORS.task;
                        const overdue = isOverdue(activity.dueDate, activity.done);
                        return (
                          <button
                            key={activity.id}
                            onClick={(e) => handleActivityClick(activity, e)}
                            className={cn(
                              'w-full text-left px-1 py-0.5 text-[10px] leading-tight rounded truncate block transition-colors hover:opacity-80',
                              activity.done && 'opacity-50 line-through',
                              overdue && !activity.done && 'bg-red-50 text-red-700',
                              !overdue && !activity.done && `${colors.bg} ${colors.text}`
                            )}
                            title={activity.subject}
                          >
                            <span className="font-semibold">{formatTime(activity.dueTime!)}</span>{' '}
                            {activity.subject}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Activity Popover */}
      {selectedActivity && popoverPosition && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={closePopover} />

          {/* Popover card */}
          <div
            className="fixed z-50 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4"
            style={{ top: popoverPosition.top, left: popoverPosition.left }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <ActivityIcon type={selectedActivity.type} size={14} />
                <span className="text-xs font-medium text-gray-500 uppercase">
                  {ACTIVITY_TYPES[selectedActivity.type as ActivityType]?.label || selectedActivity.type}
                </span>
              </div>
              <button
                onClick={closePopover}
                className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <h3
              className={cn(
                'text-sm font-semibold text-gray-900 mb-2',
                selectedActivity.done && 'line-through opacity-60'
              )}
            >
              {selectedActivity.subject}
            </h3>

            <div className="space-y-1.5 text-xs text-gray-600 mb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-gray-400">Due:</span>
                <span
                  className={cn(
                    isOverdue(selectedActivity.dueDate, selectedActivity.done) && 'text-red-600 font-medium'
                  )}
                >
                  {formatRelativeDate(selectedActivity.dueDate)}
                  {selectedActivity.dueTime && ` at ${formatTime(selectedActivity.dueTime)}`}
                </span>
              </div>

              {selectedActivity.deal && (
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-400">Deal:</span>
                  <Link
                    href={`/deals/${selectedActivity.deal.id}`}
                    className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {selectedActivity.deal.title}
                  </Link>
                </div>
              )}

              {selectedActivity.contact && (
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-400">Contact:</span>
                  <Link
                    href={`/contacts/${selectedActivity.contact.id}`}
                    className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {selectedActivity.contact.name}
                  </Link>
                </div>
              )}

              {selectedActivity.note && (
                <div>
                  <span className="text-gray-400">Note:</span>
                  <p className="text-gray-600 mt-0.5 line-clamp-3">{selectedActivity.note}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => handleMarkDone(selectedActivity)}
              className={cn(
                'w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md border transition-colors',
                selectedActivity.done
                  ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  : 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
              )}
            >
              <Check size={14} />
              {selectedActivity.done ? 'Mark as not done' : 'Mark as done'}
            </button>
          </div>
        </>
      )}

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white/50 flex items-center justify-center pointer-events-none">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

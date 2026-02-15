'use client';

import Link from 'next/link';
import ActivityIcon from './ActivityIcon';
import { formatRelativeDate, isOverdue, cn } from '@/lib/utils';
import type { ActivityWithRelations } from '@/types';

interface ActivityRowProps {
  activity: ActivityWithRelations;
  onToggleDone: (id: string, done: boolean) => void;
  onEdit: (activity: ActivityWithRelations) => void;
  showDeal?: boolean;
  showContact?: boolean;
}

export default function ActivityRow({
  activity,
  onToggleDone,
  onEdit,
  showDeal = true,
  showContact = true,
}: ActivityRowProps) {
  const overdue = isOverdue(activity.dueDate, activity.done);

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors group border-b border-gray-50 last:border-0',
        activity.done && 'activity-done'
      )}
    >
      {/* Done checkbox */}
      <input
        type="checkbox"
        checked={activity.done}
        onChange={() => onToggleDone(activity.id, !activity.done)}
        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
      />

      {/* Type icon */}
      <ActivityIcon type={activity.type} size={14} />

      {/* Subject */}
      <button
        onClick={() => onEdit(activity)}
        className="text-sm text-gray-900 font-medium hover:text-indigo-600 transition-colors truncate text-left flex-1 min-w-0"
      >
        {activity.subject}
      </button>

      {/* Linked deal */}
      {showDeal && activity.deal && (
        <Link
          href={`/deals/${activity.deal.id}`}
          className="text-xs text-gray-400 hover:text-indigo-600 truncate max-w-[120px] hidden sm:block"
        >
          {activity.deal.title}
        </Link>
      )}

      {/* Linked contact */}
      {showContact && activity.contact && (
        <Link
          href={`/contacts/${activity.contact.id}`}
          className="text-xs text-gray-400 hover:text-indigo-600 truncate max-w-[100px] hidden sm:block"
        >
          {activity.contact.name}
        </Link>
      )}

      {/* Due date */}
      <span
        className={cn(
          'text-xs whitespace-nowrap flex-shrink-0',
          overdue ? 'text-red-500 font-medium' : 'text-gray-400'
        )}
      >
        {formatRelativeDate(activity.dueDate)}
      </span>

      {/* Assigned user */}
      {activity.assignedTo && (
        <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-medium text-indigo-600 flex-shrink-0" title={activity.assignedTo.name}>
          {activity.assignedTo.name.split(' ').map(n => n[0]).join('')}
        </div>
      )}
    </div>
  );
}

'use client';

import { CalendarPlus } from 'lucide-react';

interface ScheduleNextPromptProps {
  isOpen: boolean;
  dealTitle?: string;
  onSchedule: () => void;
  onDismiss: () => void;
}

export default function ScheduleNextPrompt({
  isOpen,
  dealTitle,
  onSchedule,
  onDismiss,
}: ScheduleNextPromptProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={onDismiss}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-sm mx-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CalendarPlus size={24} className="text-indigo-600" />
        </div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">Activity completed!</h3>
        <p className="text-sm text-gray-500 mb-4">
          {dealTitle
            ? `Schedule a follow-up activity for "${dealTitle}"?`
            : 'Schedule a follow-up activity?'}
        </p>
        <div className="flex gap-2 justify-center">
          <button
            onClick={onDismiss}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Not now
          </button>
          <button
            onClick={onSchedule}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Schedule next
          </button>
        </div>
      </div>
    </div>
  );
}

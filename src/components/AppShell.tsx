'use client';

import { useState, useCallback, createContext, useContext } from 'react';
import Sidebar from './Sidebar';
import ActivityModal from './ActivityModal';
import ScheduleNextPrompt from './ScheduleNextPrompt';
import type { ActivityWithRelations } from '@/types';

interface AppContextType {
  openActivityModal: (opts?: {
    activity?: ActivityWithRelations;
    prefillDealId?: string;
    prefillContactId?: string;
    prefillOrgId?: string;
  }) => void;
  refreshKey: number;
  triggerRefresh: () => void;
}

const AppContext = createContext<AppContextType>({
  openActivityModal: () => {},
  refreshKey: 0,
  triggerRefresh: () => {},
});

export function useApp() {
  return useContext(AppContext);
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editActivity, setEditActivity] = useState<ActivityWithRelations | null>(null);
  const [prefillDealId, setPrefillDealId] = useState<string | undefined>();
  const [prefillContactId, setPrefillContactId] = useState<string | undefined>();
  const [prefillOrgId, setPrefillOrgId] = useState<string | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [schedulePrompt, setSchedulePrompt] = useState(false);
  const [lastDealTitle, setLastDealTitle] = useState('');
  const [lastDealId, setLastDealId] = useState('');

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const openActivityModal = useCallback(
    (opts?: {
      activity?: ActivityWithRelations;
      prefillDealId?: string;
      prefillContactId?: string;
      prefillOrgId?: string;
    }) => {
      setEditActivity(opts?.activity || null);
      setPrefillDealId(opts?.prefillDealId);
      setPrefillContactId(opts?.prefillContactId);
      setPrefillOrgId(opts?.prefillOrgId);
      setModalOpen(true);
    },
    []
  );

  const handleToggleDone = useCallback(
    async (id: string, done: boolean) => {
      const res = await fetch(`/api/activities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done, doneAt: done ? new Date().toISOString() : null }),
      });

      if (done && res.ok) {
        const activity = await res.json();
        if (activity.dealId && activity.deal) {
          setLastDealTitle(activity.deal.title);
          setLastDealId(activity.dealId);
          setSchedulePrompt(true);
        }
      }

      triggerRefresh();
    },
    [triggerRefresh]
  );

  return (
    <AppContext.Provider
      value={{ openActivityModal, refreshKey, triggerRefresh }}
    >
      <ToggleDoneContext.Provider value={handleToggleDone}>
        <div className="flex min-h-screen">
          <Sidebar onAddActivity={() => openActivityModal()} />
          <main className="ml-56 flex-1 p-6">{children}</main>
        </div>

        <ActivityModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={triggerRefresh}
          activity={editActivity}
          prefillDealId={prefillDealId}
          prefillContactId={prefillContactId}
          prefillOrgId={prefillOrgId}
        />

        <ScheduleNextPrompt
          isOpen={schedulePrompt}
          dealTitle={lastDealTitle}
          onDismiss={() => setSchedulePrompt(false)}
          onSchedule={() => {
            setSchedulePrompt(false);
            openActivityModal({ prefillDealId: lastDealId });
          }}
        />
      </ToggleDoneContext.Provider>
    </AppContext.Provider>
  );
}

// Separate context for toggle done to avoid prop drilling
const ToggleDoneContext = createContext<(id: string, done: boolean) => void>(() => {});

export function useToggleDone() {
  return useContext(ToggleDoneContext);
}

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Plus, X, GripVertical, Building2 } from 'lucide-react';
import { useApp } from '@/components/AppShell';
import ActivityIcon from '@/components/ActivityIcon';
import { formatCurrency, isOverdue, formatRelativeDate } from '@/lib/utils';
import { PIPELINE_STAGES, type DealWithRelations, type PipelineStage } from '@/types';

export default function PipelinePage() {
  const { refreshKey, triggerRefresh } = useApp();
  const [deals, setDeals] = useState<DealWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [showNewDealForm, setShowNewDealForm] = useState(false);
  const [newDealTitle, setNewDealTitle] = useState('');
  const [newDealValue, setNewDealValue] = useState('');
  const [newDealStage, setNewDealStage] = useState<string>('Lead');
  const [creating, setCreating] = useState(false);
  const [tooltipDeal, setTooltipDeal] = useState<string | null>(null);
  const tooltipTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchDeals = useCallback(async () => {
    try {
      const res = await fetch('/api/deals');
      if (res.ok) {
        const data = await res.json();
        setDeals(data);
      }
    } catch (err) {
      console.error('Failed to fetch deals:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals, refreshKey]);

  const dealsByStage = (stage: string) =>
    deals.filter((d) => d.stage === stage);

  const stageTotal = (stage: string) =>
    dealsByStage(stage).reduce((sum, d) => sum + (d.value || 0), 0);

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggedDealId(dealId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dealId);
  };

  const handleDragOver = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStage(stage);
  };

  const handleDragLeave = () => {
    setDragOverStage(null);
  };

  const handleDrop = async (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    setDragOverStage(null);
    const dealId = e.dataTransfer.getData('text/plain');
    if (!dealId) return;

    const deal = deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === stage) {
      setDraggedDealId(null);
      return;
    }

    // Optimistic update
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, stage } : d))
    );
    setDraggedDealId(null);

    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      });
      if (!res.ok) {
        // Revert on failure
        fetchDeals();
      } else {
        triggerRefresh();
      }
    } catch {
      fetchDeals();
    }
  };

  const handleDragEnd = () => {
    setDraggedDealId(null);
    setDragOverStage(null);
  };

  // New deal creation
  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealTitle.trim()) return;

    setCreating(true);
    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newDealTitle.trim(),
          value: newDealValue ? parseFloat(newDealValue) : null,
          stage: newDealStage,
        }),
      });
      if (res.ok) {
        setNewDealTitle('');
        setNewDealValue('');
        setNewDealStage('Lead');
        setShowNewDealForm(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error('Failed to create deal:', err);
    } finally {
      setCreating(false);
    }
  };

  // Activity status helpers
  const getActivityStatus = (deal: DealWithRelations) => {
    const nextActivity = deal.activities?.[0];
    if (!nextActivity) return 'none';
    if (isOverdue(nextActivity.dueDate, nextActivity.done)) return 'overdue';
    return 'upcoming';
  };

  const getActivityDotColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-green-500';
      case 'overdue':
        return 'bg-red-500';
      default:
        return 'bg-amber-500';
    }
  };

  const handleTooltipEnter = (dealId: string) => {
    if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
    tooltipTimeout.current = setTimeout(() => {
      setTooltipDeal(dealId);
    }, 300);
  };

  const handleTooltipLeave = () => {
    if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
    setTooltipDeal(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading pipeline...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
        <button
          onClick={() => setShowNewDealForm(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Deal
        </button>
      </div>

      {/* New Deal Modal */}
      {showNewDealForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Deal</h2>
              <button
                onClick={() => setShowNewDealForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateDeal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newDealTitle}
                  onChange={(e) => setNewDealTitle(e.target.value)}
                  placeholder="Deal title"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value
                </label>
                <input
                  type="number"
                  value={newDealValue}
                  onChange={(e) => setNewDealValue(e.target.value)}
                  placeholder="0"
                  min="0"
                  step="any"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stage
                </label>
                <select
                  value={newDealStage}
                  onChange={(e) => setNewDealStage(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewDealForm(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newDealTitle.trim()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Deal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pipeline Board */}
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 160px)' }}>
        {PIPELINE_STAGES.map((stage) => {
          const stageDeals = dealsByStage(stage);
          const total = stageTotal(stage);
          const isDropTarget = dragOverStage === stage;

          return (
            <div
              key={stage}
              className={`flex-shrink-0 w-72 rounded-xl flex flex-col transition-colors ${
                isDropTarget
                  ? 'bg-blue-50 ring-2 ring-blue-300'
                  : 'bg-gray-100'
              }`}
              onDragOver={(e) => handleDragOver(e, stage)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stage)}
            >
              {/* Column Header */}
              <div className="px-3 py-3 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700">
                    {stage}
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {stageDeals.length}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatCurrency(total)}
                </p>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {stageDeals.map((deal) => {
                  const activityStatus = getActivityStatus(deal);
                  const nextActivity = deal.activities?.[0];
                  const isDragging = draggedDealId === deal.id;

                  return (
                    <div
                      key={deal.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, deal.id)}
                      onDragEnd={handleDragEnd}
                      className={`group relative bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${
                        isDragging ? 'opacity-40' : ''
                      }`}
                    >
                      <Link
                        href={`/deals/${deal.id}`}
                        className="block p-3"
                        draggable={false}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {deal.title}
                            </h4>
                            <p className="text-sm font-semibold text-gray-700 mt-0.5">
                              {formatCurrency(deal.value, deal.currency)}
                            </p>
                          </div>
                          <div
                            className="relative flex-shrink-0 mt-1"
                            onMouseEnter={() => handleTooltipEnter(deal.id)}
                            onMouseLeave={handleTooltipLeave}
                          >
                            <div
                              className={`w-2.5 h-2.5 rounded-full ${getActivityDotColor(activityStatus)}`}
                            />
                            {/* Tooltip */}
                            {tooltipDeal === deal.id && nextActivity && (
                              <div className="absolute right-0 top-full mt-1 z-50 w-56 rounded-lg bg-gray-900 text-white text-xs p-2.5 shadow-lg pointer-events-none">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <ActivityIcon
                                    type={nextActivity.type}
                                    size={12}
                                    showBg={false}
                                  />
                                  <span className="font-medium truncate">
                                    {nextActivity.subject}
                                  </span>
                                </div>
                                <p className="text-gray-300">
                                  {formatRelativeDate(nextActivity.dueDate)}
                                </p>
                              </div>
                            )}
                            {tooltipDeal === deal.id && !nextActivity && (
                              <div className="absolute right-0 top-full mt-1 z-50 w-40 rounded-lg bg-gray-900 text-white text-xs p-2.5 shadow-lg pointer-events-none">
                                <p className="text-gray-300">
                                  No activities scheduled
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        {deal.organization && (
                          <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-500">
                            <Building2 size={12} />
                            <span className="truncate">
                              {deal.organization.name}
                            </span>
                          </div>
                        )}
                      </Link>
                      <div className="absolute top-1/2 -translate-y-1/2 left-0 -ml-1 opacity-0 group-hover:opacity-40 pointer-events-none">
                        <GripVertical size={14} className="text-gray-400" />
                      </div>
                    </div>
                  );
                })}

                {stageDeals.length === 0 && (
                  <div className="flex items-center justify-center h-20 text-xs text-gray-400">
                    No deals
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, Handshake, X, Filter } from 'lucide-react';
import { useApp } from '@/components/AppShell';
import { formatCurrency } from '@/lib/utils';
import { PIPELINE_STAGES } from '@/types';

interface Organization {
  id: string;
  name: string;
}

interface Deal {
  id: string;
  title: string;
  value: number | null;
  currency: string;
  stage: string;
  status: string;
  organizationId: string | null;
  organization: { id: string; name: string } | null;
  contacts?: { contact: { id: string; name: string; email: string | null } }[];
  activities?: { id: string }[];
  _count?: { activities: number };
}

export default function DealsPage() {
  const { refreshKey, triggerRefresh } = useApp();

  const [deals, setDeals] = useState<Deal[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formStage, setFormStage] = useState<string>('Lead');
  const [formOrgId, setFormOrgId] = useState('');

  const fetchDeals = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (stageFilter) params.set('stage', stageFilter);
      const res = await fetch(`/api/deals?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setDeals(data);
      }
    } catch (err) {
      console.error('Failed to fetch deals:', err);
    } finally {
      setLoading(false);
    }
  }, [stageFilter]);

  const fetchOrganizations = useCallback(async () => {
    try {
      const res = await fetch('/api/organizations');
      if (res.ok) {
        const data = await res.json();
        setOrganizations(data);
      }
    } catch (err) {
      console.error('Failed to fetch organizations:', err);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
    fetchOrganizations();
  }, [fetchDeals, fetchOrganizations, refreshKey]);

  const filteredDeals = useMemo(() => {
    if (!search.trim()) return deals;
    const q = search.toLowerCase();
    return deals.filter((d) => d.title.toLowerCase().includes(q));
  }, [deals, search]);

  const resetForm = () => {
    setFormTitle('');
    setFormValue('');
    setFormStage('Lead');
    setFormOrgId('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    setCreating(true);
    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          value: formValue ? parseFloat(formValue) : null,
          stage: formStage,
          organizationId: formOrgId || null,
        }),
      });
      if (res.ok) {
        resetForm();
        setShowForm(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error('Failed to create deal:', err);
    } finally {
      setCreating(false);
    }
  };

  const getStageBadgeColor = (stage: string) => {
    switch (stage) {
      case 'Lead':
        return 'bg-gray-100 text-gray-700';
      case 'Qualified':
        return 'bg-blue-50 text-blue-700';
      case 'Proposal':
        return 'bg-purple-50 text-purple-700';
      case 'Negotiation':
        return 'bg-amber-50 text-amber-700';
      case 'Closed Won':
        return 'bg-green-50 text-green-700';
      case 'Closed Lost':
        return 'bg-red-50 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Track and manage your sales pipeline.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Deal
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Deal</h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Deal title"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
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
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  placeholder="0"
                  min="0"
                  step="any"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stage
                </label>
                <select
                  value={formStage}
                  onChange={(e) => setFormStage(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organization
                </label>
                <select
                  value={formOrgId}
                  onChange={(e) => setFormOrgId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="">No organization</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !formTitle.trim()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Deal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Stage Filter */}
      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search deals..."
            className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div className="relative">
          <Filter size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="appearance-none pl-8 pr-7 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer"
          >
            <option value="">All stages</option>
            {PIPELINE_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_100px_100px_140px_140px_80px] gap-3 px-4 py-2 border-b border-gray-100 bg-gray-50/50">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Title
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider text-right">
            Value
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Stage
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Organization
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Contacts
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider text-right">
            Activities
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Handshake size={32} className="text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 mb-1">
              {search || stageFilter ? 'No deals match your filters' : 'No deals yet'}
            </p>
            <p className="text-xs text-gray-300">
              {search || stageFilter
                ? 'Try adjusting your search or filter.'
                : 'Get started by creating your first deal.'}
            </p>
            {!search && !stageFilter && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + New Deal
              </button>
            )}
          </div>
        ) : (
          <div>
            {filteredDeals.map((deal) => (
              <div
                key={deal.id}
                className="grid grid-cols-[1fr_100px_100px_140px_140px_80px] gap-3 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors items-center"
              >
                <Link
                  href={`/deals/${deal.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800 truncate"
                >
                  {deal.title}
                </Link>
                <span className="text-sm font-medium text-gray-900 text-right">
                  {formatCurrency(deal.value, deal.currency)}
                </span>
                <span>
                  <span
                    className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getStageBadgeColor(deal.stage)}`}
                  >
                    {deal.stage}
                  </span>
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {deal.organization?.name || '-'}
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {deal.contacts && deal.contacts.length > 0
                    ? deal.contacts.map((c) => c.contact.name).join(', ')
                    : '-'}
                </span>
                <span className="text-sm text-gray-500 text-right">
                  {deal._count?.activities ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filteredDeals.length > 0 && (
        <div className="text-xs text-gray-400 text-center pb-4">
          Showing {filteredDeals.length} {filteredDeals.length === 1 ? 'deal' : 'deals'}
          {(search || stageFilter) && deals.length !== filteredDeals.length && (
            <span> of {deals.length} total</span>
          )}
        </div>
      )}
    </div>
  );
}

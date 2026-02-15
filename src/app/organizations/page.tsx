'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, Building2, X } from 'lucide-react';
import { useApp } from '@/components/AppShell';

interface Organization {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { contacts: number; deals: number; activities: number };
}

export default function OrganizationsPage() {
  const { refreshKey, triggerRefresh } = useApp();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form fields
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formWebsite, setFormWebsite] = useState('');

  const fetchOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/organizations');
      if (res.ok) {
        const data = await res.json();
        setOrganizations(data);
      }
    } catch (err) {
      console.error('Failed to fetch organizations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations, refreshKey]);

  const filteredOrganizations = useMemo(() => {
    if (!search.trim()) return organizations;
    const q = search.toLowerCase();
    return organizations.filter((o) => o.name.toLowerCase().includes(q));
  }, [organizations, search]);

  const resetForm = () => {
    setFormName('');
    setFormAddress('');
    setFormPhone('');
    setFormWebsite('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    setCreating(true);
    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          address: formAddress.trim() || null,
          phone: formPhone.trim() || null,
          website: formWebsite.trim() || null,
        }),
      });
      if (res.ok) {
        resetForm();
        setShowForm(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error('Failed to create organization:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organizations</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage companies and organizations.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Organization
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Organization</h2>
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
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Organization name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="123 Main St, City, State"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website
                </label>
                <input
                  type="url"
                  value={formWebsite}
                  onChange={(e) => setFormWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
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
                  disabled={creating || !formName.trim()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative w-full max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search organizations..."
          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_120px_160px_80px_70px_80px] gap-3 px-4 py-2 border-b border-gray-100 bg-gray-50/50">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Name
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Phone
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Website
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider text-right">
            Contacts
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider text-right">
            Deals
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
        ) : filteredOrganizations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Building2 size={32} className="text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 mb-1">
              {search ? 'No organizations match your search' : 'No organizations yet'}
            </p>
            <p className="text-xs text-gray-300">
              {search
                ? 'Try a different search term.'
                : 'Get started by adding your first organization.'}
            </p>
            {!search && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + New Organization
              </button>
            )}
          </div>
        ) : (
          <div>
            {filteredOrganizations.map((org) => (
              <div
                key={org.id}
                className="grid grid-cols-[1fr_120px_160px_80px_70px_80px] gap-3 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors items-center"
              >
                <Link
                  href={`/organizations/${org.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 truncate"
                >
                  <Building2 size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">{org.name}</span>
                </Link>
                <span className="text-sm text-gray-600 truncate">
                  {org.phone || '-'}
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {org.website ? (
                    <a
                      href={org.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-500 hover:text-indigo-700 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {org.website.replace(/^https?:\/\//, '')}
                    </a>
                  ) : (
                    '-'
                  )}
                </span>
                <span className="text-sm text-gray-500 text-right">
                  {org._count?.contacts ?? 0}
                </span>
                <span className="text-sm text-gray-500 text-right">
                  {org._count?.deals ?? 0}
                </span>
                <span className="text-sm text-gray-500 text-right">
                  {org._count?.activities ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filteredOrganizations.length > 0 && (
        <div className="text-xs text-gray-400 text-center pb-4">
          Showing {filteredOrganizations.length}{' '}
          {filteredOrganizations.length === 1 ? 'organization' : 'organizations'}
          {search && organizations.length !== filteredOrganizations.length && (
            <span> of {organizations.length} total</span>
          )}
        </div>
      )}
    </div>
  );
}

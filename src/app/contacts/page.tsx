'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, Users, X, Building2 } from 'lucide-react';
import { useApp } from '@/components/AppShell';

interface Organization {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  organizationId: string | null;
  organization: { id: string; name: string } | null;
  deals?: { deal: { id: string; title: string; stage: string } }[];
  _count?: { activities: number };
}

export default function ContactsPage() {
  const { refreshKey, triggerRefresh } = useApp();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formOrgId, setFormOrgId] = useState('');

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/contacts');
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
      }
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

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
    fetchContacts();
    fetchOrganizations();
  }, [fetchContacts, fetchOrganizations, refreshKey]);

  const filteredContacts = useMemo(() => {
    if (!search.trim()) return contacts;
    const q = search.toLowerCase();
    return contacts.filter((c) => c.name.toLowerCase().includes(q));
  }, [contacts, search]);

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormJobTitle('');
    setFormOrgId('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    setCreating(true);
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          email: formEmail.trim() || null,
          phone: formPhone.trim() || null,
          jobTitle: formJobTitle.trim() || null,
          organizationId: formOrgId || null,
        }),
      });
      if (res.ok) {
        resetForm();
        setShowForm(false);
        triggerRefresh();
      }
    } catch (err) {
      console.error('Failed to create contact:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage your contacts and relationships.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Contact
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Contact</h2>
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
                  placeholder="Full name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="email@example.com"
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
                  Job Title
                </label>
                <input
                  type="text"
                  value={formJobTitle}
                  onChange={(e) => setFormJobTitle(e.target.value)}
                  placeholder="e.g. Sales Manager"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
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
                  disabled={creating || !formName.trim()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Contact'}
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
          placeholder="Search contacts..."
          className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_1fr_120px_140px_160px_80px] gap-3 px-4 py-2 border-b border-gray-100 bg-gray-50/50">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Name
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Email
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Phone
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Job Title
          </span>
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
            Organization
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
        ) : filteredContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Users size={32} className="text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 mb-1">
              {search ? 'No contacts match your search' : 'No contacts yet'}
            </p>
            <p className="text-xs text-gray-300">
              {search
                ? 'Try a different search term.'
                : 'Get started by adding your first contact.'}
            </p>
            {!search && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + New Contact
              </button>
            )}
          </div>
        ) : (
          <div>
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="grid grid-cols-[1fr_1fr_120px_140px_160px_80px] gap-3 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50/50 transition-colors items-center"
              >
                <Link
                  href={`/contacts/${contact.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800 truncate"
                >
                  {contact.name}
                </Link>
                <span className="text-sm text-gray-600 truncate">
                  {contact.email || '-'}
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {contact.phone || '-'}
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {contact.jobTitle || '-'}
                </span>
                <div className="truncate">
                  {contact.organization ? (
                    <Link
                      href={`/organizations/${contact.organization.id}`}
                      className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                    >
                      <Building2 size={12} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{contact.organization.name}</span>
                    </Link>
                  ) : (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </div>
                <span className="text-sm text-gray-500 text-right">
                  {contact._count?.activities ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filteredContacts.length > 0 && (
        <div className="text-xs text-gray-400 text-center pb-4">
          Showing {filteredContacts.length} {filteredContacts.length === 1 ? 'contact' : 'contacts'}
          {search && contacts.length !== filteredContacts.length && (
            <span> of {contacts.length} total</span>
          )}
        </div>
      )}
    </div>
  );
}

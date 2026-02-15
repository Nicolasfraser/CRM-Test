'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { ACTIVITY_TYPES, type ActivityType, type ActivityWithRelations } from '@/types';

interface DealOption {
  id: string;
  title: string;
}

interface ContactOption {
  id: string;
  name: string;
}

interface OrgOption {
  id: string;
  name: string;
}

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  activity?: ActivityWithRelations | null;
  prefillDealId?: string;
  prefillContactId?: string;
  prefillOrgId?: string;
}

export default function ActivityModal({
  isOpen,
  onClose,
  onSave,
  activity,
  prefillDealId,
  prefillContactId,
  prefillOrgId,
}: ActivityModalProps) {
  const [type, setType] = useState<ActivityType>('task');
  const [subject, setSubject] = useState('');
  const [note, setNote] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [duration, setDuration] = useState('');
  const [busy, setBusy] = useState(false);
  const [dealId, setDealId] = useState('');
  const [contactId, setContactId] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [deals, setDeals] = useState<DealOption[]>([]);
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/deals').then(r => r.json()).then(d => setDeals(d));
      fetch('/api/contacts').then(r => r.json()).then(c => setContacts(c));
      fetch('/api/organizations').then(r => r.json()).then(o => setOrgs(o));
    }
  }, [isOpen]);

  useEffect(() => {
    if (activity) {
      setType(activity.type as ActivityType);
      setSubject(activity.subject);
      setNote(activity.note || '');
      setDueDate(activity.dueDate.split('T')[0]);
      setDueTime(activity.dueTime || '');
      setDuration(activity.duration?.toString() || '');
      setBusy(activity.busy);
      setDealId(activity.dealId || '');
      setContactId(activity.contactId || '');
      setOrganizationId(activity.organizationId || '');
    } else {
      setType('task');
      setSubject('');
      setNote('');
      const today = new Date();
      setDueDate(today.toISOString().split('T')[0]);
      setDueTime('');
      setDuration('');
      setBusy(false);
      setDealId(prefillDealId || '');
      setContactId(prefillContactId || '');
      setOrganizationId(prefillOrgId || '');
    }
  }, [activity, isOpen, prefillDealId, prefillContactId, prefillOrgId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const body = {
      type,
      subject,
      note: note || null,
      dueDate: new Date(dueDate).toISOString(),
      dueTime: dueTime || null,
      duration: duration ? parseInt(duration) : null,
      busy,
      dealId: dealId || null,
      contactId: contactId || null,
      organizationId: organizationId || null,
    };

    const url = activity ? `/api/activities/${activity.id}` : '/api/activities';
    const method = activity ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setSaving(false);
    onSave();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {activity ? 'Edit Activity' : 'New Activity'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Activity Type */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Type</label>
            <div className="flex gap-1.5 flex-wrap">
              {(Object.keys(ACTIVITY_TYPES) as ActivityType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    type === t
                      ? `${ACTIVITY_TYPES[t].bgColor} ${ACTIVITY_TYPES[t].color}`
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {ACTIVITY_TYPES[t].label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Follow up on proposal"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Time</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Duration (min)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Linked entities */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Deal</label>
              <select
                value={dealId}
                onChange={(e) => setDealId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">None</option>
                {deals.map((d) => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Contact</label>
              <select
                value={contactId}
                onChange={(e) => setContactId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">None</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Organization</label>
              <select
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">None</option>
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Note</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add details..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Busy flag */}
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={busy}
              onChange={(e) => setBusy(e.target.checked)}
              className="rounded border-gray-300"
            />
            Block calendar time (Busy)
          </label>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : activity ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

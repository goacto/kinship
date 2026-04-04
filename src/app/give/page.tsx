'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Gift, Filter, Lightbulb, CheckCircle, Trash2 } from 'lucide-react';
import { useGiveEntries } from '@/hooks/useGiveEntries';
import { useContacts } from '@/hooks/useContacts';
import { formatDate, getInitials } from '@/lib/utils';
import type { GiveEntry } from '@/types';

export default function GiveTrackerPage() {
  const { entries, updateGiveEntry, deleteGiveEntry, isLoading } = useGiveEntries();
  const { contacts } = useContacts();
  const [filter, setFilter] = useState<'all' | 'given' | 'idea'>('all');

  const contactMap = new Map(contacts.map(c => [c.id, c]));

  const filteredEntries = entries.filter(entry => {
    if (filter === 'all') return true;
    return entry.type === filter;
  });

  const givenCount = entries.filter(e => e.type === 'given').length;
  const ideaCount = entries.filter(e => e.type === 'idea').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Give Tracker</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your contributions and ideas for helping others</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-50 dark:bg-green-900/30">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{givenCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Ways Given</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30">
              <Lightbulb size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{ideaCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Ideas Pending</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700">
              <Gift size={20} className="text-gray-600 dark:text-gray-300" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{entries.length}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Entries</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter size={18} className="text-gray-400" />
        <div className="flex gap-1">
          {(['all', 'given', 'idea'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                filter === f
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {f === 'all' ? 'All' : f === 'given' ? 'Given' : 'Ideas'}
            </button>
          ))}
        </div>
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
          <Gift size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {entries.length === 0 ? 'No entries yet' : 'No matching entries'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {entries.length === 0
              ? 'Start tracking ways you help others from contact profiles.'
              : 'Try changing the filter to see more entries.'}
          </p>
          {entries.length === 0 && (
            <Link
              href="/contacts"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100"
            >
              View Contacts
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
          {filteredEntries.map((entry) => (
            <GiveEntryRow
              key={entry.id}
              entry={entry}
              contactName={contactMap.get(entry.contactId)?.name || 'Unknown'}
              onMarkDone={() => updateGiveEntry(entry.id, { type: 'given', completed: true })}
              onDelete={() => deleteGiveEntry(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function GiveEntryRow({
  entry,
  contactName,
  onMarkDone,
  onDelete
}: {
  entry: GiveEntry;
  contactName: string;
  onMarkDone: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-start gap-4 p-4">
      <div className={`p-2 rounded-lg ${
        entry.type === 'idea' ? 'bg-amber-50 dark:bg-amber-900/30' : 'bg-green-50 dark:bg-green-900/30'
      }`}>
        {entry.type === 'idea' ? (
          <Lightbulb size={18} className="text-amber-600" />
        ) : (
          <CheckCircle size={18} className="text-green-600" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Link
            href={`/contacts/${entry.contactId}`}
            className="text-sm font-medium text-gray-900 dark:text-white hover:underline"
          >
            {contactName}
          </Link>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            entry.type === 'idea' ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300' : 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
          }`}>
            {entry.type === 'idea' ? 'Idea' : 'Given'}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">{entry.category}</span>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-300">{entry.description}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{formatDate(entry.date)}</p>
      </div>

      <div className="flex items-center gap-2">
        {entry.type === 'idea' && (
          <button
            onClick={onMarkDone}
            className="text-xs px-3 py-1.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/70 transition-colors"
          >
            Mark Done
          </button>
        )}
        <button
          onClick={onDelete}
          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

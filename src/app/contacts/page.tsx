'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UserPlus, Search, Filter } from 'lucide-react';
import { useContacts } from '@/hooks/useContacts';
import { getContactStatus, formatRelativeDate, getInitials } from '@/lib/utils';
import type { Contact } from '@/types';

export default function ContactsPage() {
  const { contacts, isLoading } = useContacts();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'personal' | 'professional' | 'both'>('all');

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(search.toLowerCase()) ||
      contact.company?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || contact.relationship === filter;
    return matchesSearch && matchesFilter;
  });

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Contacts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{contacts.length} meaningful connections</p>
        </div>
        <Link
          href="/contacts/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
        >
          <UserPlus size={18} />
          Add Contact
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-600 bg-white dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-600 bg-white dark:bg-gray-800 dark:text-white"
          >
            <option value="all">All</option>
            <option value="personal">Personal</option>
            <option value="professional">Professional</option>
            <option value="both">Both</option>
          </select>
        </div>
      </div>

      {/* Contacts List */}
      {filteredContacts.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
          {contacts.length === 0 ? (
            <>
              <UserPlus size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No contacts yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Add your first meaningful connection to get started.
              </p>
              <Link
                href="/contacts/new"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
              >
                <UserPlus size={18} />
                Add Contact
              </Link>
            </>
          ) : (
            <>
              <Search size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No matches found</h3>
              <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filter.</p>
            </>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
          {filteredContacts.map(contact => (
            <ContactRow key={contact.id} contact={contact} />
          ))}
        </div>
      )}
    </div>
  );
}

function ContactRow({ contact }: { contact: Contact }) {
  const status = getContactStatus(contact);

  return (
    <Link
      href={`/contacts/${contact.id}`}
      className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
    >
      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-sm font-medium text-gray-600 dark:text-gray-200">
        {getInitials(contact.name)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{contact.name}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            contact.relationship === 'personal' ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' :
            contact.relationship === 'professional' ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' :
            'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
          }`}>
            {contact.relationship}
          </span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
          {[contact.role, contact.company].filter(Boolean).join(' at ') || 'No details'}
        </p>
      </div>

      <div className="text-right">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {contact.lastContactDate
            ? formatRelativeDate(contact.lastContactDate)
            : 'Never contacted'}
        </p>
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          status === 'overdue' ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' :
          status === 'due-soon' ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300' :
          'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
        }`}>
          {status === 'overdue' ? 'Overdue' :
           status === 'due-soon' ? 'Due soon' : 'On track'}
        </span>
      </div>
    </Link>
  );
}

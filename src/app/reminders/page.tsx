'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, Check, Trash2, Sparkles, Calendar, Filter, Cake } from 'lucide-react';
import { useReminders, generateSmartReminders } from '@/hooks/useReminders';
import { useContacts } from '@/hooks/useContacts';
import { formatDate, formatRelativeDate, getInitials } from '@/lib/utils';

export default function RemindersPage() {
  const { reminders, allReminders, completeReminder, deleteReminder, isLoading } = useReminders();
  const { contacts } = useContacts();
  const [filter, setFilter] = useState<'pending' | 'completed' | 'all'>('pending');
  const [isGenerating, setIsGenerating] = useState(false);

  const contactMap = new Map(contacts.map(c => [c.id, c]));

  const filteredReminders = filter === 'pending'
    ? reminders
    : filter === 'completed'
    ? allReminders.filter(r => r.completed)
    : allReminders;

  const handleGenerateReminders = async () => {
    setIsGenerating(true);
    const count = await generateSmartReminders();
    setIsGenerating(false);
    if (count > 0) {
      // Reminders will automatically update via live query
    }
  };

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
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Reminders</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Stay connected with the people who matter</p>
        </div>
        <button
          onClick={handleGenerateReminders}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <Sparkles size={18} />
          {isGenerating ? 'Generating...' : 'Smart Reminders'}
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter size={18} className="text-gray-400" />
        <div className="flex gap-1">
          {(['pending', 'completed', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                filter === f
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Reminders List */}
      {filteredReminders.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
          <Bell size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {allReminders.length === 0 ? 'No reminders yet' : 'No matching reminders'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {allReminders.length === 0
              ? 'Click "Smart Reminders" to generate check-in suggestions based on your contacts.'
              : 'Try changing the filter to see more reminders.'}
          </p>
          {allReminders.length === 0 && contacts.length > 0 && (
            <button
              onClick={handleGenerateReminders}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100"
            >
              <Sparkles size={18} />
              Generate Reminders
            </button>
          )}
          {contacts.length === 0 && (
            <Link
              href="/contacts/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100"
            >
              Add Your First Contact
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReminders.map((reminder) => {
            const contact = contactMap.get(reminder.contactId);
            const isOverdue = new Date(reminder.dueDate) < new Date() && !reminder.completed;

            return (
              <div
                key={reminder.id}
                className={`bg-white dark:bg-gray-800 rounded-xl border p-4 flex items-start gap-4 ${
                  isOverdue ? 'border-red-200 dark:border-red-800' : 'border-gray-200 dark:border-gray-700'
                } ${reminder.completed ? 'opacity-60' : ''}`}
              >
                <button
                  onClick={() => !reminder.completed && completeReminder(reminder.id)}
                  disabled={reminder.completed}
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    reminder.completed
                      ? 'bg-green-500 border-green-500'
                      : 'border-gray-300 dark:border-gray-500 hover:border-gray-400 dark:hover:border-gray-400'
                  }`}
                >
                  {reminder.completed && <Check size={12} className="text-white" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {contact && (
                      <Link
                        href={`/contacts/${contact.id}`}
                        className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-200 hover:ring-2 hover:ring-gray-300 dark:hover:ring-gray-500"
                      >
                        {getInitials(contact.name)}
                      </Link>
                    )}
                    <div>
                      <p className={`text-sm font-medium ${reminder.completed ? 'text-gray-500 dark:text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                        {reminder.message}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {reminder.type === 'birthday' ? (
                          <Cake size={12} className="text-pink-500" />
                        ) : (
                          <Calendar size={12} />
                        )}
                        <span className={isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
                          {isOverdue ? 'Overdue: ' : 'Due: '}
                          {formatRelativeDate(reminder.dueDate)}
                        </span>
                        <span className="text-gray-300 dark:text-gray-600">|</span>
                        <span className="capitalize">{reminder.type === 'birthday' ? 'Birthday' : reminder.type.replace('-', ' ')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteReminder(reminder.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Card */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start gap-3">
          <Sparkles size={20} className="text-gray-400 mt-0.5" />
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-1">How Smart Reminders Work</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Based on each contact&apos;s check-in frequency and your last interaction,
              Kinship suggests when it&apos;s time to reach out. Reminders are generated
              locally and respect your privacy—nothing is sent to any server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

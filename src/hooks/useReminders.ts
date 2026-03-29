'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Reminder, Contact } from '@/types';
import { generateId, getDaysSinceContact } from '@/lib/utils';
import { addDays, format } from 'date-fns';

export function useReminders() {
  const reminders = useLiveQuery(() =>
    db.reminders.where('completed').equals(0).sortBy('dueDate')
  );

  const allReminders = useLiveQuery(() =>
    db.reminders.orderBy('dueDate').reverse().toArray()
  );

  const addReminder = async (reminder: Omit<Reminder, 'id' | 'createdAt'>) => {
    const newReminder: Reminder = {
      ...reminder,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    await db.reminders.add(newReminder);
    return newReminder;
  };

  const completeReminder = async (id: string) => {
    await db.reminders.update(id, { completed: true });
  };

  const deleteReminder = async (id: string) => {
    await db.reminders.delete(id);
  };

  return {
    reminders: reminders ?? [],
    allReminders: allReminders ?? [],
    isLoading: reminders === undefined,
    addReminder,
    completeReminder,
    deleteReminder
  };
}

export async function generateSmartReminders() {
  const contacts = await db.contacts.toArray();
  const existingReminders = await db.reminders
    .where('completed')
    .equals(0)
    .toArray();

  const contactsWithReminders = new Set(
    existingReminders.filter(r => r.type === 'check-in').map(r => r.contactId)
  );

  const newReminders: Reminder[] = [];

  for (const contact of contacts) {
    if (contactsWithReminders.has(contact.id)) continue;

    const daysSince = getDaysSinceContact(contact.lastContactDate);
    const shouldRemind =
      daysSince === null ||
      daysSince >= contact.desiredFrequencyDays * 0.75;

    if (shouldRemind) {
      const dueDate = daysSince === null
        ? new Date()
        : addDays(new Date(), Math.max(0, contact.desiredFrequencyDays - daysSince));

      newReminders.push({
        id: generateId(),
        contactId: contact.id,
        type: 'check-in',
        message: `Time to connect with ${contact.name}`,
        dueDate: format(dueDate, 'yyyy-MM-dd'),
        completed: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  if (newReminders.length > 0) {
    await db.reminders.bulkAdd(newReminders);
  }

  return newReminders.length;
}

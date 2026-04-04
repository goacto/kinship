'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Reminder } from '@/types';
import { generateId, getDaysSinceContact } from '@/lib/utils';
import { addDays, format, parseISO, getMonth, getDate, setYear } from 'date-fns';

export function useReminders() {
  const reminders = useLiveQuery(async () => {
    const all = await db.reminders.orderBy('dueDate').toArray();
    return all.filter(r => !r.completed);
  });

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
  const allReminders = await db.reminders.toArray();
  const pendingReminders = allReminders.filter(r => !r.completed);

  const contactsWithCheckInReminders = new Set(
    pendingReminders.filter(r => r.type === 'check-in').map(r => r.contactId)
  );
  const contactsWithBirthdayReminders = new Set(
    pendingReminders.filter(r => r.type === 'birthday').map(r => r.contactId)
  );

  const newReminders: Reminder[] = [];
  const today = new Date();

  for (const contact of contacts) {
    // Check-in reminders
    if (!contactsWithCheckInReminders.has(contact.id)) {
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

    // Birthday reminders
    if (contact.birthday && !contactsWithBirthdayReminders.has(contact.id)) {
      const birthdayDate = parseISO(contact.birthday);
      let nextBirthday = setYear(birthdayDate, today.getFullYear());

      // If birthday has passed this year, check next year
      if (nextBirthday < today) {
        nextBirthday = setYear(birthdayDate, today.getFullYear() + 1);
      }

      // Create reminder if birthday is within 30 days
      const daysUntilBirthday = Math.ceil((nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilBirthday <= 30 && daysUntilBirthday >= 0) {
        newReminders.push({
          id: generateId(),
          contactId: contact.id,
          type: 'birthday',
          message: `${contact.name}'s birthday is coming up!`,
          dueDate: format(nextBirthday, 'yyyy-MM-dd'),
          completed: false,
          createdAt: new Date().toISOString()
        });
      }
    }
  }

  if (newReminders.length > 0) {
    await db.reminders.bulkAdd(newReminders);
  }

  return newReminders.length;
}

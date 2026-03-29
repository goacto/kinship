import Dexie, { type Table } from 'dexie';
import type { Contact, Interaction, GiveEntry, Reminder, UserSettings } from '@/types';

export class KinshipDatabase extends Dexie {
  contacts!: Table<Contact>;
  interactions!: Table<Interaction>;
  giveEntries!: Table<GiveEntry>;
  reminders!: Table<Reminder>;
  settings!: Table<UserSettings>;

  constructor() {
    super('kinship');

    this.version(1).stores({
      contacts: 'id, name, relationship, priority, lastContactDate, createdAt',
      interactions: 'id, contactId, type, date, createdAt',
      giveEntries: 'id, contactId, type, category, date, createdAt',
      reminders: 'id, contactId, type, dueDate, completed, createdAt',
      settings: 'id'
    });
  }
}

export const db = new KinshipDatabase();

export async function initializeSettings() {
  const existing = await db.settings.get('default');
  if (!existing) {
    await db.settings.add({
      id: 'default',
      defaultReminderDays: 14,
      theme: 'system',
      syncEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
}

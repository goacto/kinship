'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Contact } from '@/types';
import { generateId } from '@/lib/utils';

export function useContacts() {
  const contacts = useLiveQuery(() =>
    db.contacts.orderBy('name').toArray()
  );

  const addContact = async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newContact: Contact = {
      ...contact,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    };
    await db.contacts.add(newContact);
    return newContact;
  };

  const updateContact = async (id: string, updates: Partial<Contact>) => {
    await db.contacts.update(id, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  };

  const deleteContact = async (id: string) => {
    await db.transaction('rw', [db.contacts, db.interactions, db.giveEntries, db.reminders], async () => {
      await db.interactions.where('contactId').equals(id).delete();
      await db.giveEntries.where('contactId').equals(id).delete();
      await db.reminders.where('contactId').equals(id).delete();
      await db.contacts.delete(id);
    });
  };

  const getContact = async (id: string) => {
    return db.contacts.get(id);
  };

  return {
    contacts: contacts ?? [],
    isLoading: contacts === undefined,
    addContact,
    updateContact,
    deleteContact,
    getContact
  };
}

export function useContact(id: string) {
  const contact = useLiveQuery(() => db.contacts.get(id), [id]);
  return { contact, isLoading: contact === undefined };
}

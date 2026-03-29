'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { GiveEntry } from '@/types';
import { generateId } from '@/lib/utils';

export function useGiveEntries(contactId?: string) {
  const entries = useLiveQuery(() => {
    if (contactId) {
      return db.giveEntries
        .where('contactId')
        .equals(contactId)
        .reverse()
        .sortBy('date');
    }
    return db.giveEntries.orderBy('date').reverse().toArray();
  }, [contactId]);

  const addGiveEntry = async (entry: Omit<GiveEntry, 'id' | 'createdAt'>) => {
    const newEntry: GiveEntry = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    await db.giveEntries.add(newEntry);
    return newEntry;
  };

  const updateGiveEntry = async (id: string, updates: Partial<GiveEntry>) => {
    await db.giveEntries.update(id, updates);
  };

  const deleteGiveEntry = async (id: string) => {
    await db.giveEntries.delete(id);
  };

  return {
    entries: entries ?? [],
    isLoading: entries === undefined,
    addGiveEntry,
    updateGiveEntry,
    deleteGiveEntry
  };
}

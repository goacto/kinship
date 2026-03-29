'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Interaction } from '@/types';
import { generateId } from '@/lib/utils';

export function useInteractions(contactId?: string) {
  const interactions = useLiveQuery(() => {
    if (contactId) {
      return db.interactions
        .where('contactId')
        .equals(contactId)
        .reverse()
        .sortBy('date');
    }
    return db.interactions.orderBy('date').reverse().toArray();
  }, [contactId]);

  const addInteraction = async (interaction: Omit<Interaction, 'id' | 'createdAt'>) => {
    const newInteraction: Interaction = {
      ...interaction,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    await db.interactions.add(newInteraction);

    // Update the contact's lastContactDate
    await db.contacts.update(interaction.contactId, {
      lastContactDate: interaction.date,
      updatedAt: new Date().toISOString()
    });

    return newInteraction;
  };

  const deleteInteraction = async (id: string) => {
    await db.interactions.delete(id);
  };

  return {
    interactions: interactions ?? [],
    isLoading: interactions === undefined,
    addInteraction,
    deleteInteraction
  };
}

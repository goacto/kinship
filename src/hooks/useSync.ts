'use client';

import { useState, useCallback } from 'react';
import { db } from '@/lib/db';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from './useAuth';

export function useSync() {
  const { user } = useAuth();
  const configured = isSupabaseConfigured();
  const [syncing, setSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const syncToCloud = useCallback(async () => {
    const supabase = getSupabase();
    if (!configured || !user || !supabase) {
      setError('Not authenticated');
      return false;
    }

    setSyncing(true);
    setError(null);

    try {
      // Get all local data
      const contacts = await db.contacts.toArray();
      const interactions = await db.interactions.toArray();
      const giveEntries = await db.giveEntries.toArray();
      const reminders = await db.reminders.toArray();

      // Upsert contacts
      if (contacts.length > 0) {
        const { error: contactsError } = await supabase
          .from('contacts')
          .upsert(contacts.map(c => ({ ...c, user_id: user.id })), {
            onConflict: 'id'
          });
        if (contactsError) throw contactsError;
      }

      // Upsert interactions
      if (interactions.length > 0) {
        const { error: interactionsError } = await supabase
          .from('interactions')
          .upsert(interactions.map(i => ({ ...i, user_id: user.id })), {
            onConflict: 'id'
          });
        if (interactionsError) throw interactionsError;
      }

      // Upsert give entries
      if (giveEntries.length > 0) {
        const { error: giveEntriesError } = await supabase
          .from('give_entries')
          .upsert(giveEntries.map(g => ({ ...g, user_id: user.id })), {
            onConflict: 'id'
          });
        if (giveEntriesError) throw giveEntriesError;
      }

      // Upsert reminders
      if (reminders.length > 0) {
        const { error: remindersError } = await supabase
          .from('reminders')
          .upsert(reminders.map(r => ({ ...r, user_id: user.id })), {
            onConflict: 'id'
          });
        if (remindersError) throw remindersError;
      }

      setLastSyncAt(new Date().toISOString());
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
      return false;
    } finally {
      setSyncing(false);
    }
  }, [configured, user]);

  const syncFromCloud = useCallback(async () => {
    const supabase = getSupabase();
    if (!configured || !user || !supabase) {
      setError('Not authenticated');
      return false;
    }

    setSyncing(true);
    setError(null);

    try {
      // Fetch all cloud data
      const { data: contacts, error: contactsError } = await supabase
        .from('contacts')
        .select('*')
        .eq('user_id', user.id);
      if (contactsError) throw contactsError;

      const { data: interactions, error: interactionsError } = await supabase
        .from('interactions')
        .select('*')
        .eq('user_id', user.id);
      if (interactionsError) throw interactionsError;

      const { data: giveEntries, error: giveEntriesError } = await supabase
        .from('give_entries')
        .select('*')
        .eq('user_id', user.id);
      if (giveEntriesError) throw giveEntriesError;

      const { data: reminders, error: remindersError } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', user.id);
      if (remindersError) throw remindersError;

      // Update local database
      await db.transaction('rw', [db.contacts, db.interactions, db.giveEntries, db.reminders], async () => {
        if (contacts?.length) {
          // Remove user_id field before storing locally
          await db.contacts.bulkPut(contacts.map(({ user_id, ...rest }) => rest));
        }
        if (interactions?.length) {
          await db.interactions.bulkPut(interactions.map(({ user_id, ...rest }) => rest));
        }
        if (giveEntries?.length) {
          await db.giveEntries.bulkPut(giveEntries.map(({ user_id, ...rest }) => rest));
        }
        if (reminders?.length) {
          await db.reminders.bulkPut(reminders.map(({ user_id, ...rest }) => rest));
        }
      });

      setLastSyncAt(new Date().toISOString());
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
      return false;
    } finally {
      setSyncing(false);
    }
  }, [configured, user]);

  const sync = useCallback(async () => {
    // Pull from cloud first, then push local changes
    const pullSuccess = await syncFromCloud();
    const pushSuccess = await syncToCloud();
    return pullSuccess && pushSuccess;
  }, [syncFromCloud, syncToCloud]);

  return {
    syncing,
    lastSyncAt,
    error,
    sync,
    syncToCloud,
    syncFromCloud,
    canSync: configured && !!user
  };
}

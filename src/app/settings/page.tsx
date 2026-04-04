'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Cloud, Trash2, Download, Upload, Info, Sun, Moon, Monitor, LogOut, RefreshCw, Mail } from 'lucide-react';
import { db } from '@/lib/db';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { useSync } from '@/hooks/useSync';
import type { UserSettings } from '@/types';

export default function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get('default'));
  const { theme, setTheme } = useTheme();
  const { user, loading: authLoading, configured, signInWithMagicLink, signOut } = useAuth();
  const { syncing, lastSyncAt, error: syncError, sync, canSync } = useSync();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const updateSetting = async <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    await db.settings.update('default', {
      [key]: value,
      updatedAt: new Date().toISOString()
    });
  };

  const handleSignIn = async () => {
    if (!email) return;
    setAuthMessage(null);
    const { error } = await signInWithMagicLink(email);
    if (error) {
      setAuthMessage(error.message);
    } else {
      setAuthMessage('Check your email for a magic link to sign in!');
      setEmail('');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setAuthMessage(null);
  };

  const handleSync = async () => {
    const success = await sync();
    if (success) {
      setExportStatus('Data synced successfully!');
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  const handleExport = async () => {
    try {
      const contacts = await db.contacts.toArray();
      const interactions = await db.interactions.toArray();
      const giveEntries = await db.giveEntries.toArray();
      const reminders = await db.reminders.toArray();

      const data = {
        version: 1,
        exportedAt: new Date().toISOString(),
        contacts,
        interactions,
        giveEntries,
        reminders
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kinship-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportStatus('Data exported successfully!');
      setTimeout(() => setExportStatus(null), 3000);
    } catch {
      setExportStatus('Export failed. Please try again.');
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.version || !data.contacts) {
        throw new Error('Invalid backup file');
      }

      await db.transaction('rw', [db.contacts, db.interactions, db.giveEntries, db.reminders], async () => {
        if (data.contacts?.length) await db.contacts.bulkPut(data.contacts);
        if (data.interactions?.length) await db.interactions.bulkPut(data.interactions);
        if (data.giveEntries?.length) await db.giveEntries.bulkPut(data.giveEntries);
        if (data.reminders?.length) await db.reminders.bulkPut(data.reminders);
      });

      setExportStatus('Data imported successfully!');
      setTimeout(() => setExportStatus(null), 3000);
    } catch {
      setExportStatus('Import failed. Please check the file format.');
      setTimeout(() => setExportStatus(null), 3000);
    }

    event.target.value = '';
  };

  const handleClearData = async () => {
    await db.transaction('rw', [db.contacts, db.interactions, db.giveEntries, db.reminders], async () => {
      await db.contacts.clear();
      await db.interactions.clear();
      await db.giveEntries.clear();
      await db.reminders.clear();
    });
    setShowClearConfirm(false);
  };

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your Kinship preferences</p>
      </div>

      {/* Status Message */}
      {exportStatus && (
        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg">
          {exportStatus}
        </div>
      )}

      {/* General Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        <div className="p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">General</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Default Check-in Frequency</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Days between reminders for new contacts</p>
              </div>
              <select
                value={settings.defaultReminderDays}
                onChange={(e) => updateSetting('defaultReminderDays', parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 dark:text-white"
              >
                <option value="7">Weekly (7 days)</option>
                <option value="14">Bi-weekly (14 days)</option>
                <option value="30">Monthly (30 days)</option>
                <option value="60">Bi-monthly (60 days)</option>
                <option value="90">Quarterly (90 days)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Appearance</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-colors ${
              theme === 'light'
                ? 'border-gray-900 dark:border-white bg-gray-100 dark:bg-gray-700'
                : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Sun size={18} className="text-amber-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Light</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-colors ${
              theme === 'dark'
                ? 'border-gray-900 dark:border-white bg-gray-100 dark:bg-gray-700'
                : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Moon size={18} className="text-indigo-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">Dark</span>
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-colors ${
              theme === 'system'
                ? 'border-gray-900 dark:border-white bg-gray-100 dark:bg-gray-700'
                : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Monitor size={18} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">System</span>
          </button>
        </div>
      </div>

      {/* Cloud Sync */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <Cloud size={20} className="text-gray-600 dark:text-gray-300" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Cloud Sync</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Sync your data across devices with an optional account.
            </p>

            {!configured ? (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Cloud sync requires Supabase configuration. Add NEXT_PUBLIC_SUPABASE_URL and
                  NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment variables.
                </p>
              </div>
            ) : authLoading ? (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-300">Loading...</p>
              </div>
            ) : user ? (
              <div className="mt-4 space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Signed in as {user.email}
                  </p>
                  {lastSyncAt && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                      Last synced: {new Date(lastSyncAt).toLocaleString()}
                    </p>
                  )}
                </div>

                {syncError && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/30 rounded-lg">
                    <p className="text-sm text-red-700 dark:text-red-300">{syncError}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-colors"
                  >
                    <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
                    {syncing ? 'Syncing...' : 'Sync Now'}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-600"
                  />
                  <button
                    onClick={handleSignIn}
                    disabled={!email}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-colors"
                  >
                    <Mail size={16} />
                    Sign In
                  </button>
                </div>
                {authMessage && (
                  <p className="text-sm text-blue-600 dark:text-blue-400">{authMessage}</p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  We&apos;ll send you a magic link to sign in. No password required.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">Data Management</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Download size={18} />
            Export Data
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
            <Upload size={18} />
            Import Data
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
          >
            <Trash2 size={16} />
            Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <Info size={20} className="text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">About Kinship</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Part of the Goacto ecosystem—Growing Ourselves and Contributing to Others.
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Version 1.0.0 • Local-first • Privacy-focused
            </p>
          </div>
        </div>
      </div>

      {/* Clear Data Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Clear All Data?</h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
              This will permanently delete all your contacts, interactions, and reminders.
              This action cannot be undone. Consider exporting your data first.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleClearData}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Clear All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

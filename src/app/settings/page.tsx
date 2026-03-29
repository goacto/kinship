'use client';

import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Settings, Cloud, Trash2, Download, Upload, Info } from 'lucide-react';
import { db } from '@/lib/db';
import type { UserSettings } from '@/types';

export default function SettingsPage() {
  const settings = useLiveQuery(() => db.settings.get('default'));
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const updateSetting = async <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    await db.settings.update('default', {
      [key]: value,
      updatedAt: new Date().toISOString()
    });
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
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your Kinship preferences</p>
      </div>

      {/* Status Message */}
      {exportStatus && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {exportStatus}
        </div>
      )}

      {/* General Settings */}
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        <div className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">General</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Default Check-in Frequency</p>
                <p className="text-xs text-gray-500">Days between reminders for new contacts</p>
              </div>
              <select
                value={settings.defaultReminderDays}
                onChange={(e) => updateSetting('defaultReminderDays', parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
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

      {/* Cloud Sync (Future Feature) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Cloud size={20} className="text-gray-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-medium text-gray-900">Cloud Sync</h2>
            <p className="text-sm text-gray-500 mt-1">
              Sync your data across devices with an optional account.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                Cloud sync is coming soon. For now, your data is stored locally on this device.
                Use the export feature below to back up your data.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium text-gray-900">Data Management</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Download size={18} />
            Export Data
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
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

        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
          >
            <Trash2 size={16} />
            Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Info size={20} className="text-gray-600" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900">About Kinship</h2>
            <p className="text-sm text-gray-500 mt-1">
              Part of the Goacto ecosystem—Growing Ourselves and Contributing to Others.
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Version 1.0.0 • Local-first • Privacy-focused
            </p>
          </div>
        </div>
      </div>

      {/* Clear Data Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Clear All Data?</h2>
            <p className="text-sm text-gray-600 mb-6">
              This will permanently delete all your contacts, interactions, and reminders.
              This action cannot be undone. Consider exporting your data first.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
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

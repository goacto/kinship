'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Edit, Trash2, Phone, Mail, Building, Calendar,
  MessageSquare, Coffee, Video, Users, Gift, Plus, Clock
} from 'lucide-react';
import { useContact, useContacts } from '@/hooks/useContacts';
import { useInteractions } from '@/hooks/useInteractions';
import { useGiveEntries } from '@/hooks/useGiveEntries';
import { formatDate, formatRelativeDate, getContactStatus, getInitials } from '@/lib/utils';
import type { Interaction, GiveEntry } from '@/types';

const interactionIcons = {
  call: Phone,
  meeting: Users,
  email: Mail,
  message: MessageSquare,
  coffee: Coffee,
  event: Calendar,
  other: MessageSquare,
};

export default function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { contact, isLoading } = useContact(id);
  const { deleteContact } = useContacts();
  const { interactions, addInteraction, deleteInteraction } = useInteractions(id);
  const { entries, addGiveEntry, updateGiveEntry, deleteGiveEntry } = useGiveEntries(id);

  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [showGiveModal, setShowGiveModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900">Contact not found</h2>
        <Link href="/contacts" className="text-gray-500 hover:text-gray-700 mt-2 inline-block">
          Back to contacts
        </Link>
      </div>
    );
  }

  const handleDelete = async () => {
    await deleteContact(id);
    router.push('/contacts');
  };

  const status = getContactStatus(contact);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Link
            href="/contacts"
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors mt-1"
          >
            <ArrowLeft size={20} />
          </Link>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-medium text-gray-600">
              {getInitials(contact.name)}
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{contact.name}</h1>
              <p className="text-gray-500">
                {[contact.role, contact.company].filter(Boolean).join(' at ')}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  contact.relationship === 'personal' ? 'bg-blue-100 text-blue-700' :
                  contact.relationship === 'professional' ? 'bg-purple-100 text-purple-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {contact.relationship}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  status === 'overdue' ? 'bg-red-100 text-red-700' :
                  status === 'due-soon' ? 'bg-amber-100 text-amber-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {status === 'overdue' ? 'Overdue' :
                   status === 'due-soon' ? 'Due soon' : 'On track'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/contacts/${id}/edit`}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Edit size={20} />
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Contact Info & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Info */}
        <div className="space-y-6">
          {/* Contact Details */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Details</h2>

            {contact.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail size={16} className="text-gray-400" />
                <a href={`mailto:${contact.email}`} className="text-gray-700 hover:text-gray-900">
                  {contact.email}
                </a>
              </div>
            )}

            {contact.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-gray-400" />
                <a href={`tel:${contact.phone}`} className="text-gray-700 hover:text-gray-900">
                  {contact.phone}
                </a>
              </div>
            )}

            {contact.company && (
              <div className="flex items-center gap-3 text-sm">
                <Building size={16} className="text-gray-400" />
                <span className="text-gray-700">{contact.company}</span>
              </div>
            )}

            {contact.birthday && (
              <div className="flex items-center gap-3 text-sm">
                <Calendar size={16} className="text-gray-400" />
                <span className="text-gray-700">{formatDate(contact.birthday)}</span>
              </div>
            )}

            <div className="flex items-center gap-3 text-sm">
              <Clock size={16} className="text-gray-400" />
              <span className="text-gray-700">
                Check-in every {contact.desiredFrequencyDays} days
              </span>
            </div>
          </div>

          {/* How We Met */}
          {contact.howWeMet && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">How We Met</h2>
              <p className="text-sm text-gray-600">{contact.howWeMet}</p>
            </div>
          )}

          {/* Interests */}
          {contact.interests && contact.interests.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">Interests</h2>
              <div className="flex flex-wrap gap-2">
                {contact.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {contact.notes && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Notes</h2>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{contact.notes}</p>
            </div>
          )}
        </div>

        {/* Right Column - Interactions & Give Tracker */}
        <div className="lg:col-span-2 space-y-6">
          {/* Interactions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Interactions</h2>
              <button
                onClick={() => setShowInteractionModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Plus size={16} />
                Log Interaction
              </button>
            </div>

            {interactions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">
                No interactions logged yet. Start building your relationship history.
              </p>
            ) : (
              <div className="space-y-3">
                {interactions.slice(0, 10).map((interaction) => {
                  const Icon = interactionIcons[interaction.type] || MessageSquare;
                  return (
                    <div
                      key={interaction.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-gray-50"
                    >
                      <div className="p-1.5 bg-white rounded-lg">
                        <Icon size={16} className="text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {interaction.type}
                        </p>
                        <p className="text-sm text-gray-600">{interaction.summary}</p>
                        {interaction.notes && (
                          <p className="text-xs text-gray-500 mt-1">{interaction.notes}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(interaction.date)}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteInteraction(interaction.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Give Tracker */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Give Tracker</h2>
              <button
                onClick={() => setShowGiveModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Plus size={16} />
                Add Entry
              </button>
            </div>

            {entries.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">
                Track ways you&apos;ve helped or ideas for future contributions.
              </p>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      entry.type === 'idea' ? 'bg-amber-50' : 'bg-green-50'
                    }`}
                  >
                    <Gift size={16} className={entry.type === 'idea' ? 'text-amber-600' : 'text-green-600'} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          entry.type === 'idea' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {entry.type === 'idea' ? 'Idea' : 'Given'}
                        </span>
                        <span className="text-xs text-gray-500">{entry.category}</span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1">{entry.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(entry.date)}</p>
                    </div>
                    {entry.type === 'idea' && (
                      <button
                        onClick={() => updateGiveEntry(entry.id, { type: 'given', completed: true })}
                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        Mark Done
                      </button>
                    )}
                    <button
                      onClick={() => deleteGiveEntry(entry.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showInteractionModal && (
        <InteractionModal
          onClose={() => setShowInteractionModal(false)}
          onSubmit={async (interaction) => {
            await addInteraction({ ...interaction, contactId: id });
            setShowInteractionModal(false);
          }}
        />
      )}

      {showGiveModal && (
        <GiveModal
          onClose={() => setShowGiveModal(false)}
          onSubmit={async (entry) => {
            await addGiveEntry({ ...entry, contactId: id });
            setShowGiveModal(false);
          }}
        />
      )}

      {showDeleteConfirm && (
        <DeleteConfirmModal
          name={contact.name}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function InteractionModal({
  onClose,
  onSubmit
}: {
  onClose: () => void;
  onSubmit: (data: Omit<Interaction, 'id' | 'createdAt' | 'contactId'>) => Promise<void>;
}) {
  const [type, setType] = useState<Interaction['type']>('call');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit({ type, date, summary, notes });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Log Interaction</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Interaction['type'])}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
              >
                <option value="call">Phone Call</option>
                <option value="meeting">Meeting</option>
                <option value="email">Email</option>
                <option value="message">Message</option>
                <option value="coffee">Coffee/Meal</option>
                <option value="event">Event</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Summary *</label>
              <input
                type="text"
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                placeholder="Brief description of the interaction"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 resize-none"
                placeholder="Additional details or follow-ups"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 p-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !summary.trim()}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GiveModal({
  onClose,
  onSubmit
}: {
  onClose: () => void;
  onSubmit: (data: Omit<GiveEntry, 'id' | 'createdAt' | 'contactId'>) => Promise<void>;
}) {
  const [type, setType] = useState<GiveEntry['type']>('given');
  const [category, setCategory] = useState<GiveEntry['category']>('advice');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit({ type, category, description, date });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Add Give Entry</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setType('given')}
                  className={`flex-1 py-2 rounded-lg border ${
                    type === 'given'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-700'
                  }`}
                >
                  Already Given
                </button>
                <button
                  type="button"
                  onClick={() => setType('idea')}
                  className={`flex-1 py-2 rounded-lg border ${
                    type === 'idea'
                      ? 'border-amber-500 bg-amber-50 text-amber-700'
                      : 'border-gray-200 text-gray-700'
                  }`}
                >
                  Idea for Later
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GiveEntry['category'])}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
              >
                <option value="introduction">Introduction</option>
                <option value="advice">Advice</option>
                <option value="resource">Resource</option>
                <option value="opportunity">Opportunity</option>
                <option value="support">Support</option>
                <option value="gift">Gift</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 resize-none"
                placeholder="What did you give or plan to give?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 p-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !description.trim()}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirmModal({
  name,
  onClose,
  onConfirm
}: {
  name: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-2">Delete Contact?</h2>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete {name}? This will also delete all their interactions and give entries. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

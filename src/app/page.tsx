'use client';

import Link from 'next/link';
import { Users, Gift, Bell, TrendingUp, UserPlus } from 'lucide-react';
import { useContacts } from '@/hooks/useContacts';
import { useReminders } from '@/hooks/useReminders';
import { useGiveEntries } from '@/hooks/useGiveEntries';
import { getContactStatus, formatRelativeDate, getInitials } from '@/lib/utils';

export default function Dashboard() {
  const { contacts, isLoading: contactsLoading } = useContacts();
  const { reminders, isLoading: remindersLoading } = useReminders();
  const { entries } = useGiveEntries();

  const overdueContacts = contacts.filter(c => getContactStatus(c) === 'overdue');
  const dueSoonContacts = contacts.filter(c => getContactStatus(c) === 'due-soon');
  const pendingReminders = reminders.filter(r => !r.completed);
  const recentGives = entries.filter(e => e.type === 'given').slice(0, 5);

  if (contactsLoading || remindersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Nurture your meaningful connections</p>
        </div>
        <Link
          href="/contacts/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <UserPlus size={18} />
          Add Contact
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Contacts"
          value={contacts.length}
          href="/contacts"
        />
        <StatCard
          icon={Bell}
          label="Pending Reminders"
          value={pendingReminders.length}
          href="/reminders"
          highlight={pendingReminders.length > 0}
        />
        <StatCard
          icon={TrendingUp}
          label="Need Attention"
          value={overdueContacts.length}
          subtext={`${dueSoonContacts.length} due soon`}
          highlight={overdueContacts.length > 0}
        />
        <StatCard
          icon={Gift}
          label="Ways Given"
          value={recentGives.length}
          href="/give"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contacts Needing Attention */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Need Your Attention</h2>
            <Link href="/contacts" className="text-sm text-gray-500 hover:text-gray-700">
              View all
            </Link>
          </div>

          {overdueContacts.length === 0 && dueSoonContacts.length === 0 ? (
            <EmptyState
              message="You're all caught up! No contacts need attention."
              icon={Users}
            />
          ) : (
            <div className="space-y-3">
              {[...overdueContacts, ...dueSoonContacts].slice(0, 5).map(contact => (
                <Link
                  key={contact.id}
                  href={`/contacts/${contact.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
                    {getInitials(contact.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {contact.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {contact.lastContactDate
                        ? `Last contact: ${formatRelativeDate(contact.lastContactDate)}`
                        : 'Never contacted'}
                    </p>
                  </div>
                  <StatusBadge status={getContactStatus(contact)} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Reminders */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Upcoming Reminders</h2>
            <Link href="/reminders" className="text-sm text-gray-500 hover:text-gray-700">
              View all
            </Link>
          </div>

          {pendingReminders.length === 0 ? (
            <EmptyState
              message="No pending reminders. Smart reminders will appear as you add contacts."
              icon={Bell}
            />
          ) : (
            <div className="space-y-3">
              {pendingReminders.slice(0, 5).map(reminder => (
                <div
                  key={reminder.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50"
                >
                  <Bell size={18} className="text-gray-400 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{reminder.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Due: {formatRelativeDate(reminder.dueDate)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Getting Started (shown when no contacts) */}
      {contacts.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Welcome to Kinship
          </h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Start by adding the people who matter most. Focus on depth over breadth—
            meaningful connections you want to nurture intentionally.
          </p>
          <Link
            href="/contacts/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <UserPlus size={18} />
            Add Your First Contact
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  href,
  highlight
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  subtext?: string;
  href?: string;
  highlight?: boolean;
}) {
  const content = (
    <div className={`bg-white rounded-xl border p-5 ${highlight ? 'border-amber-200' : 'border-gray-200'}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${highlight ? 'bg-amber-50' : 'bg-gray-100'}`}>
          <Icon size={20} className={highlight ? 'text-amber-600' : 'text-gray-600'} />
        </div>
        <div>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
          {subtext && <p className="text-xs text-gray-400">{subtext}</p>}
        </div>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href} className="block hover:scale-[1.02] transition-transform">{content}</Link>;
  }

  return content;
}

function StatusBadge({ status }: { status: 'overdue' | 'due-soon' | 'on-track' }) {
  const styles = {
    'overdue': 'bg-red-100 text-red-700',
    'due-soon': 'bg-amber-100 text-amber-700',
    'on-track': 'bg-green-100 text-green-700'
  };

  const labels = {
    'overdue': 'Overdue',
    'due-soon': 'Due soon',
    'on-track': 'On track'
  };

  return (
    <span className={`text-xs px-2 py-1 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function EmptyState({ message, icon: Icon }: { message: string; icon: React.ElementType }) {
  return (
    <div className="text-center py-8">
      <Icon size={32} className="mx-auto text-gray-300 mb-3" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

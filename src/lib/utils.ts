import { type ClassValue, clsx } from 'clsx';
import { differenceInDays, format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM d, yyyy');
}

export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const days = differenceInDays(new Date(), d);

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days === -1) return 'Tomorrow';
  if (days < -1 && days > -7) return `In ${Math.abs(days)} days`;
  if (days <= -7 && days > -30) return `In ${Math.floor(Math.abs(days) / 7)} weeks`;
  if (days <= -30 && days > -365) return `In ${Math.floor(Math.abs(days) / 30)} months`;
  if (days <= -365) return `In ${Math.floor(Math.abs(days) / 365)} years`;
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

export function getDaysSinceContact(lastContactDate?: string): number | null {
  if (!lastContactDate) return null;
  return differenceInDays(new Date(), parseISO(lastContactDate));
}

export function getContactStatus(contact: { lastContactDate?: string; desiredFrequencyDays: number }): 'overdue' | 'due-soon' | 'on-track' {
  const days = getDaysSinceContact(contact.lastContactDate);
  if (days === null) return 'overdue';

  const ratio = days / contact.desiredFrequencyDays;
  if (ratio >= 1) return 'overdue';
  if (ratio >= 0.75) return 'due-soon';
  return 'on-track';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  relationship: 'personal' | 'professional' | 'both';
  priority: 'high' | 'medium' | 'low';
  howWeMet?: string;
  interests?: string[];
  notes?: string;
  birthday?: string;
  avatar?: string;
  lastContactDate?: string;
  desiredFrequencyDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface Interaction {
  id: string;
  contactId: string;
  type: 'call' | 'meeting' | 'email' | 'message' | 'coffee' | 'event' | 'other';
  date: string;
  summary: string;
  notes?: string;
  followUp?: string;
  createdAt: string;
}

export interface GiveEntry {
  id: string;
  contactId: string;
  type: 'given' | 'idea';
  category: 'introduction' | 'advice' | 'resource' | 'opportunity' | 'support' | 'gift' | 'other';
  description: string;
  date: string;
  completed?: boolean;
  createdAt: string;
}

export interface Reminder {
  id: string;
  contactId: string;
  type: 'check-in' | 'follow-up' | 'birthday' | 'custom';
  message: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface UserSettings {
  id: string;
  defaultReminderDays: number;
  theme: 'light' | 'dark' | 'system';
  syncEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

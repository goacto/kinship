'use client';

import { use } from 'react';
import { ContactForm } from '@/components/ContactForm';
import { useContact, useContacts } from '@/hooks/useContacts';

export default function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { contact, isLoading } = useContact(id);
  const { updateContact } = useContacts();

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
      </div>
    );
  }

  return (
    <ContactForm
      initialData={contact}
      isEditing
      onSubmit={async (data) => {
        await updateContact(id, data);
      }}
    />
  );
}

'use client';

import { ContactForm } from '@/components/ContactForm';
import { useContacts } from '@/hooks/useContacts';

export default function NewContactPage() {
  const { addContact } = useContacts();

  return (
    <ContactForm
      onSubmit={async (data) => {
        await addContact(data);
      }}
    />
  );
}

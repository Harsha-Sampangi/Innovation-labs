'use server';

import { adminDb } from '@/lib/firebase/admin';
import { contactSchema, type ContactFormData } from '@/lib/validations';

export async function submitContactMessage(formData: ContactFormData) {
  const parsed = contactSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: 'Invalid form data.' };
  }

  try {
    await adminDb.collection('contact_messages').add({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      created_at: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error('Contact submit error:', error);
    return { error: 'Failed to send message. Please try again.' };
  }
}

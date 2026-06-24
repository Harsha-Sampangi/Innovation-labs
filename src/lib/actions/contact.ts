'use server';

import { createClient } from '@/lib/supabase/server';
import { contactSchema, type ContactFormData } from '@/lib/validations';

export async function submitContactMessage(formData: ContactFormData) {
  const parsed = contactSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: 'Invalid form data.' };
  }

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('contact_messages').insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return { error: 'Failed to send message. Please try again.' };
  }

  return { success: true };
}

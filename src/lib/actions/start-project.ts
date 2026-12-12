'use server';

import { adminDb } from '@/lib/firebase/admin';
import { startProjectFullSchema, type StartProjectFormData } from '@/lib/validations';

export async function submitProjectRequest(formData: StartProjectFormData) {
  const parsed = startProjectFullSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: 'Invalid form data. Please check all fields.' };
  }

  const data = parsed.data;

  try {
    const docRef = await adminDb.collection('leads').add({
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      college_name: data.collegeName,
      project_type: data.projectType,
      category: data.category,
      custom_category: data.category === 'other' ? data.customCategory : null,
      description: data.description || null,
      status: 'requirement_received',
      created_at: new Date().toISOString(),
    });

    return {
      success: true,
      leadId: docRef.id,
      message: 'Project request submitted successfully!',
    };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { error: 'An unexpected error occurred. Please try again.' };
  }
}

'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { startProjectFullSchema, type StartProjectFormData } from '@/lib/validations';

export async function submitProjectRequest(formData: StartProjectFormData) {
  // Validate
  const parsed = startProjectFullSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: 'Invalid form data. Please check all fields.' };
  }

  const data = parsed.data;
  const supabase = createAdminClient();

  try {
    const { data: lead, error: leadError } = await (supabase.from('leads') as any)
      .insert({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        college_name: data.collegeName,
        project_type: data.projectType,
        category: data.category,
        custom_category: data.category === 'other' ? data.customCategory : null,
        description: data.description || null,
        status: 'requirement_received',
      })
      .select('id')
      .single();

    if (leadError) {
      console.error('Lead error:', leadError);
      return { error: 'Failed to submit project request. Please try again.' };
    }

    return {
      success: true,
      leadId: lead.id,
      message: 'Project request submitted successfully!',
    };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { error: 'An unexpected error occurred. Please try again.' };
  }
}

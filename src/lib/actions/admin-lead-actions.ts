'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdminRole, requireInternalRole } from '@/lib/auth/helpers';
import { DEFAULT_MILESTONES } from '@/lib/constants';

export async function updateLeadStatus(leadId: string, status: string, notes?: string) {
  await requireInternalRole();
  const supabase = await createClient();

  const updateData: any = { status };
  if (notes !== undefined) {
    updateData.notes = notes;
  }

  const { error } = await (supabase.from('leads') as any)
    .update(updateData)
    .eq('id', leadId);

  if (error) return { error: error.message };
  return { success: true };
}

export async function convertLeadToProject(leadId: string, projectName: string) {
  await requireAdminRole();
  
  const supabase = await createClient();
  const adminClient = createAdminClient();

  try {
    // 1. Fetch the lead
    const { data: lead, error: leadError } = await (supabase.from('leads') as any)
      .select('*')
      .eq('id', leadId)
      .single();

    if (leadError || !lead) {
      return { error: 'Lead not found' };
    }

    if (lead.converted_to_project_id) {
      return { error: 'Lead has already been converted to a project' };
    }

    // 2. See if the user already exists by email
    let studentId: string;
    
    // Check if profile exists
    const { data: existingProfile } = await (supabase.from('profiles') as any)
      .select('id')
      .eq('email', lead.email)
      .single();

    if (existingProfile) {
      studentId = existingProfile.id;
    } else {
      // 3. Create auth user
      const tempPassword = `IL_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      
      const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
        email: lead.email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          name: lead.full_name,
          phone: lead.phone,
          college: lead.college_name,
        },
      });

      if (authError || !authData.user) {
        return { error: `Failed to create user account: ${authError?.message}` };
      }

      studentId = authData.user.id;
      
      // Upsert profile (if trigger didn't handle it, or to update info)
      await (adminClient.from('profiles') as any).upsert({
        id: studentId,
        role: 'student',
        name: lead.full_name,
        email: lead.email,
        phone: lead.phone,
        college: lead.college_name,
        is_active: true
      });
      
      // Optionally trigger password reset email here
      await adminClient.auth.admin.generateLink({
        type: 'recovery',
        email: lead.email,
      });
    }

    // 4. Create Project
    const { data: project, error: projectError } = await (supabase.from('projects') as any)
      .insert({
        student_id: studentId,
        project_name: projectName,
        description: lead.description,
        status: 'planning',
        progress: 0,
        category: lead.category,
        project_type: lead.project_type,
      })
      .select('id')
      .single();

    if (projectError || !project) {
      return { error: `Failed to create project: ${projectError?.message}` };
    }

    // 5. Create Default Milestones
    const milestonesToInsert = DEFAULT_MILESTONES.map((m) => ({
      project_id: project.id,
      title: m.title,
      description: '',
      status: 'pending',
      order_index: m.order,
    }));

    await (supabase.from('milestones') as any).insert(milestonesToInsert);

    // 6. Update Lead to Approved and link converted IDs
    await (supabase.from('leads') as any)
      .update({
        status: 'approved',
        converted_to_student_id: studentId,
        converted_to_project_id: project.id
      })
      .eq('id', leadId);

    return { 
      success: true, 
      projectId: project.id,
      studentId: studentId
    };

  } catch (err: any) {
    console.error('Conversion error:', err);
    return { error: 'An unexpected error occurred during conversion' };
  }
}

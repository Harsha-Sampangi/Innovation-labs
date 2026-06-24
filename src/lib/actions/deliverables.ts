'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { resolveProjectAccess } from './workspace-access';

export async function createDeliverable(
  projectId: string, 
  title: string, 
  visibility: 'student' | 'internal',
  fileUrl: string,
  fileSize: number
) {
  const { hasAccess, role, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) return { error: error || 'Unauthorized' };

  // Only admins, super admins, and freelancers can upload
  if (role === 'student') return { error: 'Students cannot upload deliverables' };

  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from('deliverables')
    .insert({
      project_id: projectId,
      title,
      description: null,
      visibility,
      file_url: fileUrl,
      file_type: null,
      file_size: fileSize,
      version: '1.0',
      uploaded_by: null
    } as any);

  if (insertError) return { error: insertError.message };
  
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath(`/freelancer/projects/${projectId}`);
  revalidatePath(`/super-admin/projects/${projectId}`);
  return { error: null };
}

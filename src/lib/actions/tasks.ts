'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { resolveProjectAccess } from './workspace-access';
import { TaskStatus } from '@/types/database';

export async function createTask(projectId: string, title: string, description?: string) {
  const { hasAccess, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) return { error: error || 'Unauthorized' };

  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from('tasks')
    .insert({
      project_id: projectId,
      title,
      description: description || null,
      status: 'pending',
      assignee_id: null
    } as any);

  if (insertError) return { error: insertError.message };
  
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath(`/freelancer/projects/${projectId}`);
  revalidatePath(`/super-admin/projects/${projectId}`);
  return { error: null };
}

export async function updateTaskStatus(taskId: string, projectId: string, status: TaskStatus) {
  const { hasAccess, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) return { error: error || 'Unauthorized' };

  const supabase = await createClient();
  const { error: updateError } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', taskId);

  if (updateError) return { error: updateError.message };

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath(`/freelancer/projects/${projectId}`);
  revalidatePath(`/super-admin/projects/${projectId}`);
  return { error: null };
}

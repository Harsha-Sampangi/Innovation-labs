'use server';

import { adminDb } from '@/lib/firebase/admin';
import { revalidatePath } from 'next/cache';
import { resolveProjectAccess } from './workspace-access';
import { TaskStatus } from '@/types/database';

export async function createTask(projectId: string, title: string, description?: string) {
  const { hasAccess, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) return { error: error || 'Unauthorized' };

  try {
    await adminDb.collection('tasks').add({
      project_id: projectId,
      title,
      description: description || null,
      status: 'pending',
      assignee_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath(`/freelancer/projects/${projectId}`);
    revalidatePath(`/super-admin/projects/${projectId}`);
    return { error: null };
  } catch (err: any) {
    return { error: err.message || 'Failed to create task' };
  }
}

export async function updateTaskStatus(taskId: string, projectId: string, status: TaskStatus) {
  const { hasAccess, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) return { error: error || 'Unauthorized' };

  try {
    await adminDb.collection('tasks').doc(taskId).update({
      status,
      updated_at: new Date().toISOString(),
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath(`/freelancer/projects/${projectId}`);
    revalidatePath(`/super-admin/projects/${projectId}`);
    return { error: null };
  } catch (err: any) {
    return { error: err.message || 'Failed to update task' };
  }
}

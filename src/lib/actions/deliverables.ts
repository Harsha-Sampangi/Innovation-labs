'use server';

import { adminDb } from '@/lib/firebase/admin';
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

  if (role === 'student') return { error: 'Students cannot upload deliverables' };

  try {
    await adminDb.collection('deliverables').add({
      project_id: projectId,
      title,
      description: null,
      visibility,
      file_url: fileUrl,
      file_type: null,
      file_size: fileSize,
      version: '1.0',
      uploaded_by: null,
      created_at: new Date().toISOString(),
    });

    revalidatePath(`/admin/projects/${projectId}`);
    revalidatePath(`/freelancer/projects/${projectId}`);
    revalidatePath(`/super-admin/projects/${projectId}`);
    return { error: null };
  } catch (err: any) {
    return { error: err.message || 'Failed to create deliverable' };
  }
}

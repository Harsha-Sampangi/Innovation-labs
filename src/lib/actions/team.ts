'use server';

import { adminDb } from '@/lib/firebase/admin';
import { requireAdminRole } from '@/lib/auth/helpers';

export async function getInternalTeam() {
  await requireAdminRole();

  try {
    const snap = await adminDb
      .collection('profiles')
      .where('role', 'in', ['admin', 'freelancer', 'team_member'])
      .get();

    const team = snap.docs.map((d: any) => ({ id: d.id, ...d.data() })) as any[];

    const assignSnap = await adminDb.collection('team_assignments').get();
    const assignmentCounts = assignSnap.docs.reduce((acc: Record<string, number>, curr: any) => {
      const uid = curr.data().user_id;
      if (uid) acc[uid] = (acc[uid] || 0) + 1;
      return acc;
    }, {});

    const enrichedTeam = team.map((member: any) => ({
      ...member,
      assigned_projects_count: assignmentCounts[member.id] || 0,
    }));

    return { error: null, data: enrichedTeam };
  } catch (err: any) {
    return { error: err.message, data: null };
  }
}

export async function assignUserToProject(projectId: string, userId: string) {
  await requireAdminRole();

  try {
    const existing = await adminDb
      .collection('team_assignments')
      .where('project_id', '==', projectId)
      .where('user_id', '==', userId)
      .limit(1)
      .get();

    if (!existing.empty) {
      return { error: 'User is already assigned to this project' };
    }

    await adminDb.collection('team_assignments').add({
      project_id: projectId,
      user_id: userId,
      created_at: new Date().toISOString(),
    });

    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function removeUserFromProject(assignmentId: string) {
  await requireAdminRole();

  try {
    await adminDb.collection('team_assignments').doc(assignmentId).delete();
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

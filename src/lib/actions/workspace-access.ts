'use server';

import { adminDb } from '@/lib/firebase/admin';
import { getCurrentUser } from '@/lib/firebase/server';
import type { Project, Milestone, Deliverable, Quotation, TeamAssignment, Task, UserRole } from '@/types/database';

export interface UserAuthContext {
  id: string;
  email?: string;
  role: UserRole;
}

/**
 * Helper to determine current user and role.
 */
export async function getCurrentUserAndRole(): Promise<{
  user: UserAuthContext | null;
  role: UserRole | null;
  error: string | null;
}> {
  const fbUser = await getCurrentUser();
  if (!fbUser) {
    return { user: null, role: null, error: 'Not authenticated' };
  }

  const role = fbUser.role || 'student';
  const user: UserAuthContext = {
    id: fbUser.uid,
    email: fbUser.email,
    role,
  };

  return { user, role, error: null };
}

/**
 * Resolves if user has access to a specific project.
 */
export async function resolveProjectAccess(projectId: string) {
  const { user, role, error } = await getCurrentUserAndRole();
  if (error || !user || !role) {
    return { hasAccess: false, user: null, role: null, error: error || 'Unauthorized' };
  }

  if (role === 'super_admin') {
    return { hasAccess: true, user, role, error: null };
  }

  if (role === 'student') {
    const docSnap = await adminDb.collection('projects').doc(projectId).get();
    if (!docSnap.exists || docSnap.data()?.student_id !== user.id) {
      return { hasAccess: false, user, role, error: 'Unauthorized or project not found' };
    }
    return { hasAccess: true, user, role, error: null };
  }

  if (role === 'admin' || role === 'team_member' || role === 'freelancer') {
    const assignSnap = await adminDb
      .collection('team_assignments')
      .where('project_id', '==', projectId)
      .where('user_id', '==', user.id)
      .limit(1)
      .get();

    if (assignSnap.empty && role === 'freelancer') {
      return { hasAccess: false, user, role, error: 'Unauthorized or not assigned to project' };
    }
    // Admins and team members can view projects by default
    return { hasAccess: true, user, role, error: null };
  }

  return { hasAccess: false, user, role, error: 'Unknown role' };
}

/**
 * Gets all workspace projects for current user.
 */
export async function getWorkspaceProjectsForCurrentUser(): Promise<{
  error: string | null;
  data: any[] | null;
  role: UserRole | null;
  user?: UserAuthContext | null;
}> {
  const { user, role, error } = await getCurrentUserAndRole();
  if (error || !user || !role) {
    return { error: error || 'Unauthorized', data: null, role: null, user: null };
  }

  try {
    if (role === 'super_admin' || role === 'admin' || role === 'team_member') {
      const snap = await adminDb.collection('projects').get();
      const projects = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      projects.sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      return { error: null, data: projects, role, user };
    }

    if (role === 'student') {
      const snap = await adminDb
        .collection('projects')
        .where('student_id', '==', user.id)
        .get();
      const projects = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      projects.sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      return { error: null, data: projects, role, user };
    }

    if (role === 'freelancer') {
      const assignSnap = await adminDb
        .collection('team_assignments')
        .where('user_id', '==', user.id)
        .get();

      const projectIds = assignSnap.docs.map((d: any) => d.data().project_id).filter(Boolean);
      if (projectIds.length === 0) {
        return { error: null, data: [], role, user };
      }

      const pSnaps = await Promise.all(
        projectIds.map((id: any) => adminDb.collection('projects').doc(id).get())
      );
      const projects = pSnaps.filter((d: any) => d.exists).map((d: any) => ({ id: d.id, ...d.data() }));
      projects.sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      return { error: null, data: projects, role, user };
    }

    return { error: 'Unknown role', data: null, role: null, user };
  } catch (err: any) {
    return { error: err.message, data: null, role, user };
  }
}

/**
 * Gets full project details for workspace view.
 */
export async function getWorkspaceProjectById(projectId: string): Promise<{
  error: string | null;
  role: string | null;
  data: {
    project: any;
    milestones: Milestone[];
    deliverables: Deliverable[];
    quotations: Quotation[];
    payments: any[];
    team_assignments: any[];
    tasks: Task[];
  } | null;
}> {
  const { hasAccess, role, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) {
    return { error, data: null, role };
  }

  try {
    const projectSnap = await adminDb.collection('projects').doc(projectId).get();
    if (!projectSnap.exists) {
      return { error: 'Project not found', data: null, role };
    }

    const projectData = { id: projectSnap.id, ...projectSnap.data() } as any;

    let studentProfile = null;
    if (projectData.student_id) {
      const sDoc = await adminDb.collection('profiles').doc(projectData.student_id).get();
      if (sDoc.exists) {
        const sData = sDoc.data();
        studentProfile = { name: sData?.name, email: sData?.email, phone: sData?.phone || null };
      }
    }
    projectData.profiles = studentProfile;

    const [milestonesSnap, deliverablesSnap, quotationsSnap, paymentsSnap, teamSnap, tasksSnap] =
      await Promise.all([
        adminDb.collection('milestones').where('project_id', '==', projectId).get(),
        adminDb.collection('deliverables').where('project_id', '==', projectId).get(),
        adminDb.collection('quotations').where('project_id', '==', projectId).get(),
        adminDb.collection('payments').where('project_id', '==', projectId).get(),
        adminDb.collection('team_assignments').where('project_id', '==', projectId).get(),
        adminDb.collection('tasks').where('project_id', '==', projectId).get(),
      ]);

    const milestones = milestonesSnap.docs
      .map((d: any) => ({ id: d.id, ...d.data() } as Milestone))
      .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0));

    let deliverables = deliverablesSnap.docs.map((d: any) => ({ id: d.id, ...d.data() } as Deliverable));
    if (role === 'student') {
      deliverables = deliverables.filter((d: any) => d.visibility === 'student_visible');
    }

    const quotations = quotationsSnap.docs.map((d: any) => ({ id: d.id, ...d.data() } as Quotation));
    const payments = paymentsSnap.docs.map((d: any) => ({ id: d.id, ...d.data() }));

    const team_assignments = await Promise.all(
      teamSnap.docs.map(async (d: any) => {
        const tData = d.data();
        let userProfile = null;
        if (tData.user_id) {
          const uDoc = await adminDb.collection('profiles').doc(tData.user_id).get();
          if (uDoc.exists) {
            const uData = uDoc.data();
            userProfile = { name: uData?.name, email: uData?.email, role: uData?.role };
          }
        }
        return { id: d.id, ...tData, profiles: userProfile };
      })
    );

    const tasks = tasksSnap.docs.map((d: any) => ({ id: d.id, ...d.data() } as Task));

    return {
      error: null,
      role,
      data: {
        project: projectData,
        milestones,
        deliverables,
        quotations,
        payments,
        team_assignments,
        tasks,
      },
    };
  } catch (err: any) {
    return { error: err.message, data: null, role };
  }
}

export async function getGlobalMessages() {
  const { data: projects, error, role } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects || projects.length === 0) return { error, data: [], role };

  const projectIds = projects.map((p: any) => p.id);
  try {
    const msgSnaps = await Promise.all(
      projectIds.map((pid: string) =>
        adminDb.collection('projects').doc(pid).collection('messages').limit(1).get()
      )
    );

    const latestMessages = msgSnaps.flatMap((snap: any) =>
      snap.docs.map((d: any) => ({ id: d.id, ...d.data() }))
    );

    return { error: null, data: latestMessages, role };
  } catch (err: any) {
    return { error: err.message, data: [], role };
  }
}

export async function getGlobalPayments() {
  const { data: projects, error, role } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects || projects.length === 0) {
    return { error, data: { quotations: [], payments: [] }, role };
  }

  const projectIds = projects.map((p: any) => p.id);
  try {
    const [qSnap, pSnap] = await Promise.all([
      adminDb.collection('quotations').where('project_id', 'in', projectIds.slice(0, 30)).get(),
      adminDb.collection('payments').where('project_id', 'in', projectIds.slice(0, 30)).get(),
    ]);

    const quotations = qSnap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    const payments = pSnap.docs.map((d: any) => ({ id: d.id, ...d.data() }));

    return { error: null, role, data: { quotations, payments } };
  } catch (err: any) {
    return { error: err.message, role, data: { quotations: [], payments: [] } };
  }
}

export async function getGlobalTasks() {
  const { data: projects, error, role, user } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects || !user || projects.length === 0) {
    return { error, data: [], role };
  }

  const projectIds = projects.map((p: any) => p.id);
  try {
    const snap = await adminDb
      .collection('tasks')
      .where('project_id', 'in', projectIds.slice(0, 30))
      .get();

    let tasks = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    if (role === 'freelancer') {
      tasks = tasks.filter((t: any) => t.assignee_id === user.id);
    }

    return { error: null, data: tasks, role };
  } catch (err: any) {
    return { error: err.message, data: [], role };
  }
}

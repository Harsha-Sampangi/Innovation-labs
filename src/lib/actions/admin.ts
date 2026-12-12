'use server';

import { adminDb } from '@/lib/firebase/admin';
import { getCurrentUser } from '@/lib/firebase/server';
import { getWorkspaceProjectById } from './workspace-access';
import type { UserRole } from '@/types/database';

async function verifyInternalRole() {
  const user = await getCurrentUser();
  if (!user) {
    return { authorized: false, role: null, user: null };
  }

  const role = user.role;
  if (!role || role === 'student') {
    return { authorized: false, role, user };
  }

  return { authorized: true, role, user };
}

export async function getDashboardStats() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized) return { error: 'Unauthorized', data: null };
  if (role !== 'admin' && role !== 'super_admin') return { error: 'Admin access required', data: null };

  try {
    const [studentsSnap, projectsSnap, leadsSnap] = await Promise.all([
      adminDb.collection('profiles').where('role', '==', 'student').get(),
      adminDb.collection('projects').get(),
      adminDb.collection('leads').where('status', 'in', ['requirement_received', 'consultation_scheduled']).get(),
    ]);

    const activeProjects = projectsSnap.docs.filter((d: any) => {
      const st = d.data().status;
      return st !== 'completed' && st !== 'cancelled';
    }).length;

    return {
      error: null,
      data: {
        totalStudents: studentsSnap.size,
        activeProjects,
        pendingLeads: leadsSnap.size,
        revenue: 0,
      },
    };
  } catch (err: any) {
    return { error: err.message, data: null };
  }
}

export async function getAdminLeads() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized) return { error: 'Unauthorized', data: null };
  if (role === 'freelancer') return { error: 'Freelancers cannot view leads', data: null };

  try {
    const snap = await adminDb.collection('leads').orderBy('created_at', 'desc').get();
    const data = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    return { error: null, data };
  } catch (err: any) {
    // Fallback without orderBy index if needed
    try {
      const snap = await adminDb.collection('leads').get();
      const data = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      return { error: null, data };
    } catch (e: any) {
      return { error: e.message, data: null };
    }
  }
}

export async function getAdminProjects() {
  const { authorized, role, user } = await verifyInternalRole();
  if (!authorized || !user) return { error: 'Unauthorized', data: null };

  try {
    let projectDocs: any[] = [];

    if (role === 'freelancer') {
      const assignSnap = await adminDb
        .collection('team_assignments')
        .where('user_id', '==', user.uid)
        .get();

      const projectIds = assignSnap.docs.map((d: any) => d.data().project_id).filter(Boolean);
      if (projectIds.length === 0) {
        return { error: null, data: [] };
      }

      const pSnaps = await Promise.all(
        projectIds.map((id: string) => adminDb.collection('projects').doc(id).get())
      );
      projectDocs = pSnaps.filter((d: any) => d.exists);
    } else {
      const snap = await adminDb.collection('projects').get();
      projectDocs = snap.docs;
    }

    const projects = await Promise.all(
      projectDocs.map(async (doc: any) => {
        const data = doc.data() || {};
        let studentName = 'Student';
        if (data.student_id) {
          const sDoc = await adminDb.collection('profiles').doc(data.student_id).get();
          if (sDoc.exists) studentName = sDoc.data()?.name || studentName;
        }
        return {
          id: doc.id,
          ...data,
          profiles: { name: studentName },
        };
      })
    );

    return { error: null, data: projects };
  } catch (err: any) {
    return { error: err.message, data: null };
  }
}

export async function getPlatformUsers() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized || (role !== 'admin' && role !== 'super_admin')) {
    return { error: 'Admin access required', data: null };
  }

  try {
    const snap = await adminDb.collection('profiles').get();
    const data = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    return { error: null, data };
  } catch (err: any) {
    return { error: err.message, data: null };
  }
}

export async function getAdminProjectDetails(projectId: string) {
  const result = await getWorkspaceProjectById(projectId);
  return { error: result.error, data: result.data, role: result.role };
}

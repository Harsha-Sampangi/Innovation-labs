'use server';

import { createClient } from '@/lib/supabase/server';
import { User } from '@supabase/supabase-js';
import { Project, Milestone, Deliverable, Quotation, TeamAssignment, Task } from '@/types/database';

// ==========================================
// UNIFIED WORKSPACE ACCESS LAYER
// ==========================================

/**
 * Helper to determine the user's role from the profile table.
 */
export async function getCurrentUserAndRole() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, role: null, error: 'Not authenticated' };
  }

  // Super Admin Hack for Demo
  if (user.email === 'superadmin@innovationlabs.demo') {
    return { user, role: 'super_admin', error: null };
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    return { user, role: null, error: error?.message || 'Profile not found' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userRole = (profile as any)?.role as string;

  return { user, role: userRole, error: null };
}

/**
 * Resolves if the current user has access to a specific project workspace.
 * 
 * Rules:
 * - super_admin: access to all projects
 * - admin / freelancer: access only if they have an active assignment in team_assignments
 * - student: access only if projects.student_id === user.id
 */
export async function resolveProjectAccess(projectId: string) {
  const { user, role, error } = await getCurrentUserAndRole();
  if (error || !user || !role) {
    return { hasAccess: false, user: null, role: null, error: error || 'Unauthorized' };
  }

  const supabase = await createClient();

  if (role === 'super_admin') {
    return { hasAccess: true, user, role, error: null };
  }

  if (role === 'student') {
    // Check if the student owns the project
    const { data: project, error: projError } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('student_id', user.id)
      .single();

    if (projError || !project) {
      return { hasAccess: false, user, role, error: 'Unauthorized or project not found' };
    }
    return { hasAccess: true, user, role, error: null };
  }

  if (role === 'admin' || role === 'team_member' || role === 'freelancer') {
    // Check team_assignments
    const { data: assignment, error: assignmentError } = await supabase
      .from('team_assignments')
      .select('id')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .single();

    if (assignmentError || !assignment) {
      return { hasAccess: false, user, role, error: 'Unauthorized or not assigned to this project' };
    }
    return { hasAccess: true, user, role, error: null };
  }

  return { hasAccess: false, user, role, error: 'Unknown role' };
}

/**
 * Gets all workspace projects for the current user based on their role.
 */
export async function getWorkspaceProjectsForCurrentUser() {
  const { user, role, error } = await getCurrentUserAndRole();
  if (error || !user || !role) {
    return { error: error || 'Unauthorized', data: null, role: null };
  }

  const supabase = await createClient();

  if (role === 'super_admin') {
    const { data, error: fetchError } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    return { error: fetchError?.message, data, role };
  }

  if (role === 'student') {
    const { data, error: fetchError } = await supabase
      .from('projects')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false });
    return { error: fetchError?.message, data, role };
  }

  if (role === 'admin' || role === 'team_member' || role === 'freelancer') {
    // Get projects through assignments
    const { data: assignments, error: fetchError } = await supabase
      .from('team_assignments')
      .select('project_id, projects(*)')
      .eq('user_id', user.id);

    if (fetchError) {
      return { error: fetchError.message, data: null, role };
    }

    // Extract the nested projects array and sort manually since we fetched via a join
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const projects = assignments?.map((a: any) => a.projects).filter(Boolean) || [];
    projects.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return { error: null, data: projects, role };
  }

  return { error: 'Unknown role', data: null, role: null };
}

/**
 * Gets full project details for the workspace, validating access first.
 */
export async function getWorkspaceProjectById(projectId: string): Promise<{
  error: string | null;
  role: string | null;
  data: {
    project: Project & { profiles: { name: string; email: string; phone: string | null; } | null };
    milestones: Milestone[];
    deliverables: Deliverable[];
    quotations: Quotation[];
    payments: any[];
    team_assignments: (TeamAssignment & { profiles: { name: string; email: string; role: string; } | null })[];
    tasks: Task[];
  } | null;
}> {
  const { hasAccess, role, error } = await resolveProjectAccess(projectId);
  if (!hasAccess) {
    return { error, data: null, role };
  }

  const supabase = await createClient();

  // Fetch the project itself
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*, profiles:student_id(name, email, phone)')
    .eq('id', projectId)
    .single();

  if (projectError || !project) {
    return { error: projectError?.message || 'Project not found', data: null, role };
  }

  // Fetch related data safely using Promise.allSettled
  const [
    milestonesResult,
    deliverablesResult,
    quotationsResult,
    paymentsResult,
    teamAssignmentsResult,
    tasksResult
  ] = await Promise.allSettled([
    supabase.from('milestones').select('*').eq('project_id', projectId).order('order_index', { ascending: true }),
    supabase.from('deliverables').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
    supabase.from('quotations').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
    supabase.from('payments').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
    supabase.from('team_assignments').select('*, profiles:user_id(name, role, email)').eq('project_id', projectId),
    supabase.from('tasks').select('*').eq('project_id', projectId).order('created_at', { ascending: false })
  ]);

  const milestones = milestonesResult.status === 'fulfilled' && !milestonesResult.value.error 
    ? milestonesResult.value.data : [];
  
  const deliverables = deliverablesResult.status === 'fulfilled' && !deliverablesResult.value.error 
    ? deliverablesResult.value.data : [];
    
  const quotations = quotationsResult.status === 'fulfilled' && !quotationsResult.value.error 
    ? quotationsResult.value.data : [];

  const payments = paymentsResult.status === 'fulfilled' && !paymentsResult.value.error 
    ? paymentsResult.value.data : [];

  const team_assignments = teamAssignmentsResult.status === 'fulfilled' && !teamAssignmentsResult.value.error 
    ? teamAssignmentsResult.value.data : [];

  const tasks = tasksResult.status === 'fulfilled' && !tasksResult.value.error 
    ? tasksResult.value.data : [];

  // Filter deliverables based on role
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let filteredDeliverables = deliverables as any[];
  if (role === 'student') {
    // Ensure student only sees student_visible deliverables. Treat internal or internal_only as hidden.
    filteredDeliverables = filteredDeliverables.filter(d => d.visibility === 'student_visible');
  }

  return {
    error: null,
    role,
    data: {
      project,
      milestones,
      deliverables: filteredDeliverables,
      quotations,
      payments,
      team_assignments,
      tasks
    }
  };
}

export async function getGlobalMessages() {
  const { data: projects, error, role } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects) return { error, data: [], role };

  const supabase = await createClient();
  const projectIds = projects.map(p => p.id);

  if (projectIds.length === 0) return { error: null, data: [], role };

  // Fetch the latest message for each project
  const { data: messages, error: msgError } = await supabase
    .from('messages')
    .select('*, projects(project_name), profiles:sender_id(name)')
    .in('project_id', projectIds)
    .order('created_at', { ascending: false });

  if (msgError) return { error: msgError.message, data: [], role };

  // Group by project_id and take only the first one
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const latestMessages: any[] = [];
  const seenProjects = new Set();

  for (const msg of (messages as any[] || [])) {
    if (!seenProjects.has(msg.project_id)) {
      seenProjects.add(msg.project_id);
      latestMessages.push(msg);
    }
  }

  return { error: null, data: latestMessages, role };
}

export async function getGlobalPayments() {
  const { data: projects, error, role } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects) return { error, data: { quotations: [], payments: [] }, role };

  const supabase = await createClient();
  const projectIds = projects.map(p => p.id);

  if (projectIds.length === 0) return { error: null, data: { quotations: [], payments: [] }, role };

  // Fetch all quotations and payments for these projects
  const [
    { data: quotations },
    { data: payments }
  ] = await Promise.all([
    supabase.from('quotations').select('*, projects(project_name)').in('project_id', projectIds).order('created_at', { ascending: false }),
    supabase.from('payments').select('*, projects(project_name)').in('project_id', projectIds).order('created_at', { ascending: false })
  ]);

  return {
    error: null,
    role,
    data: {
      quotations: quotations || [],
      payments: payments || []
    }
  };
}

export async function getGlobalTasks() {
  const { data: projects, error, role, user } = await getWorkspaceProjectsForCurrentUser();
  if (error || !projects || !user) return { error, data: [], role };

  const supabase = await createClient();
  const projectIds = projects.map(p => p.id);

  if (projectIds.length === 0) return { error: null, data: [], role };

  let query = supabase
    .from('tasks')
    .select('*, projects(project_name)')
    .in('project_id', projectIds)
    .order('created_at', { ascending: false });

  // If freelancer, only show tasks assigned to them
  if (role === 'freelancer') {
    query = query.eq('assignee_id', user.id);
  }

  const { data: tasks, error: tasksError } = await query;

  if (tasksError) return { error: tasksError.message, data: [], role };
  
  return { error: null, data: tasks, role };
}

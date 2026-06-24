'use server';

import { createClient } from '@/lib/supabase/server';
import { getWorkspaceProjectById } from './workspace-access';
import type { UserRole } from '@/types/database';

// Verify internal role
async function verifyInternalRole() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, role: null, user: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const role = (profile as any)?.role as UserRole | undefined;

  if (!role || role === 'student') {
    return { authorized: false, role, user };
  }

  return { authorized: true, role, user };
}

export async function getDashboardStats() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized) return { error: 'Unauthorized', data: null };
  if (role !== 'admin') return { error: 'Admin access required', data: null };

  const supabase = await createClient();
  
  const [
    { count: totalStudents },
    { count: activeProjects },
    { count: pendingLeads }
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('projects').select('*', { count: 'exact', head: true }).neq('status', 'completed').neq('status', 'cancelled'),
    supabase.from('leads').select('*', { count: 'exact', head: true }).in('status', ['requirement_received', 'consultation_scheduled'])
  ]);

  return {
    error: null,
    data: {
      totalStudents: totalStudents || 0,
      activeProjects: activeProjects || 0,
      pendingLeads: pendingLeads || 0,
      revenue: 0 // Would come from payments table
    }
  };
}

export async function getAdminLeads() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized) return { error: 'Unauthorized', data: null };
  if (role === 'freelancer') return { error: 'Freelancers cannot view leads', data: null };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { error: error.message, data: null };
  return { error: null, data };
}

export async function getAdminProjects() {
  const { authorized, role, user } = await verifyInternalRole();
  if (!authorized || !user) return { error: 'Unauthorized', data: null };

  const supabase = await createClient();
  
  if (role === 'freelancer') {
    // Freelancers only see assigned projects
    const { data: assignments } = await supabase
      .from('team_assignments')
      .select('project_id')
      .eq('user_id', user.id);
      
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const projectIds = assignments?.map((a: any) => a.project_id) || [];
    
    if (projectIds.length === 0) {
      return { error: null, data: [] };
    }

    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        profiles:student_id (name)
      `)
      .in('id', projectIds)
      .order('created_at', { ascending: false });

    return { error: error?.message || null, data };
  } else {
    // Admins and Team Members see all projects
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        profiles:student_id (name)
      `)
      .order('created_at', { ascending: false });

    return { error: error?.message || null, data };
  }
}

export async function getPlatformUsers() {
  const { authorized, role } = await verifyInternalRole();
  if (!authorized || role !== 'admin') return { error: 'Admin access required', data: null };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { error: error.message, data: null };
  return { error: null, data };
}

export async function getAdminProjectDetails(projectId: string) {
  const result = await getWorkspaceProjectById(projectId);
  return { error: result.error, data: result.data, role: result.role };
}

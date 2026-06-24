'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAdminRole } from '@/lib/auth/helpers';

export async function getInternalTeam() {
  await requireAdminRole(); // Or super_admin (which requireAdminRole permits)
  const supabase = await createClient();

  const { data: team, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['admin', 'freelancer', 'team_member'])
    .order('role', { ascending: true })
    .order('name', { ascending: true });

  if (error) return { error: error.message, data: null };

  // Get project assignment counts
  const { data: assignments, error: assignmentsError } = await supabase
    .from('team_assignments')
    .select('user_id');
    
  if (assignmentsError) return { error: assignmentsError.message, data: null };

  const assignmentCounts = assignments.reduce((acc: Record<string, number>, curr: any) => {
    acc[curr.user_id] = (acc[curr.user_id] || 0) + 1;
    return acc;
  }, {});

  const enrichedTeam = team.map((member: any) => ({
    ...member,
    assigned_projects_count: assignmentCounts[member.id] || 0
  }));

  return { error: null, data: enrichedTeam };
}

export async function assignUserToProject(projectId: string, userId: string) {
  await requireAdminRole();
  const supabase = await createClient();

  // Check if already assigned
  const { data: existing } = await supabase
    .from('team_assignments')
    .select('id')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .single();

  if (existing) {
    return { error: 'User is already assigned to this project' };
  }

  const { error } = await supabase
    .from('team_assignments')
    .insert({
      project_id: projectId,
      user_id: userId
    } as any);

  if (error) return { error: error.message };
  return { success: true };
}

export async function removeUserFromProject(assignmentId: string) {
  await requireAdminRole();
  const supabase = await createClient();

  const { error } = await supabase
    .from('team_assignments')
    .delete()
    .eq('id', assignmentId);

  if (error) return { error: error.message };
  return { success: true };
}

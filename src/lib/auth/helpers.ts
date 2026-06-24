import { createClient } from '@/lib/supabase/server';
import { UserRole } from '@/types/database';

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

export async function getCurrentUserWithProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: profile } = await (supabase.from('profiles') as any)
    .select('role')
    .eq('id', user.id)
    .single();

  return { user, profile };
}

export async function requireAuth() {
  const data = await getCurrentUserWithProfile();
  if (!data?.user) throw new Error('Unauthorized');
  return data;
}

export async function requireRole(...allowedRoles: UserRole[]) {
  const data = await requireAuth();
  if (!data.profile?.role || !allowedRoles.includes(data.profile.role as UserRole)) {
    throw new Error('Forbidden: Insufficient permissions');
  }
  return data;
}

export async function requireAdminRole() {
  return requireRole('admin', 'super_admin');
}

export async function requireInternalRole() {
  return requireRole('admin', 'team_member', 'freelancer', 'super_admin');
}

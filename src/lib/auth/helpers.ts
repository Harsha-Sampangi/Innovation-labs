import { getCurrentUser as getFirebaseUser } from '@/lib/firebase/server';
import { adminDb } from '@/lib/firebase/admin';
import type { UserRole } from '@/types/database';

export async function getCurrentUser() {
  const user = await getFirebaseUser();
  if (!user) return null;
  return {
    id: user.uid,
    email: user.email,
    user_metadata: { name: user.name },
  };
}

export async function getCurrentUserWithProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const profileDoc = await adminDb.collection('profiles').doc(user.id).get();
  const profile = profileDoc.exists ? profileDoc.data() : { role: 'student' };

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

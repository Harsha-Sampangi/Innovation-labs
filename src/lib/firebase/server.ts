import { cookies } from 'next/headers';
import { adminAuth, adminDb } from './admin';
import type { UserRole } from '@/types/database';

export interface ServerUser {
  uid: string;
  email?: string;
  role?: UserRole;
  name?: string;
}

/**
 * Returns current authenticated Firebase user from __session cookie.
 */
export async function getCurrentUser(): Promise<ServerUser | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('__session')?.value;

    if (!sessionCookie) {
      return null;
    }

    // Verify session cookie or idToken
    let decoded;
    try {
      decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    } catch {
      // Fallback in case client sent an ID token directly
      decoded = await adminAuth.verifyIdToken(sessionCookie, true);
    }

    if (!decoded) return null;

    // Check custom claims for role first
    let role = (decoded.role as UserRole) || null;

    // Fallback to Firestore profile role if not present in custom claims
    if (!role) {
      const profileDoc = await adminDb.collection('profiles').doc(decoded.uid).get();
      if (profileDoc.exists) {
        role = (profileDoc.data()?.role as UserRole) || null;
      }
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
      role: role ?? 'student',
      name: decoded.name || decoded.email?.split('@')[0],
    };
  } catch (error) {
    return null;
  }
}

/**
 * Get profile data from Firestore by user ID.
 */
export async function getUserProfile(userId: string) {
  try {
    const doc = await adminDb.collection('profiles').doc(userId).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Fetch role of currently logged in user.
 */
export async function getUserRole(): Promise<UserRole | null> {
  const user = await getCurrentUser();
  return user?.role ?? null;
}

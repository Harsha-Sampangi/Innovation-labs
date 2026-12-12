'use server';

import { redirect } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { getCurrentUser } from '@/lib/firebase/server';
import type { UserRole } from '@/types/database';
import { cookies } from 'next/headers';

/**
 * Sign in user using Firebase Identity Toolkit REST API and establish server session cookie.
 */
export async function signInWithEmail(email: string, password: string) {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) {
      return { error: 'Firebase API key missing' };
    }

    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      const msg = data?.error?.message || 'Invalid email or password.';
      return { error: msg.replace(/_/g, ' ') };
    }

    const { idToken, localId } = data;
    const expiresIn = 60 * 60 * 24 * 5 * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    const cookieStore = await cookies();
    cookieStore.set('__session', sessionCookie, {
      maxAge: expiresIn / 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      sameSite: 'lax',
    });

    return { data: { user: { id: localId, email } } };
  } catch (err: any) {
    console.error('signInWithEmail error:', err);
    return { error: err.message || 'Authentication failed' };
  }
}

/**
 * Creates new user in Firebase Auth and profile in Firestore.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  metadata: { name: string; phone?: string; college?: string; role?: UserRole }
) {
  try {
    const userRole = metadata.role || 'student';

    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: metadata.name,
    });

    await adminAuth.setCustomUserClaims(userRecord.uid, { role: userRole });

    await adminDb.collection('profiles').doc(userRecord.uid).set({
      id: userRecord.uid,
      name: metadata.name,
      email,
      phone: metadata.phone || null,
      college: metadata.college || null,
      role: userRole,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    return await signInWithEmail(email, password);
  } catch (error: any) {
    console.error('Sign up error:', error);
    return { error: error.message || 'Failed to sign up.' };
  }
}

/**
 * Trigger password reset email via Firebase Auth.
 */
export async function forgotPassword(email: string) {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) return { error: 'Firebase API key missing' };

    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
      }
    );

    if (!res.ok) {
      const data = await res.json();
      return { error: data?.error?.message || 'Password reset failed' };
    }

    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Password reset failed' };
  }
}

/**
 * Reset password for currently authenticated user.
 */
export async function resetPassword(password: string) {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: 'Not authenticated' };

    await adminAuth.updateUser(user.uid, { password });
    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Password update failed' };
  }
}

/**
 * Fallback for Google sign-in server action.
 */
export async function signInWithGoogle(_redirect?: string): Promise<{ url?: string; error?: string }> {
  return { error: 'Please use the Google sign-in button directly.' };
}

/**
 * Sign out and clear session cookie.
 */
export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete('__session');
  redirect('/auth/login');
}

/**
 * Returns role of active user.
 */
export async function getUserRole(): Promise<UserRole | null> {
  const user = await getCurrentUser();
  return user?.role ?? null;
}

'use server';

import { adminDb } from '@/lib/firebase/admin';
import { getCurrentUser } from '@/lib/firebase/server';
import { revalidatePath } from 'next/cache';

// --- USER SETTINGS ACTIONS ---

export async function getUserSettings() {
  const user = await getCurrentUser();
  if (!user) return { data: null, error: 'Unauthorized' };

  try {
    const docSnap = await adminDb.collection('user_settings').doc(user.uid).get();

    if (!docSnap.exists) {
      const defaultSettings = {
        id: user.uid,
        notification_preferences: {},
        work_preferences: {},
        project_preferences: {},
        billing_preferences: {},
        availability_status: 'available',
        availability_note: null,
      };

      await adminDb.collection('user_settings').doc(user.uid).set(defaultSettings);
      return { data: defaultSettings, error: null };
    }

    return { data: { id: docSnap.id, ...docSnap.data() }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateUserSettings(updates: any, pathToRevalidate: string) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  try {
    await adminDb.collection('user_settings').doc(user.uid).set(updates, { merge: true });
    revalidatePath(pathToRevalidate);
    return { error: null };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function updateProfile(updates: any, pathToRevalidate: string) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  try {
    await adminDb.collection('profiles').doc(user.uid).set(updates, { merge: true });
    revalidatePath(pathToRevalidate);
    return { error: null };
  } catch (err: any) {
    return { error: err.message };
  }
}

// --- PLATFORM SETTINGS ACTIONS ---

export async function getPlatformSettings() {
  try {
    const docSnap = await adminDb.collection('platform_settings').doc('general').get();
    if (!docSnap.exists) {
      return { data: { id: 'general' }, error: null };
    }
    return { data: { id: docSnap.id, ...docSnap.data() }, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updatePlatformSettings(updates: any, pathToRevalidate: string) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  try {
    await adminDb.collection('platform_settings').doc('general').set(
      { ...updates, updated_by: user.uid, updated_at: new Date().toISOString() },
      { merge: true }
    );

    revalidatePath(pathToRevalidate);
    return { error: null };
  } catch (err: any) {
    return { error: err.message };
  }
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import { auth, db } from '@/lib/firebase/client';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import type { Profile, UserRole } from '@/types/database';

interface AuthState {
  user: { id: string; email?: string | null; name?: string | null } | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    role: null,
    loading: true,
  });

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    try {
      const snap = await getDoc(doc(db, 'profiles', userId));
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as Profile;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        // Sync cookie session
        try {
          const idToken = await fbUser.getIdToken();
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });
        } catch (e) {
          console.error('Error syncing session cookie:', e);
        }

        const profile = await fetchProfile(fbUser.uid);
        setState({
          user: {
            id: fbUser.uid,
            email: fbUser.email,
            name: fbUser.displayName,
          },
          profile,
          role: profile?.role ?? 'student',
          loading: false,
        });
      } else {
        fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
        setState({
          user: null,
          profile: null,
          role: null,
          loading: false,
        });
      }
    });

    return () => unsubscribe();
  }, [fetchProfile]);

  return state;
}

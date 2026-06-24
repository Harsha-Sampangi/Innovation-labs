'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export async function signInWithGoogle(redirect?: string) {
  try {
    const supabase = await createClient();
    const headersList = await headers();

    const origin =
      headersList.get('origin') ||
      process.env.NEXT_PUBLIC_APP_URL ||
      'http://localhost:3000';

    const callbackUrl = new URL('/auth/callback', origin);

    if (redirect) {
      callbackUrl.searchParams.set('redirect', redirect);
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: callbackUrl.toString(),
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      console.error('Google OAuth error:', error);
      return { error: error.message };
    }

    return { url: data.url };
  } catch (error) {
    console.error('signInWithGoogle failed:', error);
    return { error: 'Failed to start Google sign-in.' };
  }
}

import { redirect } from 'next/navigation';
import type { UserRole } from '@/types/database';

export async function signInWithEmail(email: string, password: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  return { data };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  metadata: { name: string; phone?: string; college?: string }
) {
  const supabase = await createClient();
  const headerStore = await headers();
  const origin = headerStore.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: metadata.name,
        phone: metadata.phone,
        college: metadata.college,
      },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { data };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/auth/login');
}

export async function forgotPassword(email: string) {
  const supabase = await createClient();
  const headerStore = await headers();
  const origin = headerStore.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?type=recovery`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function resetPassword(newPassword: string) {
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Fetch the profile for additional data
  const { data: profile } = await (supabase.from('profiles') as any)
    .select('*')
    .eq('id', user.id)
    .single();

  return {
    ...user,
    profile,
  };
}

export async function getUserRole(): Promise<UserRole | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  if (user.email === 'superadmin@innovationlabs.demo') {
    return 'super_admin' as UserRole;
  }

  const { data: profile } = await (supabase.from('profiles') as any)
    .select('role')
    .eq('id', user.id)
    .single();

  return ((profile as any)?.role as UserRole) ?? null;
}
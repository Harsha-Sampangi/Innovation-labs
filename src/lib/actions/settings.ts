'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// --- USER SETTINGS ACTIONS ---

export async function getUserSettings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('user_settings')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is not found
    return { data: null, error: error.message };
  }

  // Auto-initialize if empty
  if (!data) {
    const defaultSettings = {
      id: user.id,
      notification_preferences: {},
      work_preferences: {},
      project_preferences: {},
      billing_preferences: {},
      availability_status: 'available',
      availability_note: null
    };
    
    // We don't await this purely because we want to return immediately, but it's safer to await
    const { data: inserted, error: insertError } = await supabase
      .from('user_settings')
      .insert(defaultSettings)
      .select()
      .single();
      
    if (insertError) return { data: null, error: insertError.message };
    return { data: inserted, error: null };
  }

  return { data, error: null };
}

export async function updateUserSettings(updates: any, pathToRevalidate: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('user_settings')
    .update(updates)
    .eq('id', user.id);

  if (error) return { error: error.message };

  revalidatePath(pathToRevalidate);
  return { error: null };
}

export async function updateProfile(updates: any, pathToRevalidate: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id);

  if (error) return { error: error.message };

  revalidatePath(pathToRevalidate);
  return { error: null };
}

// --- PLATFORM SETTINGS ACTIONS ---

export async function getPlatformSettings() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('platform_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function updatePlatformSettings(updates: any, pathToRevalidate: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  // Note: RLS ensures only super_admin can update.
  const { error } = await supabase
    .from('platform_settings')
    .update({ ...updates, updated_by: user.id })
    .eq('id', 1);

  if (error) return { error: error.message };

  revalidatePath(pathToRevalidate);
  return { error: null };
}

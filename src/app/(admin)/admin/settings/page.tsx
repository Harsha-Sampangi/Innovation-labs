import { createClient } from '@/lib/supabase/server';
import { requireAdminRole } from '@/lib/auth/helpers';
import { AdminSettingsClient } from './settings-client';
import { getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireAdminRole();
  const supabase = await createClient();
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
    
  const { data: userSettings } = await getUserSettings();

  return <AdminSettingsClient profile={profile} userSettings={userSettings} />;
}

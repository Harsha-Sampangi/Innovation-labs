import { createClient } from '@/lib/supabase/server';
import { requireAdminRole } from '@/lib/auth/helpers';
import { SuperAdminSettingsClient } from './settings-client';
import { getUserSettings, getPlatformSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireAdminRole();
  const supabase = await createClient();
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
    
  const { data: userSettings } = await getUserSettings();
  const { data: platformSettings } = await getPlatformSettings();

  return (
    <SuperAdminSettingsClient 
      profile={profile} 
      userSettings={userSettings} 
      platformSettings={platformSettings} 
    />
  );
}

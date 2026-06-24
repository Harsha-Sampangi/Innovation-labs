import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/helpers';
import { FreelancerSettingsClient } from './settings-client';
import { getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireRole('freelancer');
  const supabase = await createClient();
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
    
  const { data: userSettings } = await getUserSettings();

  return <FreelancerSettingsClient profile={profile} userSettings={userSettings} />;
}

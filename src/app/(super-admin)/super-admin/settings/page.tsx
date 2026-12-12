import { adminDb } from '@/lib/firebase/admin';
import { requireRole } from '@/lib/auth/helpers';
import { SuperAdminSettingsClient } from './settings-client';
import { getPlatformSettings, getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireRole('super_admin');
  const profileDoc = await adminDb.collection('profiles').doc(user.id).get();
  const profile = profileDoc.exists ? ({ id: profileDoc.id, ...profileDoc.data() } as any) : null;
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

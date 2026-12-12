import { adminDb } from '@/lib/firebase/admin';
import { requireInternalRole } from '@/lib/auth/helpers';
import { AdminSettingsClient } from './settings-client';
import { getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireInternalRole();
  const profileDoc = await adminDb.collection('profiles').doc(user.id).get();
  const profile = profileDoc.exists ? ({ id: profileDoc.id, ...profileDoc.data() } as any) : null;
  const { data: userSettings } = await getUserSettings();

  return <AdminSettingsClient profile={profile} userSettings={userSettings} />;
}

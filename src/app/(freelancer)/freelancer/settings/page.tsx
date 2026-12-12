import { adminDb } from '@/lib/firebase/admin';
import { requireRole } from '@/lib/auth/helpers';
import { FreelancerSettingsClient } from './settings-client';
import { getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireRole('freelancer');
  const profileDoc = await adminDb.collection('profiles').doc(user.id).get();
  const profile = profileDoc.exists ? ({ id: profileDoc.id, ...profileDoc.data() } as any) : null;
  const { data: userSettings } = await getUserSettings();

  return <FreelancerSettingsClient profile={profile} userSettings={userSettings} />;
}

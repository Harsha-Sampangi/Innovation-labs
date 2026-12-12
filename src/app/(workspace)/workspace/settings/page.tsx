import { adminDb } from '@/lib/firebase/admin';
import { requireRole } from '@/lib/auth/helpers';
import { WorkspaceSettingsClient } from './settings-client';
import { getUserSettings } from '@/lib/actions/settings';

export default async function SettingsPage() {
  const { user } = await requireRole('student');
  const profileDoc = await adminDb.collection('profiles').doc(user.id).get();
  const profile = profileDoc.exists ? ({ id: profileDoc.id, ...profileDoc.data() } as any) : null;
  const { data: userSettings } = await getUserSettings();

  return <WorkspaceSettingsClient profile={profile} userSettings={userSettings} />;
}

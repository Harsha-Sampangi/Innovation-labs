'use client';

import { useState } from 'react';
import { SettingsLayout } from '@/components/settings/settings-layout';
import { ProfileSection } from '@/components/settings/profile-section';
import { AccountSecuritySection } from '@/components/settings/account-security-section';
import { NotificationsSection } from '@/components/settings/notifications-section';
import { GenericPreferencesSection } from '@/components/settings/preferences-section';
import { AvailabilitySection } from '@/components/settings/availability-section';
import { User, Shield, Bell, LayoutDashboard, Clock, HelpCircle } from 'lucide-react';

const navItems = [
  { id: 'profile', title: 'Profile', icon: <User className="h-4 w-4" /> },
  { id: 'account', title: 'Account & Security', icon: <Shield className="h-4 w-4" /> },
  { id: 'availability', title: 'Availability', icon: <Clock className="h-4 w-4" /> },
  { id: 'notifications', title: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'preferences', title: 'Work Preferences', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'support', title: 'Support', icon: <HelpCircle className="h-4 w-4" /> },
];

const notificationToggles = [
  { id: 'new_assigned_project', label: 'New Assigned Project', description: 'When you are assigned to a new project.' },
  { id: 'new_message', label: 'New Message', description: 'When someone replies in an assigned project chat.' },
  { id: 'new_task', label: 'New Task', description: 'When a task is assigned to you.' },
  { id: 'deliverable_uploaded', label: 'Deliverable Uploaded', description: 'When a deliverable is added to your project.' },
];

const workPrefFields: any[] = [
  { id: 'default_landing', label: 'Default Landing Page', type: 'select', placeholder: 'Select page', defaultValue: 'dashboard', options: [
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'projects', label: 'Assigned Projects' },
    { value: 'tasks', label: 'Tasks' }
  ]}
];

export function FreelancerSettingsClient({ 
  profile, 
  userSettings 
}: { 
  profile: any, 
  userSettings: any 
}) {
  const [activeSection, setActiveSection] = useState('profile');

  return (
    <SettingsLayout
      title="Freelancer Settings"
      description="Manage your freelancer profile, notifications, and availability."
      navItems={navItems}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {activeSection === 'profile' && (
        <ProfileSection profile={profile} role="freelancer" />
      )}
      
      {activeSection === 'account' && (
        <AccountSecuritySection email={profile?.email} />
      )}

      {activeSection === 'availability' && (
        <AvailabilitySection 
          currentStatus={userSettings?.availability_status}
          currentNote={userSettings?.availability_note}
        />
      )}
      
      {activeSection === 'notifications' && (
        <NotificationsSection 
          toggles={notificationToggles} 
          preferences={userSettings?.notification_preferences || {}} 
        />
      )}
      
      {activeSection === 'preferences' && (
        <GenericPreferencesSection
          title="Work Preferences"
          description="Customize your dashboard experience."
          settingsKey="work_preferences"
          fields={workPrefFields}
          preferences={userSettings?.work_preferences || {}}
        />
      )}

      {activeSection === 'support' && (
        <div className="p-8 border rounded-lg text-center space-y-4">
          <HelpCircle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-xl font-medium">Help & Support</h3>
          <p className="text-muted-foreground">If you have any issues with projects, tasks, or the platform, please reach out via your assigned project chats or contact freelancer-support@innovationlabs.demo.</p>
        </div>
      )}
    </SettingsLayout>
  );
}

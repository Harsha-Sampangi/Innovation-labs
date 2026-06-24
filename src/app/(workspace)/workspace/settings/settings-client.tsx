'use client';

import { useState } from 'react';
import { SettingsLayout } from '@/components/settings/settings-layout';
import { ProfileSection } from '@/components/settings/profile-section';
import { AccountSecuritySection } from '@/components/settings/account-security-section';
import { NotificationsSection } from '@/components/settings/notifications-section';
import { GenericPreferencesSection } from '@/components/settings/preferences-section';
import { User, Shield, Bell, LayoutDashboard, CreditCard, HelpCircle } from 'lucide-react';

const navItems = [
  { id: 'profile', title: 'Profile', icon: <User className="h-4 w-4" /> },
  { id: 'account', title: 'Account & Security', icon: <Shield className="h-4 w-4" /> },
  { id: 'notifications', title: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'preferences', title: 'Project Preferences', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'billing', title: 'Billing Preferences', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'support', title: 'Support / Help', icon: <HelpCircle className="h-4 w-4" /> },
];

const notificationToggles = [
  { id: 'new_message', label: 'New Message', description: 'When someone replies in the project chat.' },
  { id: 'deliverable_uploaded', label: 'Deliverable Uploaded', description: 'When a new file is uploaded to your project.' },
  { id: 'milestone_updated', label: 'Milestone Updated', description: 'When a project milestone changes status.' },
  { id: 'payment_update', label: 'Payment / Quotation Update', description: 'When a new quotation is sent or payment is verified.' },
];

const projectPrefFields: any[] = [
  { id: 'default_tab', label: 'Default Project Tab', type: 'select', placeholder: 'Select tab', defaultValue: 'overview', options: [
    { value: 'overview', label: 'Overview' },
    { value: 'messages', label: 'Messages' },
    { value: 'deliverables', label: 'Deliverables' },
    { value: 'payments', label: 'Payments' }
  ]}
];

const billingPrefFields: any[] = [
  { id: 'billing_contact_name', label: 'Billing Contact Name', type: 'text', placeholder: 'Name for invoices' },
  { id: 'billing_email', label: 'Billing Email (If different)', type: 'text', placeholder: 'finance@example.com' },
];

export function WorkspaceSettingsClient({ 
  profile, 
  userSettings 
}: { 
  profile: any, 
  userSettings: any 
}) {
  const [activeSection, setActiveSection] = useState('profile');

  return (
    <SettingsLayout
      title="Settings"
      description="Manage your profile, preferences, and account security."
      navItems={navItems}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {activeSection === 'profile' && (
        <ProfileSection profile={profile} role="student" />
      )}
      
      {activeSection === 'account' && (
        <AccountSecuritySection email={profile?.email} />
      )}
      
      {activeSection === 'notifications' && (
        <NotificationsSection 
          toggles={notificationToggles} 
          preferences={userSettings?.notification_preferences || {}} 
        />
      )}
      
      {activeSection === 'preferences' && (
        <GenericPreferencesSection
          title="Project Preferences"
          description="Customize how you interact with your project workspaces."
          settingsKey="project_preferences"
          fields={projectPrefFields}
          preferences={userSettings?.project_preferences || {}}
        />
      )}

      {activeSection === 'billing' && (
        <GenericPreferencesSection
          title="Billing Preferences"
          description="Manage billing contacts and invoice visibility."
          settingsKey="billing_preferences"
          fields={billingPrefFields}
          preferences={userSettings?.billing_preferences || {}}
        />
      )}

      {activeSection === 'support' && (
        <div className="p-8 border rounded-lg text-center space-y-4">
          <HelpCircle className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-xl font-medium">Need Help?</h3>
          <p className="text-muted-foreground">For any immediate issues, please use the Messages tab in your active project workspace. For platform issues, contact support@innovationlabs.demo.</p>
        </div>
      )}
    </SettingsLayout>
  );
}

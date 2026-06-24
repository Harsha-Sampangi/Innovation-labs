'use client';

import { useState } from 'react';
import { SettingsLayout } from '@/components/settings/settings-layout';
import { ProfileSection } from '@/components/settings/profile-section';
import { AccountSecuritySection } from '@/components/settings/account-security-section';
import { NotificationsSection } from '@/components/settings/notifications-section';
import { AvailabilitySection } from '@/components/settings/availability-section';
import { PlatformSettingsSection } from '@/components/settings/platform-settings-section';
import { User, Shield, Bell, Clock, Building, Settings, CreditCard, Inbox } from 'lucide-react';

const navItems = [
  // Personal Group
  { id: 'profile', title: 'My Profile', icon: <User className="h-4 w-4" /> },
  { id: 'account', title: 'My Account & Security', icon: <Shield className="h-4 w-4" /> },
  { id: 'availability', title: 'My Availability', icon: <Clock className="h-4 w-4" /> },
  { id: 'notifications', title: 'My Notifications', icon: <Bell className="h-4 w-4" /> },
  // Platform Group
  { id: 'org_settings', title: 'Organization Settings', icon: <Building className="h-4 w-4 text-primary" /> },
  { id: 'workflow_settings', title: 'Workflow Settings', icon: <Settings className="h-4 w-4 text-primary" /> },
  { id: 'billing_settings', title: 'Billing & Quotation', icon: <CreditCard className="h-4 w-4 text-primary" /> },
  { id: 'lead_settings', title: 'Lead/CRM Settings', icon: <Inbox className="h-4 w-4 text-primary" /> },
];

const orgFields: any[] = [
  { id: 'org_name', label: 'Organization Name', type: 'text', defaultValue: 'Innovation Labs' },
  { id: 'support_email', label: 'Support Email', type: 'text', defaultValue: 'support@innovationlabs.demo' },
  { id: 'website_url', label: 'Website URL', type: 'text', defaultValue: 'https://innovationlabs.demo' },
];

const workflowFields: any[] = [
  { id: 'default_project_prefix', label: 'Project ID Prefix', type: 'text', defaultValue: 'PRJ-' },
  { id: 'max_active_projects_per_freelancer', label: 'Max Active Projects per Freelancer', type: 'number', defaultValue: 5 },
];

const billingFields: any[] = [
  { id: 'currency', label: 'Default Currency', type: 'text', defaultValue: 'USD' },
  { id: 'tax_rate_percent', label: 'Default Tax Rate (%)', type: 'number', defaultValue: 0 },
  { id: 'payment_terms', label: 'Default Payment Terms (Days)', type: 'number', defaultValue: 15 },
];

export function SuperAdminSettingsClient({ 
  profile, 
  userSettings,
  platformSettings 
}: { 
  profile: any, 
  userSettings: any,
  platformSettings: any
}) {
  const [activeSection, setActiveSection] = useState('profile');

  return (
    <SettingsLayout
      title="Super Admin Settings"
      description="Manage your personal profile and global platform configurations."
      navItems={navItems}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {/* PERSONAL SETTINGS */}
      {activeSection === 'profile' && (
        <ProfileSection profile={profile} role="super_admin" />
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
          toggles={[]} // Keep simple for super admin for now
          preferences={userSettings?.notification_preferences || {}} 
        />
      )}

      {/* PLATFORM SETTINGS */}
      {activeSection === 'org_settings' && (
        <PlatformSettingsSection
          title="Organization Settings"
          description="Global brand and contact information."
          settingsKey="organization_settings"
          fields={orgFields}
          platformSettings={platformSettings}
        />
      )}
      {activeSection === 'workflow_settings' && (
        <PlatformSettingsSection
          title="Workflow Settings"
          description="Configure project execution rules and limits."
          settingsKey="workflow_settings"
          fields={workflowFields}
          platformSettings={platformSettings}
        />
      )}
      {activeSection === 'billing_settings' && (
        <PlatformSettingsSection
          title="Billing & Quotation Settings"
          description="Default values for financial documents and invoices."
          settingsKey="billing_settings"
          fields={billingFields}
          platformSettings={platformSettings}
        />
      )}
      {activeSection === 'lead_settings' && (
        <div className="p-8 border rounded-lg text-center space-y-4 border-primary/20">
          <Inbox className="h-12 w-12 mx-auto text-primary" />
          <h3 className="text-xl font-medium">Lead CRM Webhooks</h3>
          <p className="text-muted-foreground">To configure external lead generation webhooks, please use the API Keys tab (Coming Soon).</p>
        </div>
      )}
    </SettingsLayout>
  );
}

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { updateUserSettings } from '@/lib/actions/settings';
import { toast } from 'sonner';

export interface NotificationToggle {
  id: string;
  label: string;
  description: string;
  defaultChecked?: boolean;
}

export function NotificationsSection({ 
  toggles, 
  preferences 
}: { 
  toggles: NotificationToggle[], 
  preferences: Record<string, boolean> 
}) {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    toggles.forEach(t => {
      initial[t.id] = preferences?.[t.id] ?? (t.defaultChecked ?? true);
    });
    return initial;
  });

  const handleToggle = async (id: string, checked: boolean) => {
    const newPrefs = { ...prefs, [id]: checked };
    setPrefs(newPrefs);
    
    // Save immediately
    const { error } = await updateUserSettings({ notification_preferences: newPrefs }, '/');
    if (error) {
      toast.error('Failed to save preference.');
      // Revert on error
      setPrefs(prefs);
    } else {
      toast.success('Notification preferences updated.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>Choose what alerts and updates you want to receive.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {toggles.map((toggle) => (
          <div key={toggle.id} className="flex items-center justify-between space-x-2">
            <div className="flex flex-col space-y-1">
              <Label className="text-base font-medium leading-none">{toggle.label}</Label>
              <p className="text-sm text-muted-foreground">{toggle.description}</p>
            </div>
            <Switch 
              checked={prefs[toggle.id]} 
              onCheckedChange={(c) => handleToggle(toggle.id, c)} 
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

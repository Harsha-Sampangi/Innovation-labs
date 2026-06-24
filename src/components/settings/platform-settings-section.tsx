'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updatePlatformSettings } from '@/lib/actions/settings';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export interface PlatformConfigField {
  id: string;
  label: string;
  type: 'text' | 'number';
  placeholder?: string;
  defaultValue?: string | number;
}

export function PlatformSettingsSection({ 
  title, 
  description, 
  settingsKey,
  fields, 
  platformSettings 
}: { 
  title: string;
  description: string;
  settingsKey: 'organization_settings' | 'team_role_settings' | 'lead_settings' | 'workflow_settings' | 'billing_settings' | 'communication_settings' | 'integrations_settings';
  fields: PlatformConfigField[];
  platformSettings: any;
}) {
  const [isSaving, setIsSaving] = useState(false);
  
  const currentSettings = platformSettings?.[settingsKey] || {};
  const [prefs, setPrefs] = useState<Record<string, string | number>>(() => {
    const initial: Record<string, string | number> = {};
    fields.forEach(f => {
      initial[f.id] = currentSettings[f.id] ?? f.defaultValue ?? '';
    });
    return initial;
  });

  const handleChange = (id: string, value: string) => {
    setPrefs({ ...prefs, [id]: value });
  };

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updatePlatformSettings({ [settingsKey]: prefs }, '/');
    setIsSaving(false);

    if (error) {
      toast.error(`Failed to save ${title}.`);
    } else {
      toast.success(`${title} updated globally.`);
    }
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-primary">{title}</CardTitle>
        <CardDescription>{description} These settings apply to the entire platform.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-2">
            <Label>{field.label}</Label>
            <Input 
              type={field.type}
              placeholder={field.placeholder} 
              value={prefs[field.id]} 
              onChange={(e) => handleChange(field.id, e.target.value)} 
            />
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Platform Settings
        </Button>
      </CardFooter>
    </Card>
  );
}

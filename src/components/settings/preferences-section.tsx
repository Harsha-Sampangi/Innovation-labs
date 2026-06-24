'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updateUserSettings } from '@/lib/actions/settings';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export interface PreferenceField {
  id: string;
  label: string;
  type: 'select' | 'text';
  options?: { value: string; label: string }[];
  placeholder?: string;
  defaultValue?: string;
}

export function GenericPreferencesSection({ 
  title, 
  description, 
  settingsKey,
  fields, 
  preferences 
}: { 
  title: string;
  description: string;
  settingsKey: 'work_preferences' | 'project_preferences' | 'billing_preferences';
  fields: PreferenceField[];
  preferences: Record<string, string>;
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    fields.forEach(f => {
      initial[f.id] = preferences?.[f.id] || f.defaultValue || '';
    });
    return initial;
  });

  const handleChange = (id: string, value: string) => {
    setPrefs({ ...prefs, [id]: value });
  };

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updateUserSettings({ [settingsKey]: prefs }, '/');
    setIsSaving(false);

    if (error) {
      toast.error('Failed to save preferences.');
    } else {
      toast.success('Preferences updated successfully.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-2">
            <Label>{field.label}</Label>
            {field.type === 'select' && field.options ? (
              <Select 
                value={prefs[field.id]} 
                onValueChange={(val) => handleChange(field.id, val || '')}
              >
                <SelectTrigger>
                  <SelectValue placeholder={field.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {field.options.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input 
                placeholder={field.placeholder} 
                value={prefs[field.id]} 
                onChange={(e) => handleChange(field.id, e.target.value)} 
              />
            )}
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Preferences
        </Button>
      </CardFooter>
    </Card>
  );
}

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { updateUserSettings } from '@/lib/actions/settings';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function AvailabilitySection({ 
  currentStatus, 
  currentNote 
}: { 
  currentStatus: string, 
  currentNote: string 
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState(currentStatus || 'available');
  const [note, setNote] = useState(currentNote || '');

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updateUserSettings({ 
      availability_status: status,
      availability_note: note 
    }, '/');
    setIsSaving(false);

    if (error) {
      toast.error('Failed to update availability.');
    } else {
      toast.success('Availability status updated.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Availability & Work Status</CardTitle>
        <CardDescription>Let your team know your current workload capacity.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Current Status</Label>
          <Select value={status} onValueChange={(val) => setStatus(val || 'available')}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="available">🟢 Available for new assignments</SelectItem>
              <SelectItem value="busy">🟡 Busy (At capacity)</SelectItem>
              <SelectItem value="on_leave">🔴 On Leave / Offline</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Availability Note (Optional)</Label>
          <Textarea 
            placeholder="e.g., 'Out of office until Friday' or 'Only taking quick bug fixes'"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Availability
        </Button>
      </CardFooter>
    </Card>
  );
}

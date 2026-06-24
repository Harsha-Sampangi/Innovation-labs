'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { updateProfile } from '@/lib/actions/settings';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function ProfileSection({ 
  profile, 
  role,
  onUpdate 
}: { 
  profile: any, 
  role: string,
  onUpdate?: () => void 
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    phone: profile?.phone || '',
    bio: profile?.bio || '',
    college: profile?.college || '',
    expertise: profile?.expertise?.join(', ') || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const updates = {
      name: formData.name,
      phone: formData.phone,
      bio: formData.bio,
      college: role === 'student' ? formData.college : undefined,
      expertise: (role === 'admin' || role === 'freelancer') && formData.expertise 
        ? formData.expertise.split(',').map((s: string) => s.trim()).filter(Boolean)
        : undefined,
    };

    // Clean up undefined fields
    Object.keys(updates).forEach(key => updates[key as keyof typeof updates] === undefined && delete updates[key as keyof typeof updates]);

    const { error } = await updateProfile(updates, '/');
    setIsSaving(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success('Profile updated successfully.');
      if (onUpdate) onUpdate();
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Manage your personal information and public profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Email (Read-only)</Label>
              <Input value={profile?.email || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input 
                value={formData.phone} 
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
              />
            </div>
            
            {role === 'student' && (
              <div className="space-y-2">
                <Label>College / Institution</Label>
                <Input 
                  value={formData.college} 
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })} 
                />
              </div>
            )}
            
            {(role === 'admin' || role === 'freelancer') && (
              <div className="space-y-2">
                <Label>Skills / Expertise (Comma separated)</Label>
                <Input 
                  value={formData.expertise} 
                  onChange={(e) => setFormData({ ...formData, expertise: e.target.value })} 
                  placeholder="React, Node.js, Design"
                />
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>Short Bio / Note</Label>
            <Textarea 
              value={formData.bio} 
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })} 
              placeholder="Tell us a little about yourself"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

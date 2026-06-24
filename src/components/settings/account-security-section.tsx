'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Mail, Shield, AlertTriangle } from 'lucide-react';

export function AccountSecuritySection({ email }: { email: string }) {
  const [isSending, setIsSending] = useState(false);

  const handlePasswordReset = async () => {
    setIsSending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });
    
    setIsSending(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Check your inbox for a password reset link.');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" /> Account & Security
          </CardTitle>
          <CardDescription>Manage your account security and authentication methods.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Password</h4>
              <p className="text-sm text-muted-foreground mt-1">Change your current password by receiving a secure reset link.</p>
            </div>
            <Button variant="outline" className="mt-4 sm:mt-0" onClick={handlePasswordReset} disabled={isSending}>
              <Mail className="mr-2 h-4 w-4" />
              {isSending ? 'Sending Link...' : 'Send Reset Link'}
            </Button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-muted/20">
            <div>
              <h4 className="font-medium">Authentication Method</h4>
              <p className="text-sm text-muted-foreground mt-1">You are currently logging in via Email & Password.</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Account deletion requests must be handled through platform support to ensure all ongoing projects and deliverables are properly archived.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

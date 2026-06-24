'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { convertLeadToProject } from '@/lib/actions/admin-lead-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function LeadConversionClient({ leadId, defaultProjectName }: { leadId: string, defaultProjectName: string }) {
  const [projectName, setProjectName] = useState(defaultProjectName);
  const [isConverting, setIsConverting] = useState(false);
  const router = useRouter();

  const handleConvert = async () => {
    if (!projectName.trim()) {
      toast.error('Project name is required');
      return;
    }

    setIsConverting(true);
    try {
      const result = await convertLeadToProject(leadId, projectName);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Lead successfully converted to project!');
        router.refresh(); // Refresh to update the server component state
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="projectName">Project Name</Label>
        <Input 
          id="projectName" 
          value={projectName} 
          onChange={(e) => setProjectName(e.target.value)} 
          placeholder="Enter project name..."
        />
      </div>
      <Button 
        className="w-full" 
        onClick={handleConvert} 
        disabled={isConverting || !projectName.trim()}
      >
        {isConverting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Converting...
          </>
        ) : (
          'Convert to Project'
        )}
      </Button>
    </div>
  );
}

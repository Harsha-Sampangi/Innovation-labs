'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { updateLeadStatus, convertLeadToProject } from '@/lib/actions/admin-lead-actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/status-badge';
import { LEAD_STATUS_CONFIG } from '@/lib/constants';
import { ArrowLeft, Loader2, CheckCircle, Mail, Phone, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function AdminLeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.id as string;

  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [status, setStatus] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [projectName, setProjectName] = useState('');
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    async function fetchLead() {
      try {
        const snap = await getDoc(doc(db, 'leads', leadId));
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() } as any;
          setLead(data);
          setStatus(data.status);
          setNotes(data.notes || '');
          setProjectName(`${data.project_type?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Project'} for ${data.full_name}`);
        }
      } catch (e) {
        console.error('Error fetching lead:', e);
      }
      setLoading(false);
    }
    fetchLead();
  }, [leadId]);

  const handleUpdateLead = async () => {
    setIsUpdating(true);
    const { error } = await updateLeadStatus(leadId, status, notes);
    if (error) {
      toast.error('Failed to update lead: ' + error);
    } else {
      toast.success('Lead updated successfully');
      setLead({ ...lead, status, notes });
    }
    setIsUpdating(false);
  };

  const handleConvert = async () => {
    if (!projectName.trim()) {
      toast.error('Project name is required');
      return;
    }
    
    setIsConverting(true);
    const result = await convertLeadToProject(leadId, projectName);
    
    if (result.error) {
      toast.error('Failed to convert: ' + result.error);
    } else if (result.success) {
      toast.success('Lead successfully converted to Project!');
      router.push(`/admin/projects/${result.projectId}`);
    }
    setIsConverting(false);
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!lead) {
    return <div className="p-8 text-center text-destructive">Lead not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/leads" className="p-2 hover:bg-muted rounded-full transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Lead Details</h1>
          <p className="text-muted-foreground text-sm">Review request and manage pipeline</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-4 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl mb-1">{lead.full_name}</CardTitle>
                  <CardDescription className="flex flex-col gap-1 mt-2">
                    <span className="flex items-center gap-2"><Mail className="h-4 w-4" /> {lead.email}</span>
                    {lead.phone && <span className="flex items-center gap-2"><Phone className="h-4 w-4" /> {lead.phone}</span>}
                    {lead.college_name && <span className="flex items-center gap-2"><Building2 className="h-4 w-4" /> {lead.college_name}</span>}
                  </CardDescription>
                </div>
                <StatusBadge status={lead.status} />
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Project Category</h4>
                  <p className="capitalize font-medium">
                    {lead.category?.replace('_', ' ')}
                    {lead.custom_category && ` (${lead.custom_category})`}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Project Type</h4>
                  <p className="capitalize font-medium">{lead.project_type?.replace('_', ' ')}</p>
                </div>
              </div>
              
              {lead.description && (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Project Description</h4>
                  <div className="bg-muted p-4 rounded-md">
                    <p className="text-sm whitespace-pre-wrap">{lead.description}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {lead.converted_to_project_id ? (
            <Card className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900">
              <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center dark:bg-emerald-900 dark:text-emerald-400">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-emerald-800 dark:text-emerald-300">Successfully Converted</h3>
                  <p className="text-emerald-600/80 dark:text-emerald-400/80 text-sm mt-1">This lead has been converted into an active project.</p>
                </div>
                <Button render={<Link href={`/admin/projects/${lead.converted_to_project_id}`} />} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  View Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle>Convert to Project</CardTitle>
                <CardDescription>Once approved, convert this lead into an active project workspace.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Final Project Name</Label>
                  <Input 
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
                  {isConverting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Convert to Project Workspace
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Management */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Pipeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Lead Status</Label>
                <Select value={status} onValueChange={(val) => setStatus(val || '')} disabled={!!lead.converted_to_project_id}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(LEAD_STATUS_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Internal Notes</Label>
                <Textarea 
                  placeholder="Add notes about budget, timeline, requirements..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[150px]"
                  disabled={!!lead.converted_to_project_id}
                />
              </div>

              {!lead.converted_to_project_id && (
                <Button 
                  variant="secondary" 
                  className="w-full" 
                  onClick={handleUpdateLead}
                  disabled={isUpdating}
                >
                  {isUpdating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save Updates
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

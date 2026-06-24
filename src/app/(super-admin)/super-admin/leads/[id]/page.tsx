import { createClient } from '@/lib/supabase/server';
import { requireAdminRole } from '@/lib/auth/helpers';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Briefcase, Mail, Phone, School, User, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { LeadConversionClient } from './conversion-client';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminRole();
  const resolvedParams = await params;
  const leadId = resolvedParams.id;
  const supabase = await createClient();

  const { data: lead, error } = await supabase
    .from('leads')
    .select('*')
    .eq('id', leadId)
    .single();

  if (error || !lead) {
    notFound();
  }

  const isConverted = !!lead.converted_to_project_id;

  const getStatusBadge = (status: string) => {
    if (lead.converted_to_project_id) {
       return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-sm flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Converted</Badge>;
    }
    switch (status) {
      case 'requirement_received':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-sm">New Request</Badge>;
      case 'consultation_scheduled':
      case 'quotation_sent':
      case 'negotiation':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-sm">In Discussion</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 text-sm">Rejected</Badge>;
      default:
        return <Badge variant="outline" className="text-sm">{status.replace('_', ' ')}</Badge>;
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4 mb-6">
        <Link href="/super-admin/leads">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lead Details</h2>
          <p className="text-muted-foreground">Review inquiry and convert to project</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{lead.full_name}</CardTitle>
                  <CardDescription className="text-base mt-1">Project Inquiry</CardDescription>
                </div>
                {getStatusBadge(lead.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                    <Mail className="h-4 w-4 mr-2" /> Email
                  </div>
                  <p>{lead.email}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                    <Phone className="h-4 w-4 mr-2" /> Phone
                  </div>
                  <p>{lead.phone || 'Not provided'}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                    <School className="h-4 w-4 mr-2" /> College
                  </div>
                  <p>{lead.college_name || 'Not provided'}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground mb-1">
                    <Briefcase className="h-4 w-4 mr-2" /> Project Type
                  </div>
                  <p>{lead.project_type || lead.category || 'General'}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-2 text-lg">Requirements & Description</h4>
                <div className="bg-muted/30 p-4 rounded-md whitespace-pre-wrap text-sm leading-relaxed">
                  {lead.description || 'No description provided.'}
                </div>
              </div>

              {lead.notes && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-2 text-lg">Internal Notes</h4>
                  <div className="bg-amber-500/10 text-amber-900 dark:text-amber-200 p-4 rounded-md whitespace-pre-wrap text-sm leading-relaxed">
                    {lead.notes}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Conversion</CardTitle>
              <CardDescription>Convert this lead into a project</CardDescription>
            </CardHeader>
            <CardContent>
              {isConverted ? (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-md text-emerald-800 dark:text-emerald-300">
                    <p className="text-sm font-medium flex items-center mb-2">
                      <CheckCircle className="h-4 w-4 mr-2" /> Successfully Converted
                    </p>
                    <p className="text-xs opacity-90">This lead was successfully converted to a student and project.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Link href={`/super-admin/projects/${lead.converted_to_project_id}`}>
                      <Button className="w-full">
                        Go to Project Workspace
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Converting will create a student account (if needed) and initialize a new project workspace.
                  </p>
                  <LeadConversionClient leadId={lead.id} defaultProjectName={`${lead.full_name}'s Project`} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

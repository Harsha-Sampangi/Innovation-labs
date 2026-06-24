import { getAdminLeads } from '@/lib/actions/admin';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Clock, CheckCircle, XCircle } from 'lucide-react';

export default async function SuperAdminLeadsPage() {
  const { data: leads, error } = await getAdminLeads();

  if (error || !leads) {
    return <div className="p-8 text-destructive">Failed to load leads: {error}</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
      case 'requirement_received':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">New</Badge>;
      case 'in_discussion':
      case 'consultation_scheduled':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">In Discussion</Badge>;
      case 'approved':
      case 'converted':
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">Converted</Badge>;
      case 'rejected':
        return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status.replace('_', ' ')}</Badge>;
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lead CRM</h2>
          <p className="text-muted-foreground">Manage incoming project inquiries and convert them to projects.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Conversion</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leads.filter((l: any) => l.status !== 'approved' && l.status !== 'converted' && l.status !== 'rejected').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Converted</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leads.filter((l: any) => l.status === 'approved' || l.status === 'converted').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lead Pipeline</CardTitle>
          <CardDescription>Recent inquiries sorted by date</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {leads.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No leads found in the CRM.</div>
            ) : (
              leads.map((lead: any) => (
                <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col space-y-1">
                    <span className="font-semibold text-lg">{lead.full_name || 'Anonymous'}</span>
                    <span className="text-sm text-muted-foreground">{lead.email}</span>
                    <span className="text-sm text-muted-foreground truncate max-w-md">
                      {lead.project_type || 'General Project'} - {lead.college_name || 'No college specified'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-6">
                    {getStatusBadge(lead.status)}
                    <span className="text-sm text-muted-foreground hidden md:inline-block">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </span>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/super-admin/leads/${lead.id}`}>
                        View Details <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { getAdminLeads } from '@/lib/actions/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Manage Leads | Innovation Labs',
};

export default async function AdminLeadsPage() {
  const { data: leads, error } = await getAdminLeads();

  if (error === 'Freelancers cannot view leads') {
    redirect('/admin/projects');
  }

  if (error || !leads) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load leads: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Lead Management</h1>
        <p className="text-muted-foreground mt-2">Process new student inquiries and send quotations.</p>
      </div>

      <div className="grid gap-6">
        {leads.length === 0 ? (
          <Card className="border-dashed bg-muted/50">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">No leads available.</p>
            </CardContent>
          </Card>
        ) : (
          leads.map((lead: import('@/types/database').Lead) => (
            <Card key={lead.id} className="relative overflow-hidden group">
              {lead.converted_to_project_id && (
                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
              )}
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl mb-1 flex items-center gap-2">
                      {lead.full_name || 'Unknown Student'}
                      {lead.converted_to_project_id && (
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Converted</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      {lead.email} {lead.phone && `• ${lead.phone}`}
                    </CardDescription>
                  </div>
                  <StatusBadge status={lead.status} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-muted-foreground">Category:</span>
                    <Badge variant="outline" className="ml-2 capitalize">
                      {lead.category?.replace('_', ' ')}
                      {lead.custom_category && ` (${lead.custom_category})`}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Type:</span>
                    <Badge variant="outline" className="ml-2 capitalize">
                      {lead.project_type?.replace('_', ' ')}
                    </Badge>
                  </div>
                  {lead.college_name && (
                    <div className="md:col-span-2">
                      <span className="text-sm text-muted-foreground">College:</span>
                      <span className="ml-2 text-sm font-medium">{lead.college_name}</span>
                    </div>
                  )}
                </div>
                {lead.description && (
                  <div className="bg-muted p-4 rounded-md mb-4">
                    <p className="text-sm line-clamp-2">{lead.description}</p>
                  </div>
                )}
                <div className="flex justify-end border-t pt-4">
                  <a href={`/admin/leads/${lead.id}`} className="text-sm font-medium text-primary hover:underline">
                    View Details & Manage &rarr;
                  </a>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

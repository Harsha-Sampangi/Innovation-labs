import { getWorkspaceProjectById } from '@/lib/actions/workspace-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';
import { User as UserIcon, Plus, Settings, CreditCard } from 'lucide-react';
import { ChatInterface } from '@/components/shared/chat-interface';
import { TasksList } from '@/components/workspace/tasks-list';
import { DeliverablesManager } from '@/components/workspace/deliverables-manager';
import Link from 'next/link';

export const metadata = {
  title: 'Project Control Center | Innovation Labs',
};

export default async function AdminProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error, role } = await getWorkspaceProjectById(id);

  if (error || !data || !role) {
    if (error === 'Unauthorized' || error?.includes('JSON object requested')) {
      notFound();
    }
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load project: {error}</p>
      </div>
    );
  }

  const { project, milestones, deliverables, quotations, team_assignments, tasks } = data;

  const totalQuotationAmount = quotations.reduce((sum, q) => sum + (q.amount || 0), 0);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-4">
          <Link href={`/admin/projects`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Projects
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight">{project.project_name}</h1>
            <StatusBadge status={project.status} />
          </div>
          <Button variant="outline" size="sm">
            <Settings className="mr-2 h-4 w-4" />
            Project Settings
          </Button>
        </div>
        <div className="flex gap-2 mb-4">
          <Badge variant="outline" className="capitalize">
            {project.project_type.replace('_', ' ')}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {project.category.replace('_', ' ')}
          </Badge>
        </div>
        
        <p className="text-muted-foreground">Client: {project.profiles?.name} ({project.profiles?.email})</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {project.description || 'No description provided.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Milestones & Progress</CardTitle>
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Milestone
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Overall Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-3" />
              </div>
              
              <div className="space-y-4">
                {milestones.length === 0 ? (
                  <p className="text-muted-foreground text-sm italic">No milestones defined yet.</p>
                ) : (
                  milestones.map((milestone) => (
                    <div key={milestone.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-muted/50">
                      <div>
                        <p className="font-medium">{milestone.title}</p>
                        <p className="text-xs text-muted-foreground">{milestone.description}</p>
                      </div>
                      <Badge variant={milestone.status === 'completed' ? 'default' : 'secondary'} className="capitalize">
                        {milestone.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <TasksList tasks={tasks} projectId={project.id} role={role} />

          <DeliverablesManager deliverables={deliverables} projectId={project.id} role={role} />

          <ChatInterface projectId={project.id} />
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Team Assignments</CardTitle>
              <CardDescription>Members working on this project</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {team_assignments.length === 0 ? (
                  <p className="text-muted-foreground text-sm italic">No team assigned yet.</p>
                ) : (
                  team_assignments.map((assignment) => (
                    <div key={assignment.id} className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <UserIcon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{assignment.profiles?.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {assignment.role.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <Button variant="outline" className="w-full mt-4" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Assign Member
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Summary (Read-Only)</CardTitle>
              <CardDescription>Financial overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">Total Quotation</span>
                  <span className="font-medium">₹{totalQuotationAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">Quotations</span>
                  <Badge variant="secondary">{quotations.length}</Badge>
                </div>
                {quotations.length > 0 && (
                  <div className="mt-4 border-t pt-4 space-y-2">
                    {quotations.map(q => (
                      <div key={q.id} className="flex items-center justify-between text-sm">
                        <span>{new Date(q.created_at).toLocaleDateString()}</span>
                        <div className="flex items-center gap-2">
                          <span>₹{q.amount.toLocaleString()}</span>
                          <Badge variant="outline" className="text-[10px] capitalize">{q.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <Button variant="outline" className="w-full mt-2" disabled>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Full Billing Options (Coming Later)
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}

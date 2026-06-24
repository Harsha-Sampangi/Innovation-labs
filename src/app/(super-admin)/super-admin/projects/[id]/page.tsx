import { getWorkspaceProjectById } from '@/lib/actions/workspace-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';
import { Plus, ShieldAlert } from 'lucide-react';
import { ChatInterface } from '@/components/shared/chat-interface';
import { TasksList } from '@/components/workspace/tasks-list';
import { DeliverablesManager } from '@/components/workspace/deliverables-manager';
import { AssignmentManager } from '@/components/super-admin/assignment-manager';
import { BillingManager } from '@/components/super-admin/billing-manager';
import { getInternalTeam } from '@/lib/actions/team';
import Link from 'next/link';

export const metadata = {
  title: 'Global Project Control | Innovation Labs',
};

export default async function SuperAdminProjectDetailsPage({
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

  const { project, milestones, deliverables, quotations, payments, team_assignments, tasks } = data;

  const { data: availableTeam } = await getInternalTeam();

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-4">
          <Link href={`/super-admin/projects`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Global Projects
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight">{project.project_name}</h1>
            <StatusBadge status={project.status} />
          </div>
          <Button variant="outline" size="sm" className="border-indigo-500 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950">
            <ShieldAlert className="mr-2 h-4 w-4" />
            Global Override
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
              <CardTitle>Global Project Scope</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {project.description || 'No description provided.'}
              </p>
              
              {project.tech_stack && project.tech_stack.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold mb-2">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((tech: string) => (
                      <Badge key={tech} variant="secondary">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Milestones & Progress</CardTitle>
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Edit Milestones
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Overall Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-3 bg-muted" />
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
          <AssignmentManager 
            projectId={project.id} 
            assignments={team_assignments} 
            availableTeam={availableTeam || []} 
          />

          <BillingManager 
            projectId={project.id} 
            quotations={quotations} 
            payments={payments} 
          />
        </div>
      </div>
    </div>
  );
}

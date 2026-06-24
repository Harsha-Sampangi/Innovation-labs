import { getWorkspaceProjectById } from '@/lib/actions/workspace-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { notFound } from 'next/navigation';
import { CheckCircle2, Circle } from 'lucide-react';
import { ChatInterface } from '@/components/shared/chat-interface';
import { TasksList } from '@/components/workspace/tasks-list';
import { DeliverablesManager } from '@/components/workspace/deliverables-manager';
import Link from 'next/link';

export const metadata = {
  title: 'Contributor Workspace | Innovation Labs',
};

export default async function FreelancerProjectDetailsPage({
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

  const { project, milestones, deliverables, tasks } = data;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-4">
          <Link href={`/freelancer/projects`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Projects
          </Link>
        </div>
        <div className="flex items-center gap-4 mb-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">{project.project_name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <div className="flex gap-2 mb-4">
          <Badge variant="outline" className="capitalize">
            {project.project_type.replace('_', ' ')}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {project.category.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Scope & Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {project.description || 'No description provided.'}
              </p>
              
              {project.tech_stack && project.tech_stack.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-semibold mb-2">Required Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((tech: string) => (
                      <Badge key={tech} variant="secondary">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <TasksList tasks={tasks} projectId={project.id} role={role} />

          <DeliverablesManager deliverables={deliverables} projectId={project.id} role={role} />

          <ChatInterface projectId={project.id} />
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Milestones & Progress</CardTitle>
              <CardDescription>Overall execution timeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Project Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-3" />
              </div>
              
              <div className="space-y-6">
                {milestones.length === 0 ? (
                  <p className="text-muted-foreground text-sm italic">No milestones defined yet.</p>
                ) : (
                  milestones.map((milestone, index) => (
                    <div key={milestone.id} className="flex gap-4 relative">
                      {index !== milestones.length - 1 && (
                        <div className="absolute left-[11px] top-6 bottom-[-24px] w-[2px] bg-border" />
                      )}
                      <div className="mt-1 relative z-10 bg-background">
                        {milestone.status === 'completed' ? (
                          <CheckCircle2 className="h-6 w-6 text-primary" />
                        ) : milestone.status === 'in_progress' ? (
                          <Circle className="h-6 w-6 text-primary fill-primary/20" />
                        ) : (
                          <Circle className="h-6 w-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex justify-between items-start">
                          <h4 className={`font-medium ${milestone.status === 'completed' ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {milestone.title}
                          </h4>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { getProjectDetails } from '@/lib/actions/workspace';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { FileText, CheckCircle2, Circle } from 'lucide-react';
import { notFound } from 'next/navigation';

export const metadata = {
  title: 'Project Details | Innovation Labs',
};

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getProjectDetails(id);

  if (error || !data) {
    if (error === 'Unauthorized' || error?.includes('JSON object requested')) {
      notFound();
    }
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load project: {error}</p>
      </div>
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const project = data.project as any;
  const milestones = data.milestones as any[];
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight">{project.project_name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="capitalize">
            {project.project_type.replace('_', ' ')}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {project.category.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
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
              <CardTitle>Milestones & Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Overall Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-3" />
              </div>

              <div className="space-y-6">
                {milestones.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No milestones have been defined yet.</p>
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
                          <Badge variant="outline" className="text-xs">
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        {milestone.description && (
                          <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{new Date(project.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                <p className="font-medium">
                  {project.estimated_delivery 
                    ? new Date(project.estimated_delivery).toLocaleDateString() 
                    : 'To be determined'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <a href={`/workspace/projects/${project.id}/deliverables`} className="flex items-center gap-2 text-sm p-2 rounded-md hover:bg-muted transition-colors">
                <FileText className="h-4 w-4" />
                Deliverables & Files
              </a>
              <a href={`/workspace/projects/${project.id}/payments`} className="flex items-center gap-2 text-sm p-2 rounded-md hover:bg-muted transition-colors">
                <FileText className="h-4 w-4" />
                Quotations & Payments
              </a>
              <a href={`/workspace/projects/${project.id}/messages`} className="flex items-center gap-2 text-sm p-2 rounded-md hover:bg-muted transition-colors">
                <FileText className="h-4 w-4" />
                Project Messages
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

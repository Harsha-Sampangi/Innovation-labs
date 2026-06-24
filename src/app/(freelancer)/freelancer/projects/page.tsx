import { getWorkspaceProjectsForCurrentUser } from '@/lib/actions/workspace-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'My Projects | Innovation Labs',
};

export default async function FreelancerProjectsPage() {
  const { data: projects, error } = await getWorkspaceProjectsForCurrentUser();

  if (error || !projects) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load assigned projects: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Assigned Projects</h1>
        <p className="text-muted-foreground mt-2">Projects you are actively contributing to.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.length === 0 ? (
          <div className="col-span-full">
            <Card className="border-dashed bg-muted/50">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-muted-foreground">You do not have any active project assignments.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          projects.map((project: import('@/types/database').Project) => (
            <Card key={project.id} className="relative overflow-hidden group">
              <div className={`absolute top-0 left-0 w-1 h-full ${project.status === 'completed' ? 'bg-emerald-500' : 'bg-primary'}`} />
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="capitalize">
                    {project.category.replace('_', ' ')}
                  </Badge>
                  <StatusBadge status={project.status} />
                </div>
                <CardTitle className="line-clamp-1">{project.project_name}</CardTitle>
                <CardDescription className="line-clamp-1">
                  Type: {project.project_type.replace('_', ' ')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                  
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="mr-2 h-4 w-4" />
                    <span>Updated {new Date(project.updated_at).toLocaleDateString()}</span>
                  </div>

                  <Link href={`/freelancer/projects/${project.id}`} className="w-full mt-4 block">
                    <Button variant="outline" className="w-full">
                      Open Workspace
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

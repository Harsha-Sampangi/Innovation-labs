import Link from 'next/link';
import { getStudentProjects } from '@/lib/actions/workspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, ArrowRight } from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';

export const metadata = {
  title: 'My Projects | Innovation Labs',
};

export default async function ProjectsPage() {
  const { data: projects, error } = await getStudentProjects();

  if (error) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load projects: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">My Projects</h1>
        <p className="text-muted-foreground mt-2">All your projects and their current status.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {projects?.map((project: any) => (
          <Card key={project.id} className="relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${project.status === 'completed' ? 'bg-green-500' : 'bg-primary'}`} />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-2">
                <Badge variant="outline" className="capitalize">
                  {project.category.replace('_', ' ')}
                </Badge>
                <StatusBadge status={project.status} />
              </div>
              <CardTitle className="line-clamp-1">{project.project_name}</CardTitle>
              <CardDescription className="line-clamp-2">
                {project.description || 'No description provided.'}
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

                <Link href={`/workspace/projects/${project.id}`} className="w-full mt-4 block">
                  <Button variant={project.status === 'completed' ? 'secondary' : 'outline'} className="w-full group-hover:border-primary/50 transition-colors">
                    View Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

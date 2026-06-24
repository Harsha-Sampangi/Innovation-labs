import Link from 'next/link';
import { getStudentProjects } from '@/lib/actions/workspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FolderKanban, Clock, ArrowRight, PlusCircle } from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';
const MOCK_STUDENT_PROJECTS: any[] = [];

export const metadata = {
  title: 'Workspace | Innovation Labs',
};

export default async function WorkspacePage() {
  const { data: realProjects, error } = await getStudentProjects();

  if (error) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load projects: {error}</p>
      </div>
    );
  }

  // Use mock data if no real projects exist yet for demo purposes
  const projects = (realProjects && realProjects.length > 0) ? realProjects : MOCK_STUDENT_PROJECTS;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeProjects = projects?.filter((p: any) => p.status !== 'completed' && p.status !== 'cancelled') || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const completedProjects = projects?.filter((p: any) => p.status === 'completed') || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back! Here&apos;s an overview of your projects.</p>
      </div>

      {projects?.length === 0 ? (
        <Card className="border-dashed bg-muted/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-primary/10 p-4 mb-4">
              <FolderKanban className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-heading text-xl font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You haven&apos;t started any projects with us yet. Ready to build something amazing?
            </p>
            <Link href="/start-project">
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Start Your First Project
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {activeProjects.map((project: any) => (
            <Card key={project.id} className="relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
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
                    <Button variant="outline" className="w-full group-hover:border-primary/50 transition-colors">
                      View Project Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {completedProjects.length > 0 && (
        <div className="mt-12">
          <h2 className="font-heading text-xl font-bold mb-6">Completed Projects</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {completedProjects.map((project: any) => (
              <Card key={project.id} className="opacity-75 hover:opacity-100 transition-opacity">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="capitalize">
                      {project.category.replace('_', ' ')}
                    </Badge>
                    <StatusBadge status={project.status} />
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{project.project_name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Link href={`/workspace/projects/${project.id}`} className="w-full mt-4 block">
                  <Button className="w-full">
                    View Project Dashboard
                  </Button>
                </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

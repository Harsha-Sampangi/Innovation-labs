import { getGlobalTasks } from '@/lib/actions/workspace-access';
import { requireInternalRole } from '@/lib/auth/helpers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckSquare } from 'lucide-react';
import Link from 'next/link';

export default async function AdminTasksPage() {
  await requireInternalRole();
  const { data: tasks, error } = await getGlobalTasks();

  if (error) {
    return <div className="p-8 text-destructive">Failed to load tasks.</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge variant="default" className="bg-emerald-500">Completed</Badge>;
      case 'in_progress': return <Badge variant="secondary" className="bg-blue-500/10 text-blue-500">In Progress</Badge>;
      case 'in_review': return <Badge variant="secondary" className="bg-amber-500/10 text-amber-500">In Review</Badge>;
      default: return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cross-Project Tasks</h2>
          <p className="text-muted-foreground">Work queue across your assigned projects.</p>
        </div>
      </div>
      
      {tasks.length === 0 ? (
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <CheckSquare className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl">No Tasks</CardTitle>
            <CardDescription className="max-w-md text-base">
              You have no active tasks in your assigned projects.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task: any) => (
            <Link key={task.id} href={`/admin/projects/${task.project_id}`} className="block">
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Project: {task.projects?.project_name}
                    </p>
                  </div>
                  <div>
                    {getStatusBadge(task.status)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Calendar } from 'lucide-react';
const MOCK_FREELANCER_DASHBOARD = {
  stats: {
    assignedTasks: 0,
    dueThisWeek: 0,
    completedThisMonth: 0,
  },
  assignedWork: [] as any[],
  recentActivity: [] as any[]
};

export const metadata = {
  title: 'Freelancer Dashboard | Innovation Labs',
};

export default function FreelancerDashboardPage() {
  const { stats, assignedWork, recentActivity } = MOCK_FREELANCER_DASHBOARD;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Contributor Workspace</h1>
        <p className="text-muted-foreground mt-2">Manage your assigned tasks and deliverables.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Assigned Tasks</CardTitle>
            <CheckCircle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.assignedTasks}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Due This Week</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.dueThisWeek}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed This Month</CardTitle>
            <Calendar className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedThisMonth}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
            <CardDescription>Your current active assignments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {assignedWork.map((work) => (
              <div key={work.id} className="flex flex-col space-y-2 border-b pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold">{work.task}</h4>
                    <p className="text-sm text-muted-foreground">{work.project_name}</p>
                  </div>
                  <Badge variant={work.status === 'in_progress' ? 'default' : 'secondary'} className="capitalize">
                    {work.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center text-xs text-muted-foreground justify-between mt-2">
                  <span>Due: {new Date(work.due_date).toLocaleDateString()}</span>
                  <Button variant="outline" size="sm" className="h-8">Open Task</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex flex-col space-y-1">
                <h4 className="text-sm">{activity.action}</h4>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

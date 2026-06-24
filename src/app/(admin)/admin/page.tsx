import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, FolderKanban, Clock, FileText, MessageSquare, ArrowRight } from 'lucide-react';
const MOCK_ADMIN_DASHBOARD = {
  stats: {
    assignedProjects: 0,
    activeAssignedProjects: 0,
    pendingDeliverables: 0,
    unreadConversations: 0,
    milestonesDueThisWeek: 0,
  },
  recentAssignedProjects: [] as any[],
  upcomingDeadlines: [] as any[]
};

export const metadata = {
  title: 'Admin Dashboard | Innovation Labs',
};

export default function AdminDashboardPage() {
  const { stats, recentAssignedProjects, upcomingDeadlines } = MOCK_ADMIN_DASHBOARD;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Team Operations</h1>
        <p className="text-muted-foreground mt-2">Manage your assigned projects and workflow.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Assigned Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.assignedProjects}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.activeAssignedProjects} active currently</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Deliverables</CardTitle>
            <FileText className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingDeliverables}</div>
            <p className="text-xs text-muted-foreground mt-1">Files needing review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unread Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unreadConversations}</div>
            <p className="text-xs text-muted-foreground mt-1">Pending replies</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Milestones Due</CardTitle>
            <Clock className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.milestonesDueThisWeek}</div>
            <p className="text-xs text-muted-foreground mt-1">Due this week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active Assigned Projects</CardTitle>
            <CardDescription>Recent projects you are working on</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentAssignedProjects.map((project) => (
              <div key={project.id} className="flex flex-col space-y-2 border-b pb-4 last:border-0 last:pb-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold">{project.project_name}</h4>
                    <p className="text-sm text-muted-foreground">Student: {project.student_name}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">{project.status.replace('_', ' ')}</Badge>
                </div>
                <div className="flex items-center text-sm text-muted-foreground justify-between mt-2">
                  <span>Next: {project.next_milestone}</span>
                  <Button variant="ghost" size="sm" className="h-auto p-0 text-primary">
                    View <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Deadlines</CardTitle>
            <CardDescription>Tasks and milestones due soon</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingDeadlines.map((task) => (
              <div key={task.id} className="flex flex-col space-y-1 border-l-2 border-primary pl-4 pb-4 last:pb-0">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-sm">{task.task}</h4>
                  <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-0">{task.due}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{task.project}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, LineChart, DollarSign } from 'lucide-react';
const MOCK_SUPER_ADMIN_DASHBOARD = {
  stats: {
    totalLeads: 0,
    newLeadsThisWeek: 0,
    activeProjects: 0,
    pendingConversions: 0,
    totalRevenue: '$0',
    pendingPayments: 0,
  },
  recentActivity: [] as any[],
  teamWorkload: [] as any[],
};

export const metadata = {
  title: 'Business Overview | Innovation Labs',
};

export default function SuperAdminDashboardPage() {
  const { stats, recentActivity, teamWorkload } = MOCK_SUPER_ADMIN_DASHBOARD;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-100">Business Control Center</h1>
        <p className="text-zinc-400 mt-2">Founder-level view of platform performance and team capacity.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-indigo-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{stats.totalLeads}</div>
            <p className="text-xs text-emerald-400 mt-1">+{stats.newLeadsThisWeek} this week</p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Active Projects</CardTitle>
            <Building2 className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{stats.activeProjects}</div>
            <p className="text-xs text-zinc-500 mt-1">{stats.pendingConversions} pending conversions</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{stats.totalRevenue}</div>
            <p className="text-xs text-amber-400 mt-1">{stats.pendingPayments} pending</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">Platform Health</CardTitle>
            <LineChart className="h-4 w-4 text-sky-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">98%</div>
            <p className="text-xs text-zinc-500 mt-1">All systems operational</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-100">Team Capacity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {teamWorkload.map((member) => (
              <div key={member.id} className="flex flex-col space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-zinc-200">{member.name}</h4>
                    <p className="text-xs text-zinc-500">{member.role} • {member.active_projects} active projects</p>
                  </div>
                  <span className="text-sm font-medium text-zinc-300">{member.capacity}</span>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      parseInt(member.capacity) > 80 ? 'bg-red-500' : 'bg-indigo-500'
                    }`} 
                    style={{ width: member.capacity }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-100">Recent Platform Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-4 border-b border-zinc-800 pb-4 last:border-0 last:pb-0">
                <div className={`mt-1 h-2 w-2 rounded-full ${
                  activity.type === 'payment' ? 'bg-amber-400' :
                  activity.type === 'lead_conversion' ? 'bg-indigo-400' : 'bg-emerald-400'
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-zinc-300">{activity.message}</p>
                  <p className="text-xs text-zinc-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

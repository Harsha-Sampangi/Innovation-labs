import { getInternalTeam } from '@/lib/actions/team';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Mail, Phone, Users } from 'lucide-react';

export default async function SuperAdminTeamPage() {
  const { data: team, error } = await getInternalTeam();

  if (error || !team) {
    return <div className="p-8 text-destructive">Failed to load team data: {error}</div>;
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">Super Admin</Badge>;
      case 'admin':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Admin</Badge>;
      case 'freelancer':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Freelancer</Badge>;
      default:
        return <Badge variant="outline">{role.replace('_', ' ')}</Badge>;
    }
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Internal Team</h2>
          <p className="text-muted-foreground">Manage your internal agency staff and freelancers.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{team.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {team.filter((t: any) => t.role === 'admin' || t.role === 'super_admin').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Freelancers</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {team.filter((t: any) => t.role === 'freelancer').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {team.map((member: any) => (
          <Card key={member.id} className="overflow-hidden">
            <CardHeader className="pb-3 bg-muted/30">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    {getRoleBadge(member.role)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-muted-foreground">
                  <Mail className="h-4 w-4 mr-2" />
                  {member.email}
                </div>
                {member.phone && (
                  <div className="flex items-center text-muted-foreground">
                    <Phone className="h-4 w-4 mr-2" />
                    {member.phone}
                  </div>
                )}
              </div>
              
              <div className="pt-4 border-t">
                <div className="text-sm font-medium mb-1">Workload</div>
                <div className="text-2xl font-bold flex items-end gap-2">
                  {member.assigned_projects_count} <span className="text-sm font-normal text-muted-foreground mb-1">active projects</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

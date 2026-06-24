import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/shared/logo';
import { GraduationCap, Briefcase, UserCog, Building2 } from 'lucide-react';

export const metadata = {
  title: 'Log In | Innovation Labs',
  description: 'Choose your portal to sign in to your Innovation Labs workspace.',
};

const portals = [
  {
    title: 'Student Portal',
    description: 'Start or manage your student projects.',
    href: '/auth/student-login',
    icon: GraduationCap,
    color: 'bg-primary/10 text-primary',
  },
  {
    title: 'Contributor Workspace',
    description: 'Access your assigned tasks and timesheets.',
    href: '/auth/freelancer-login',
    icon: Briefcase,
    color: 'bg-emerald-500/10 text-emerald-500',
  },
  {
    title: 'Team Operations',
    description: 'Admin portal for managing projects and leads.',
    href: '/auth/admin-login',
    icon: UserCog,
    color: 'bg-slate-800 text-slate-100',
  },
  {
    title: 'Business Control Center',
    description: 'Founder-level view and platform metrics.',
    href: '/auth/super-admin-login',
    icon: Building2,
    color: 'bg-indigo-600/10 text-indigo-600',
  },
];

export default function PortalSelectionPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4 bg-slate-50/50 dark:bg-slate-950/50">
      <div className="absolute inset-0 grid-pattern opacity-50" />

      <div className="relative w-full max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <Link href="/">
            <Logo variant="full" className="h-10 w-auto mx-auto" />
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Select your portal</h1>
            <p className="text-muted-foreground text-sm">
              Please choose the workspace you want to sign in to.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link key={portal.title} href={portal.href} className="group">
                <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md cursor-pointer bg-white/80 dark:bg-slate-900/80 backdrop-blur">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <div className={`p-3 rounded-lg ${portal.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {portal.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm">
                      {portal.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

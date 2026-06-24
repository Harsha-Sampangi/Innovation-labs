import { FreelancerSidebar } from '@/components/layout/freelancer-sidebar';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { NotificationProvider } from '@/components/shared/notification-provider';

export default function FreelancerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
        <FreelancerSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50 p-4 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
}

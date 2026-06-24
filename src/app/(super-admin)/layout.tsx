import { SuperAdminSidebar } from '@/components/layout/super-admin-sidebar';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { NotificationProvider } from '@/components/shared/notification-provider';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-zinc-950 text-zinc-50">
        <SuperAdminSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
}

import { WorkspaceSidebar } from '@/components/layout/workspace-sidebar';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { NotificationProvider } from '@/components/shared/notification-provider';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-muted/30">
        <WorkspaceSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto bg-muted/10 p-6 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
}

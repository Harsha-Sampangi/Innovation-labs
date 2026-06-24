'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Users, 
  Inbox,
  Settings,
  PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/logo';
import { useAuth } from '@/hooks/use-auth';

const getNavItems = (role: string | null) => {
  const items = [];

  items.push({ name: 'Overview', href: '/admin', icon: LayoutDashboard });
  items.push({ name: 'Leads', href: '/admin/leads', icon: Inbox });
  items.push({ name: 'Projects', href: '/admin/projects', icon: FolderKanban });

  if (role === 'admin') {
    items.push({ name: 'Analytics', href: '/admin/analytics', icon: PieChart });
    items.push({ name: 'Users', href: '/admin/users', icon: Users });
    items.push({ name: 'Settings', href: '/admin/settings', icon: Settings });
  }

  return items;
};

export function AdminSidebar() {
  const pathname = usePathname();
  const { role } = useAuth();

  const navItems = getNavItems(role);

  return (
    <aside className="hidden w-64 flex-col border-r bg-slate-950 text-slate-300 md:flex">
      <div className="flex h-16 items-center border-b border-slate-800 px-6">
        <Link href="/admin">
          {/* Logo variant depends on dark mode, but admin sidebar is always dark */}
          <Logo variant="full" className="h-8 w-auto brightness-0 invert" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/20 text-primary-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-primary-400' : 'text-slate-400')} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

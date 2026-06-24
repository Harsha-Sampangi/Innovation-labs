'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  CheckCircle,
  Clock,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/logo';

const navItems = [
  { name: 'Dashboard', href: '/freelancer', icon: LayoutDashboard },
  { name: 'My Tasks', href: '/freelancer/tasks', icon: CheckCircle },
  { name: 'Timesheets', href: '/freelancer/timesheets', icon: Clock },
];

export function FreelancerSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 md:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/freelancer">
          <Logo variant="full" className="h-8 w-auto" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/freelancer' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-slate-400')} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

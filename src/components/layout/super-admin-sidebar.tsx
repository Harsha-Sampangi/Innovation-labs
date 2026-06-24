'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Building2,
  Users,
  LineChart,
  Settings,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/shared/logo';

const navItems = [
  { name: 'Business Overview', href: '/super-admin', icon: Building2 },
  { name: 'Financials', href: '/super-admin/financials', icon: DollarSign },
  { name: 'Team Capacity', href: '/super-admin/team', icon: Users },
  { name: 'Growth Metrics', href: '/super-admin/metrics', icon: LineChart },
  { name: 'Platform Settings', href: '/super-admin/settings', icon: Settings },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-300 md:flex">
      <div className="flex h-16 items-center border-b border-zinc-800 px-6">
        <Link href="/super-admin">
          <Logo variant="full" className="h-8 w-auto brightness-0 invert" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/super-admin' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-indigo-400' : 'text-zinc-400')} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface SettingsNavItem {
  id: string;
  title: string;
  icon?: React.ReactNode;
}

interface SettingsLayoutProps {
  title: string;
  description: string;
  navItems: SettingsNavItem[];
  activeSection: string;
  onSectionChange: (id: string) => void;
  children: React.ReactNode;
}

export function SettingsLayout({
  title,
  description,
  navItems,
  activeSection,
  onSectionChange,
  children
}: SettingsLayoutProps) {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "secondary" : "ghost"}
                className={cn(
                  "justify-start whitespace-nowrap",
                  activeSection === item.id && "bg-muted font-medium"
                )}
                onClick={() => onSectionChange(item.id)}
              >
                {item.icon && <span className="mr-2">{item.icon}</span>}
                {item.title}
              </Button>
            ))}
          </nav>
        </aside>
        
        <main className="flex-1 max-w-4xl space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}

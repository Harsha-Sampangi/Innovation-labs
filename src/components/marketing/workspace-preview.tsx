'use client';

import { motion } from 'motion/react';
import { BarChart3, MessageCircle, FileDown, Shield } from 'lucide-react';
import { SectionHeading } from '@/components/shared/section-heading';

const features = [
  { icon: BarChart3, label: 'Real-time Progress Tracking', position: 'top-left' },
  { icon: MessageCircle, label: 'Direct Team Communication', position: 'top-right' },
  { icon: FileDown, label: 'Secure File Deliverables', position: 'bottom-left' },
  { icon: Shield, label: 'Milestone Visualization', position: 'bottom-right' },
];

export function WorkspacePreview() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Workspace"
          title="Your Project Workspace"
          subtitle="Track every milestone, communicate with the team, and download deliverables — all in one place"
          centered
        />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="mt-12 relative"
        >
          {/* Browser mockup */}
          <div className="relative mx-auto max-w-4xl rounded-2xl border border-border/50 bg-card shadow-2xl shadow-primary/5 overflow-hidden">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/30">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400/60" />
                <div className="h-3 w-3 rounded-full bg-yellow-400/60" />
                <div className="h-3 w-3 rounded-full bg-green-400/60" />
              </div>
              <div className="flex-1 mx-8">
                <div className="h-7 rounded-full bg-muted/50 flex items-center px-3 max-w-md mx-auto">
                  <span className="text-xs text-muted-foreground">app.innovationlabs.in/workspace</span>
                </div>
              </div>
            </div>

            {/* Dashboard content mock */}
            <div className="p-6 sm:p-8 bg-gradient-to-br from-background to-muted/20">
              <div className="grid grid-cols-12 gap-4">
                {/* Sidebar mock */}
                <div className="col-span-3 hidden sm:block space-y-3">
                  <div className="h-8 rounded-lg bg-primary/10 w-full" />
                  <div className="h-6 rounded-md bg-muted w-3/4" />
                  <div className="h-6 rounded-md bg-muted w-full" />
                  <div className="h-6 rounded-md bg-muted w-5/6" />
                  <div className="h-6 rounded-md bg-muted w-2/3" />
                  <div className="h-6 rounded-md bg-muted w-3/4" />
                </div>

                {/* Main area */}
                <div className="col-span-12 sm:col-span-9 space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="h-6 w-40 rounded bg-foreground/10 mb-1" />
                      <div className="h-4 w-24 rounded bg-muted" />
                    </div>
                    <div className="h-8 w-8 rounded-full bg-primary/20" />
                  </div>

                  {/* Metric cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {['65%', 'Phase 5', 'Team: 3', 'Dec 15'].map((v) => (
                      <div key={v} className="rounded-xl bg-card border border-border/30 p-3 text-center">
                        <div className="text-sm font-bold text-primary">{v}</div>
                        <div className="h-2 w-16 rounded bg-muted mx-auto mt-1" />
                      </div>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div className="rounded-xl bg-card border border-border/30 p-4">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium text-primary">65%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: '65%' }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-[#06b6d4]"
                      />
                    </div>
                  </div>

                  {/* Milestones */}
                  <div className="rounded-xl bg-card border border-border/30 p-4">
                    <div className="h-4 w-24 rounded bg-foreground/10 mb-3" />
                    <div className="flex items-center gap-2 overflow-hidden">
                      {['✓', '✓', '✓', '✓', '●', '○', '○', '○'].map((s, i) => (
                        <div key={i} className={`flex items-center justify-center h-8 w-8 rounded-full text-xs shrink-0 ${
                          s === '✓' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          s === '●' ? 'bg-primary/10 text-primary ring-2 ring-primary' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature callouts */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {features.map((feat, i) => (
              <motion.div
                key={feat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <feat.icon className="h-4 w-4 text-primary shrink-0" />
                <span>{feat.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

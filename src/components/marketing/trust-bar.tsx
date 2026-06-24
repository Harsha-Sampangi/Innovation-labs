'use client';

import { motion } from 'motion/react';
import { Users, Headphones, Cpu, MonitorSmartphone } from 'lucide-react';

const stats = [
  { icon: Users, value: '2000+', label: 'Student Hub Community', color: 'text-blue-500' },
  { icon: Headphones, value: 'End-to-End', label: 'Project Support', color: 'text-cyan-500' },
  { icon: Cpu, value: 'AI, Web, Mobile', label: '& IoT Expertise', color: 'text-violet-500' },
  { icon: MonitorSmartphone, value: 'Real-time', label: 'Project Tracking', color: 'text-emerald-500' },
];

export function TrustBar() {
  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              <stat.icon className={`h-8 w-8 ${stat.color} mb-3 group-hover:scale-110 transition-transform`} />
              <div className="text-lg sm:text-xl font-bold font-heading text-foreground">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground mt-0.5">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

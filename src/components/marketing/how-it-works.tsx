'use client';

import { motion } from 'motion/react';
import { ClipboardList, MessageSquare, Receipt, Code2, Package } from 'lucide-react';
import { SectionHeading } from '@/components/shared/section-heading';

const steps = [
  {
    step: 1,
    icon: ClipboardList,
    title: 'Submit Requirements',
    description: 'Fill out the project form with your requirements, technology preferences, and timeline.',
  },
  {
    step: 2,
    icon: MessageSquare,
    title: 'Consultation',
    description: 'Our team reviews your requirements and schedules a detailed consultation call.',
  },
  {
    step: 3,
    icon: Receipt,
    title: 'Quotation',
    description: 'Receive a detailed quotation with cost breakdown, timeline, and deliverables list.',
  },
  {
    step: 4,
    icon: Code2,
    title: 'Development',
    description: 'Track real-time progress in your workspace as our team builds your project.',
  },
  {
    step: 5,
    icon: Package,
    title: 'Delivery',
    description: 'Receive source code, documentation, PPT, demo video, and deployment support.',
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Process"
          title="How It Works"
          subtitle="From idea to delivery in 5 simple steps"
          centered
        />

        <div className="mt-16 relative">
          {/* Desktop: Horizontal connecting line */}
          <div className="hidden lg:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-4">
            {steps.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number circle */}
                <div className="relative z-10 flex items-center justify-center h-24 w-24 rounded-2xl bg-card border border-border/50 shadow-sm mb-5 group-hover:shadow-md transition-shadow">
                  <item.icon className="h-10 w-10 text-primary" />
                  <span className="absolute -top-2 -right-2 flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-md">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-base font-heading font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[220px]">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

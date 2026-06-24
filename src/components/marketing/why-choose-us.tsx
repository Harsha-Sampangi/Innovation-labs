'use client';

import { motion } from 'motion/react';
import { Users, FileText, Cloud, RefreshCw, Clock, Wallet } from 'lucide-react';
import { SectionHeading } from '@/components/shared/section-heading';

const values = [
  {
    icon: Users,
    title: 'Dedicated Team',
    description: 'Each project gets a dedicated team of developers, ensuring focused attention and quality output.',
  },
  {
    icon: FileText,
    title: 'Quality Documentation',
    description: 'IEEE-format documentation, complete reports, SRS, and presentation materials included.',
  },
  {
    icon: Cloud,
    title: 'Deployment Support',
    description: 'Cloud hosting, domain setup, and production deployment assistance for your projects.',
  },
  {
    icon: RefreshCw,
    title: 'Revision Policy',
    description: 'Free revisions during the development phase to ensure your project meets all requirements.',
  },
  {
    icon: Clock,
    title: 'On-time Delivery',
    description: 'Proven track record of timely completion with real-time progress tracking in your workspace.',
  },
  {
    icon: Wallet,
    title: 'Affordable Pricing',
    description: 'Student-friendly pricing plans with flexible payment options — 50% advance, 50% on delivery.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Why Us"
          title="Why Choose Innovation Labs"
          subtitle="We combine quality, speed, and affordability to deliver the best project solutions"
          centered
        />

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative rounded-2xl border border-border/50 bg-card p-6 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/5 text-primary mb-4 group-hover:bg-primary/10 transition-colors">
                <v.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-heading font-semibold text-foreground mb-2">
                {v.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {v.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

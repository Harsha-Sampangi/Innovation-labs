'use client';

import { motion } from 'motion/react';
import { Star, Quote } from 'lucide-react';
import { SectionHeading } from '@/components/shared/section-heading';
import { TESTIMONIALS } from '@/lib/constants';

export function Testimonials() {
  return (
    <section className="py-20 sm:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Testimonials"
          title="What Students Say"
          subtitle="Hear from students who built their projects with Innovation Labs"
          centered
        />

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative rounded-2xl border border-border/50 bg-card p-6 hover:border-primary/20 transition-colors"
            >
              <Quote className="h-8 w-8 text-primary/10 mb-4" />

              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="mt-auto">
                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-2">
                  {Array.from({ length: 5 }).map((_, si) => (
                    <Star
                      key={si}
                      className={`h-3.5 w-3.5 ${
                        si < Math.floor(t.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : si < t.rating
                          ? 'fill-amber-400/50 text-amber-400'
                          : 'text-muted'
                      }`}
                    />
                  ))}
                </div>

                <div className="text-sm font-medium text-foreground">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.college}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

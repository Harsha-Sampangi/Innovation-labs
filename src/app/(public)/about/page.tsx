'use client';

import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { Target, Eye, Heart, Zap, Users, Trophy } from 'lucide-react';
import { AnimatedCounter } from '@/components/shared/animated-counter';

const stats = [
  { value: 500, suffix: '+', label: 'Projects Completed' },
  { value: 2000, suffix: '+', label: 'Community Members' },
  { value: 50, suffix: '+', label: 'Technologies' },
  { value: 4.8, suffix: '', label: 'Average Rating' },
];

const values = [
  { icon: Zap, title: 'Innovation', description: 'We stay at the cutting edge of technology, bringing the latest tools and frameworks to every project.' },
  { icon: Trophy, title: 'Quality', description: 'Every project undergoes rigorous testing and review before delivery to ensure the highest standards.' },
  { icon: Heart, title: 'Support', description: 'Our team is always available to assist — from project inception through deployment and beyond.' },
  { icon: Users, title: 'Trust', description: 'Built on the foundation of the Student Hub community, trusted by students across India.' },
];

export default function AboutPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-20"
        >
          <Badge variant="secondary" className="mb-4">About Us</Badge>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-foreground mb-6">
            About <span className="gradient-text">Innovation Labs</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Innovation Labs is a student-focused project solutions platform powered by Student Hub.
            We help engineering students bring their project ideas to life with professional development,
            documentation, and deployment support.
          </p>
        </motion.div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-border/50 bg-card p-8"
          >
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/5 text-primary mb-4">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-xl font-semibold mb-3">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To empower engineering students with high-quality, affordable project solutions that
              help them excel in academics while learning real-world development practices. We bridge
              the gap between academic requirements and industry-standard development.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-border/50 bg-card p-8"
          >
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-[#06b6d4]/5 text-[#06b6d4] mb-4">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-xl font-semibold mb-3">Our Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              To become the most trusted project development platform for students across India,
              fostering a community where learning meets building. We envision every student having
              access to professional-grade project support.
            </p>
          </motion.div>
        </div>

        {/* Student Hub section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl bg-gradient-to-br from-primary/5 to-[#06b6d4]/5 border border-primary/10 p-8 sm:p-12 text-center mb-20"
        >
          <Badge variant="secondary" className="mb-4">Community</Badge>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-4">
            Powered by Student Hub
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Student Hub is a thriving community of 2000+ engineering students, developers, and mentors.
            Innovation Labs was born from this community to provide end-to-end project solutions,
            combining community knowledge with professional development expertise.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center rounded-2xl border border-border/50 bg-card p-6"
            >
              <div className="text-3xl sm:text-4xl font-bold font-heading gradient-text mb-1">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Values */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">Values</Badge>
          <h2 className="font-heading text-3xl font-bold">What We Stand For</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-border/50 bg-card p-6 text-center hover:border-primary/20 transition-colors"
            >
              <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/5 text-primary mx-auto mb-4">
                <v.icon className="h-6 w-6" />
              </div>
              <h3 className="font-heading font-semibold mb-2">{v.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

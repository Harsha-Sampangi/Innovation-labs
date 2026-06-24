'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FEATURED_PROJECTS } from '@/lib/constants';

const categories = [
  { value: 'all', label: 'All Projects' },
  { value: 'ai_ml', label: 'AI / ML' },
  { value: 'web_development', label: 'Web' },
  { value: 'mobile_development', label: 'Mobile' },
  { value: 'iot', label: 'IoT' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
];

type FeaturedProject = typeof FEATURED_PROJECTS[number];

export default function ProjectsPage() {
  const [active, setActive] = useState('all');
  const [selected, setSelected] = useState<FeaturedProject | null>(null);

  const filtered = active === 'all'
    ? FEATURED_PROJECTS
    : FEATURED_PROJECTS.filter((p) => p.category === active);

  return (
    <div className="pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Badge variant="secondary" className="mb-4">Portfolio</Badge>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Our Project Portfolio
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore our diverse range of projects across AI, Web Development, Mobile, IoT, and more.
            </p>
          </motion.div>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-10">
          {categories.map((cat) => (
            <Button
              key={cat.value}
              variant={active === cat.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActive(cat.value)}
              className={`rounded-full ${active === cat.value ? 'bg-primary text-primary-foreground' : 'border-border/50'}`}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {/* Projects grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                onClick={() => setSelected(project)}
                className="group cursor-pointer rounded-2xl border border-border/50 bg-card overflow-hidden card-hover"
              >
                <div className={`h-1.5 bg-gradient-to-r ${project.gradient}`} />
                <div className="p-6">
                  <Badge variant="secondary" className="mb-3 text-xs">
                    {project.categoryLabel}
                  </Badge>
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No projects found in this category yet.
          </div>
        )}
      </div>

      {/* Project detail dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <div className={`-mx-6 -mt-6 h-2 bg-gradient-to-r ${selected.gradient}`} />
              <DialogHeader className="pt-4">
                <Badge variant="secondary" className="w-fit mb-2">
                  {selected.categoryLabel}
                </Badge>
                <DialogTitle className="font-heading text-xl">
                  {selected.title}
                </DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selected.description}
              </p>
              <div>
                <h4 className="text-sm font-medium mb-2">Technology Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {selected.techStack.map((tech) => (
                    <Badge key={tech} variant="outline">{tech}</Badge>
                  ))}
                </div>
              </div>
              <Button render={<Link href="/start-project" />} className="mt-2 bg-primary hover:bg-primary/90 rounded-full">
                Start Similar Project
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

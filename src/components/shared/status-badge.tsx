import { cn } from '@/lib/utils'

const statusColors: Record<string, { bg: string; dot: string; text: string }> = {
  requirement_received: {
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    dot: 'bg-blue-500',
    text: 'text-blue-700 dark:text-blue-300',
  },
  consultation_scheduled: {
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    dot: 'bg-purple-500',
    text: 'text-purple-700 dark:text-purple-300',
  },
  quotation_sent: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
  },
  negotiation: {
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    dot: 'bg-orange-500',
    text: 'text-orange-700 dark:text-orange-300',
  },
  approved: {
    bg: 'bg-green-50 dark:bg-green-950/40',
    dot: 'bg-green-500',
    text: 'text-green-700 dark:text-green-300',
  },
  planning: {
    bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    dot: 'bg-indigo-500',
    text: 'text-indigo-700 dark:text-indigo-300',
  },
  development: {
    bg: 'bg-cyan-50 dark:bg-cyan-950/40',
    dot: 'bg-cyan-500',
    text: 'text-cyan-700 dark:text-cyan-300',
  },
  testing: {
    bg: 'bg-teal-50 dark:bg-teal-950/40',
    dot: 'bg-teal-500',
    text: 'text-teal-700 dark:text-teal-300',
  },
  documentation: {
    bg: 'bg-sky-50 dark:bg-sky-950/40',
    dot: 'bg-sky-500',
    text: 'text-sky-700 dark:text-sky-300',
  },
  delivery: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
  completed: {
    bg: 'bg-green-50 dark:bg-green-950/40',
    dot: 'bg-green-500',
    text: 'text-green-700 dark:text-green-300',
  },
  cancelled: {
    bg: 'bg-red-50 dark:bg-red-950/40',
    dot: 'bg-red-500',
    text: 'text-red-700 dark:text-red-300',
  },
  rejected: {
    bg: 'bg-red-50 dark:bg-red-950/40',
    dot: 'bg-red-500',
    text: 'text-red-700 dark:text-red-300',
  },
}

const defaultColor = {
  bg: 'bg-gray-50 dark:bg-gray-950/40',
  dot: 'bg-gray-500',
  text: 'text-gray-700 dark:text-gray-300',
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const colors = statusColors[status] || defaultColor
  const label = status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        colors.bg,
        colors.text,
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full', colors.dot)} />
      {label}
    </span>
  )
}

import Image from 'next/image'
import { cn } from '@/lib/utils'

interface LogoProps {
  variant?: 'full' | 'icon' | 'wordmark'
  className?: string
}

export function Logo({ variant = 'full', className }: LogoProps) {
  if (variant === 'wordmark') {
    return (
      <span
        className={cn(
          'font-heading text-xl font-bold tracking-tight',
          className
        )}
      >
        <span className="gradient-text">Innovation</span>
        <span className="text-foreground"> Labs</span>
      </span>
    )
  }

  if (variant === 'icon') {
    return (
      <Image
        src="/brand/logo-icon.png"
        alt="Innovation Labs"
        width={36}
        height={36}
        className={cn('h-9 w-9', className)}
        priority
      />
    )
  }

  return (
    <Image
      src="/brand/logo-full.png"
      alt="Innovation Labs — Learn. Build. Launch."
      width={180}
      height={40}
      className={cn('h-9 w-auto', className)}
      priority
    />
  )
}

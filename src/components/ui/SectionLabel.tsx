import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Small uppercase label that sits above a section headline. */
export default function SectionLabel({
  children,
  className,
  rule = true,
}: {
  children: ReactNode
  className?: string
  /** Short horizontal rule before the label. */
  rule?: boolean
}) {
  return (
    <p className={cn('eyebrow flex items-center gap-3', className)}>
      {rule && <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />}
      {children}
    </p>
  )
}

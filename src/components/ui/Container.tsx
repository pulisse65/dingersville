import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Centres content at the site's maximum width with the fluid page gutter. */
export default function Container({
  as: Tag = 'div',
  className,
  children,
  ...rest
}: {
  as?: ElementType
  className?: string
  children: ReactNode
} & HTMLAttributes<HTMLElement>) {
  return <Tag className={cn('mx-auto w-full max-w-site px-gutter', className)} {...rest}>{children}</Tag>
}

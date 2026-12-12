import { cn, formatPrice } from '@/lib/utils'

export default function Price({ cents, className }: { cents: number; className?: string }) {
  return <span className={cn('tabular-nums', className)}>{formatPrice(cents)}</span>
}

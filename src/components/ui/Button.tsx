import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ArrowRight } from './icons'

type Variant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'light'
type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  // Ink on orange: 5.7:1. White on this orange is only 2.9:1.
  primary: 'bg-orange text-ink hover:bg-[#FF8B33]',
  dark: 'bg-fairway text-cream hover:bg-ink',
  light: 'bg-cream text-ink hover:bg-surface',
  outline: 'border border-ink text-ink hover:bg-ink hover:text-cream',
  'outline-light': 'border border-cream/70 text-cream hover:bg-cream hover:text-fairway',
}

const sizes: Record<Size, string> = {
  md: 'h-12 px-6 text-[0.75rem]',
  lg: 'h-14 px-8 text-[0.8125rem]',
}

const base =
  'group inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-brand font-body font-semibold uppercase tracking-[0.14em] ' +
  'transition duration-fast ease-club hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:shadow-none ' +
  'disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45'

type Common = {
  variant?: Variant
  size?: Size
  /** Trailing arrow that slides on hover. */
  arrow?: boolean
  fullWidth?: boolean
  className?: string
  children: ReactNode
}

type AsLink = Common & { href: string; onClick?: () => void; 'aria-label'?: string }
type AsButton = Common & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>

export default function Button(props: AsLink | AsButton) {
  const { variant = 'primary', size = 'md', arrow = false, fullWidth = false, className, children, ...rest } = props
  const classes = cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)
  const content = (
    <>
      {children}
      {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-base ease-club group-hover:translate-x-1" />}
    </>
  )

  if (typeof props.href === 'string') {
    const { href, onClick, 'aria-label': ariaLabel } = props as AsLink
    return (
      <Link href={href} onClick={onClick} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    )
  }

  const { type = 'button', ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return (
    <button type={type} {...buttonProps} className={classes}>
      {content}
    </button>
  )
}

/** Inline text link with the animated underline and optional arrow. */
export function TextLink({
  href,
  children,
  arrow = true,
  className,
}: {
  href: string
  children: ReactNode
  arrow?: boolean
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex min-h-11 items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.14em]', className)}
    >
      <span className="link-underline pb-1">{children}</span>
      {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-base ease-club group-hover:translate-x-1" />}
    </Link>
  )
}

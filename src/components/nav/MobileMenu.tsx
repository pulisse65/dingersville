import Link from 'next/link'
import { useRef } from 'react'
import { useOverlay } from '@/hooks/useOverlay'
import { SITE } from '@/lib/site'
import { Close } from '../ui/icons'
import { PRIMARY_LINKS, isCurrent } from './links'

const SECONDARY_LINKS = [
  { href: '/contact', label: 'Contact' },
  { href: '/shipping-returns', label: 'Shipping & returns' },
  { href: '/cart', label: 'Your bag' },
]

export default function MobileMenu({ open, onClose, asPath }: { open: boolean; onClose: () => void; asPath: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useOverlay(open, onClose, ref)
  if (!open) return null

  return (
    <div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="on-dark grain fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-fairway text-cream lg:hidden"
    >
      <div className="relative z-10 flex h-header shrink-0 items-center justify-between px-gutter">
        <span className="eyebrow text-cream/70">The Unofficial Country Club</span>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-fast hover:bg-cream/10"
          aria-label="Close menu"
        >
          <Close className="h-6 w-6" />
        </button>
      </div>

      <nav aria-label="Primary" className="relative z-10 flex flex-1 flex-col justify-center px-gutter py-6">
        <ul className="space-y-1">
          {PRIMARY_LINKS.map((link, index) => (
            <li key={link.href} className="animate-fade-up" style={{ animationDelay: `${60 + index * 55}ms` }}>
              <Link
                href={link.href}
                onClick={onClose}
                aria-current={isCurrent(link.href, asPath) ? 'page' : undefined}
                className="display flex min-h-14 items-baseline gap-4 py-1 text-[clamp(2.25rem,11vw,3.5rem)] leading-none tracking-[-0.03em] aria-[current=page]:italic aria-[current=page]:text-gold"
              >
                <span className="eyebrow w-6 text-cream/50" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative z-10 border-t border-cream/15 px-gutter py-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {SECONDARY_LINKS.map(link => (
            <li key={link.href}>
              <Link href={link.href} onClick={onClose} className="inline-flex min-h-11 items-center text-sm text-cream/80 hover:text-cream">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <a href={`mailto:${SITE.supportEmail}`} className="mt-2 inline-flex min-h-11 items-center text-sm text-cream/80 hover:text-cream">
          {SITE.supportEmail}
        </a>
      </div>
    </div>
  )
}

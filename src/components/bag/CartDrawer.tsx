import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef } from 'react'
import { useOverlay } from '@/hooks/useOverlay'
import { useBagUI } from '@/lib/bag-ui'
import { useCart } from '@/lib/cart'
import { byId } from '@/lib/products'
import EmptyState from '../shop/EmptyState'
import Button from '../ui/Button'
import { Check, Close } from '../ui/icons'
import BagLines from './BagLines'
import BagSummary from './BagSummary'

export default function CartDrawer() {
  const { isOpen, justAdded, closeBag } = useBagUI()
  const { items, itemCount } = useCart()
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  useOverlay(isOpen, closeBag, ref)

  useEffect(() => {
    router.events.on('routeChangeStart', closeBag)
    return () => router.events.off('routeChangeStart', closeBag)
  }, [router.events, closeBag])

  if (!isOpen) return null
  const added = justAdded ? byId(justAdded) : undefined

  return (
    <div className="fixed inset-0 z-[70]">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={closeBag} className="absolute inset-0 h-full w-full cursor-default bg-ink/45 animate-[fade-up_200ms_ease-out_both]" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className="absolute inset-y-0 right-0 flex w-full max-w-[28rem] flex-col bg-cream shadow-drawer animate-[drawer-in_320ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
      >
        <div className="flex h-header shrink-0 items-center justify-between border-b border-line px-6">
          <h2 className="display text-2xl">Your bag{itemCount > 0 ? ` (${itemCount})` : ''}</h2>
          <button type="button" data-autofocus onClick={closeBag} aria-label="Close bag" className="-mr-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-fast hover:bg-ink/[0.06]">
            <Close className="h-6 w-6" />
          </button>
        </div>

        {added && (
          <p role="status" className="flex items-center gap-2.5 bg-fairway px-6 py-3 text-sm text-cream animate-fade-up">
            <Check className="h-4 w-4 shrink-0 text-gold" />
            <span><span className="display italic">That&rsquo;s a dinger.</span> {added.name} is in your bag.</span>
          </p>
        )}

        {items.length === 0 ? (
          <div className="flex-1 overflow-y-auto px-6">
            <EmptyState title="Your bag’s looking a little light." body="Nothing in here yet. The pro shop is open.">
              <Button href="/shop" onClick={closeBag}>Shop all</Button>
            </EmptyState>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <BagLines compact onNavigate={closeBag} />
            </div>
            <div className="border-t border-line px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5">
              <BagSummary onContinue={closeBag} />
              <Link href="/cart" className="flex min-h-11 items-center justify-center text-sm text-muted">
                <span className="link-underline pb-0.5">View full bag</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

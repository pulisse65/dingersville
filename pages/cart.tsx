import { useEffect, useState } from 'react'
import BagLines from '@/components/bag/BagLines'
import BagSummary from '@/components/bag/BagSummary'
import EmptyState from '@/components/shop/EmptyState'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { useCart } from '@/lib/cart'

export default function CartPage() {
  const { items, itemCount, clearCart } = useCart()
  // The bag is read from the browser after load. Until then, show neither the
  // empty state nor a count, so a full bag never flashes "empty" first.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  return (
    <>
      <Seo title="Your bag" noindex />
      <Container className="pb-section pt-10 lg:pt-14">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <SectionLabel className="text-orange-deep">{ready ? `${itemCount} ${itemCount === 1 ? 'piece' : 'pieces'}` : 'The pro shop'}</SectionLabel>
            <h1 className="mt-4 text-display-lg">Your bag</h1>
          </div>
          {items.length > 0 && (
            <button type="button" onClick={clearCart} className="inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-ink">
              <span className="link-underline pb-0.5">Empty bag</span>
            </button>
          )}
        </header>

        {!ready ? (
          <div className="min-h-[24rem]" aria-hidden="true" />
        ) : items.length === 0 ? (
          <EmptyState title="Your bag’s looking a little light." body="Nothing in here yet. The pro shop is open.">
            <Button href="/shop" arrow>Shop all</Button>
            <Button href="/collections" variant="outline">Browse collections</Button>
          </EmptyState>
        ) : (
          <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_24rem]">
            <div className="border-t border-line">
              <BagLines />
            </div>
            <aside aria-label="Order summary" className="self-start rounded-brand border border-line bg-surface p-6 lg:sticky lg:top-24">
              <BagSummary />
              <ul className="mt-6 space-y-1.5 border-t border-line pt-5 text-sm text-muted">
                <li>Made to order, just for you</li>
                <li>Shipping within the US</li>
                <li>Secure checkout by Stripe</li>
              </ul>
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}

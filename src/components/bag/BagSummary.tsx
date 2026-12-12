import { useCart } from '@/lib/cart'
import { useCheckout } from '@/lib/use-checkout'
import Button from '../ui/Button'
import Price from '../ui/Price'

/** Subtotal, checkout button and any checkout error. Shared by the drawer and /cart. */
export default function BagSummary({ onContinue }: { onContinue?: () => void }) {
  const { items, subtotalCents } = useCart()
  const { checkout, loading, error } = useCheckout(items)

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="eyebrow">Subtotal</span>
        <Price cents={subtotalCents} className="display text-2xl" />
      </div>
      <p className="mt-1.5 text-sm text-muted">Shipping and tax are calculated at checkout.</p>
      <Button size="lg" fullWidth className="mt-5" onClick={checkout} disabled={loading} arrow={!loading}>
        {loading ? 'Heading to checkout…' : 'Checkout'}
      </Button>
      {error && (
        <p role="alert" className="mt-3 rounded-brand border border-terracotta/50 bg-terracotta/10 px-3 py-2.5 text-sm text-ink">
          We couldn&rsquo;t start checkout. {error}
        </p>
      )}
      {onContinue ? (
        <button type="button" onClick={onContinue} className="mt-2 flex min-h-11 w-full items-center justify-center text-sm font-medium">
          <span className="link-underline pb-0.5">Continue shopping</span>
        </button>
      ) : (
        <Button href="/shop" variant="outline" fullWidth className="mt-3">Continue shopping</Button>
      )}
    </div>
  )
}

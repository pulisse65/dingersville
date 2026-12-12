import Image from 'next/image'
import Link from 'next/link'
import { useCart, type LineItem } from '@/lib/cart'
import { byId } from '@/lib/products'
import { cn } from '@/lib/utils'
import { Minus, Plus, Trash } from '../ui/icons'
import Price from '../ui/Price'

const lineKey = (item: LineItem) => [item.productId, item.variantId ?? item.size, item.color ?? ''].join('-')

const stepButton = 'inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-fast hover:bg-ink/[0.06] disabled:text-muted/50 disabled:hover:bg-transparent'

/** The bag's line items: thumbnail, variant, quantity stepper and remove. Shared by the drawer and /cart. */
export default function BagLines({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const { items, setQty, removeFromCart } = useCart()

  return (
    <ul className="divide-y divide-line">
      {items.map(item => {
        const product = byId(item.productId)
        if (!product) return null
        const showColor = item.color && item.color !== 'Multi' && (product.colors?.length ?? 0) > 1
        const atOne = item.qty <= 1
        return (
          <li key={lineKey(item)} className={cn('flex gap-4', compact ? 'py-4' : 'py-6')}>
            <Link
              href={`/shop/${product.id}`}
              onClick={onNavigate}
              className={cn('relative shrink-0 overflow-hidden rounded-brand bg-surface ring-1 ring-inset ring-line', compact ? 'h-24 w-20' : 'h-32 w-[6.5rem] sm:h-40 sm:w-32')}
              aria-label={product.name}
            >
              <Image src={product.image} alt="" fill sizes="128px" className="object-contain p-1.5 mix-blend-multiply" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={cn('font-medium leading-snug', compact ? 'text-[0.9375rem]' : 'text-base sm:text-lg')}>
                    <Link href={`/shop/${product.id}`} onClick={onNavigate} className="link-underline pb-0.5">{product.name}</Link>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Size {item.size}{showColor ? ` · ${item.color}` : ''}
                  </p>
                </div>
                <Price cents={product.priceCents * item.qty} className={cn('shrink-0 font-medium', compact ? 'text-[0.9375rem]' : 'text-base')} />
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                <div className="inline-flex items-center rounded-full border border-ink/20 bg-surface" role="group" aria-label={`Quantity of ${product.name}`}>
                  <button
                    type="button"
                    onClick={() => (atOne ? removeFromCart(item) : setQty(item, item.qty - 1))}
                    aria-label={atOne ? `Remove ${product.name} from bag` : `Decrease quantity of ${product.name}`}
                    className={cn(stepButton, 'rounded-l-full')}
                  >
                    {atOne ? <Trash className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                  </button>
                  <span aria-live="polite" className="w-7 text-center text-sm font-medium tabular-nums">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(item, item.qty + 1)}
                    disabled={item.qty >= 10}
                    aria-label={`Increase quantity of ${product.name}`}
                    className={cn(stepButton, 'rounded-r-full')}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item)}
                  aria-label={`Remove ${product.name} from bag`}
                  className="link-underline inline-flex min-h-11 items-center pb-0.5 text-sm font-medium text-ink"
                  style={{ backgroundPosition: '0 calc(50% + 0.7rem)', backgroundSize: '100% 1px' }}
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

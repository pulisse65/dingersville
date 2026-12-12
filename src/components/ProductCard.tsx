import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { Product } from '@/lib/products'
import { collectionForProduct } from '@/lib/collections'
import { cardImages, isOnBodyShot } from '@/lib/product-display'
import { cn } from '@/lib/utils'
import { useBagUI } from '@/lib/bag-ui'
import { useCart } from '@/lib/cart'
import QuickAdd from './product/QuickAdd'
import { resolveOnlyVariant } from './product/useVariantSelection'
import { Plus } from './ui/icons'
import Price from './ui/Price'

export default function ProductCard({
  product,
  priority = false,
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
  headingLevel: Heading = 'h3',
  showCollection = true,
  className,
}: {
  product: Product
  priority?: boolean
  sizes?: string
  /** Match the page outline: h2 directly under a page h1, h3 inside a titled section. */
  headingLevel?: 'h2' | 'h3'
  /** Hide the collection label where the page already says which collection this is. */
  showCollection?: boolean
  className?: string
}) {
  const { primary, secondary } = cardImages(product)
  const collection = collectionForProduct(product.id)
  const colorCount = product.colors?.length ?? 0
  // The alternate photo is only fetched once someone actually hovers or focuses the card.
  const [wantsSecondary, setWantsSecondary] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const { addToCart } = useCart()
  const { announceAdded } = useBagUI()

  // Set only when there is nothing to choose; then the card adds that one variant directly.
  const only = resolveOnlyVariant(product)
  const quickAdd = () => {
    if (only) {
      addToCart(product.id, only.size, only.color, only.variantId)
      announceAdded(product.id)
    } else {
      setChoosing(true)
    }
  }

  return (
    <article className={cn('group relative', className)}>
      <Link
        href={`/shop/${product.id}`}
        className="block rounded-brand"
        onPointerEnter={event => event.pointerType === 'mouse' && setWantsSecondary(true)}
        onFocus={() => setWantsSecondary(true)}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-brand bg-surface ring-1 ring-inset ring-line/70">
          {/* Product photos are shot on white; multiply lets the cream show through. */}
          <Image
            src={primary}
            alt={product.name}
            fill
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            sizes={sizes}
            className="object-contain p-[7%] mix-blend-multiply transition-transform duration-reveal ease-club group-hover:scale-[1.03]"
          />
          {secondary && wantsSecondary && (
            <Image
              src={secondary}
              alt=""
              fill
              sizes={sizes}
              className={cn(
                'bg-surface opacity-0 transition-opacity duration-base ease-club group-hover:opacity-100 group-focus-within:opacity-100',
                isOnBodyShot(secondary) ? 'object-cover object-top' : 'object-contain p-[7%]',
              )}
            />
          )}
        </div>
        <div className="mt-3.5">
          {collection && showCollection && <p className="eyebrow mb-2 text-muted">{collection.name}</p>}
          <div className="flex items-start justify-between gap-3">
            <Heading className="min-w-0 font-body text-[0.9375rem] font-medium leading-snug text-ink">
              <span className="link-underline pb-0.5">{product.name}</span>
            </Heading>
            <Price cents={product.priceCents} className="shrink-0 text-[0.9375rem] font-medium text-ink" />
          </div>
          {colorCount > 1 && <p className="mt-1 text-sm text-muted">{colorCount} colors</p>}
        </div>
      </Link>
      {/* Always visible, so touch screens never depend on hover. */}
      <button
        type="button"
        onClick={quickAdd}
        aria-label={only ? `Add ${product.name} to bag` : `Choose options for ${product.name}`}
        aria-haspopup={only ? undefined : 'dialog'}
        className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm ring-1 ring-line transition duration-fast ease-club hover:bg-orange hover:ring-orange"
      >
        <Plus className="h-5 w-5" />
      </button>
      {choosing && <QuickAdd product={product} onClose={() => setChoosing(false)} />}
    </article>
  )
}

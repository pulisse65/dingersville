import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { Product } from '@/lib/products'
import { collectionForProduct } from '@/lib/collections'
import { cardImages, isOnBodyShot } from '@/lib/product-display'
import { cn } from '@/lib/utils'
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
    </article>
  )
}

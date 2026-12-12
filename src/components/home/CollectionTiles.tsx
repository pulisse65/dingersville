import Image from 'next/image'
import Link from 'next/link'
import { COLLECTIONS, type CollectionTone } from '@/lib/collections'
import { byId } from '@/lib/products'
import { cn } from '@/lib/utils'
import { ArrowRight } from '../ui/icons'
import Reveal from '../ui/Reveal'

export const TONE_CLASSES: Record<CollectionTone, string> = {
  putting: 'bg-putting text-ink',
  terracotta: 'bg-terracotta text-ink',
  gold: 'bg-gold text-ink',
  fairway: 'on-dark bg-fairway text-cream',
}

export default function CollectionTiles({ headingLevel = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {COLLECTIONS.map((collection, index) => {
        // Fall back to any member on sale, so a tile never loses its picture.
        const cover = byId(collection.coverProductId) ?? collection.productIds.map(id => byId(id)).find(Boolean)
        const count = collection.productIds.filter(id => byId(id)).length
        return (
          <Reveal as="li" key={collection.slug} delay={index * 70}>
            <Link
              href={`/collections/${collection.slug}`}
              className={cn('group flex h-full flex-col rounded-brand p-3 transition-transform duration-base ease-club hover:-translate-y-1 sm:p-5', TONE_CLASSES[collection.tone])}
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow opacity-80">No. {collection.number}</span>
                <span className="eyebrow opacity-80">{count} pieces</span>
              </div>
              {/* The clubhouse window: product photo on cream inside an arch. */}
              <div className="relative mx-auto mt-4 aspect-[4/5] w-full overflow-hidden rounded-t-full bg-cream">
                {cover && (
                  <Image
                    src={cover.image}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 45vw, 22vw"
                    className="object-contain px-[10%] pb-[6%] pt-[16%] mix-blend-multiply transition-transform duration-reveal ease-club group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <div className="mt-5 flex flex-1 flex-col">
                <Heading className="text-display-sm leading-none">{collection.name}</Heading>
                <p className="mt-2.5 hidden text-sm leading-snug opacity-80 sm:block">{collection.blurb}</p>
                <span className="mt-auto flex items-center gap-2 pt-4 text-[0.6875rem] font-semibold uppercase tracking-[0.14em]">
                  Shop
                  <ArrowRight className="h-4 w-4 transition-transform duration-base ease-club group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </Reveal>
        )
      })}
    </ul>
  )
}

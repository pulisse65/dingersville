import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { useOverlay } from '@/hooks/useOverlay'
import { COLLECTIONS, collectionForProduct } from '@/lib/collections'
import { displayCategory, matchesSearch } from '@/lib/product-display'
import { PRODUCTS } from '@/lib/products'
import { ArrowRight, Close, Search } from '../ui/icons'
import Price from '../ui/Price'

export function searchProducts(query: string) {
  return PRODUCTS.filter(product =>
    matchesSearch(
      [product.name, displayCategory(product).label, collectionForProduct(product.id)?.name ?? '', product.tagline],
      query,
    ),
  )
}

export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  useOverlay(open, onClose, ref)

  const trimmed = query.trim()
  const results = useMemo(() => (trimmed ? searchProducts(trimmed) : []), [trimmed])
  if (!open) return null

  const close = () => {
    setQuery('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[70]">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={close} className="absolute inset-0 h-full w-full cursor-default bg-ink/45 animate-[fade-up_200ms_ease-out_both]" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Search the shop"
        className="relative max-h-[100dvh] overflow-y-auto bg-cream shadow-drawer animate-fade-up"
      >
        <div className="mx-auto w-full max-w-site px-gutter pb-10 pt-5">
          <form
            role="search"
            action="/shop"
            className="flex items-center gap-3 border-b border-ink pb-3"
            onSubmit={() => onClose()}
          >
            <Search className="h-6 w-6 shrink-0 text-muted" />
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input
              id="site-search"
              name="q"
              type="search"
              data-autofocus
              autoComplete="off"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search polos, caps, coneys…"
              className="display min-w-0 flex-1 bg-transparent text-display-sm text-ink placeholder:text-muted/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <button type="button" onClick={close} className="-mr-2.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-fast hover:bg-ink/5" aria-label="Close search">
              <Close className="h-6 w-6" />
            </button>
          </form>

          <div aria-live="polite" className="mt-6">
            {!trimmed && (
              <div>
                <p className="eyebrow text-muted">Browse a collection</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {COLLECTIONS.map(collection => (
                    <li key={collection.slug}>
                      <Link href={`/collections/${collection.slug}`} onClick={close} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-medium transition-colors duration-fast hover:border-ink">
                        {collection.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {trimmed && results.length === 0 && (
              <div className="py-6">
                <p className="display text-display-sm">Looks like that one went into the rough.</p>
                <p className="mt-2 text-muted">Nothing matches “{trimmed}”. Try a shorter word, or browse everything.</p>
                <Link href="/shop" onClick={close} className="group mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]">
                  <span className="link-underline pb-1">Shop all</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-base ease-club group-hover:translate-x-1" />
                </Link>
              </div>
            )}

            {results.length > 0 && (
              <>
                <p className="eyebrow text-muted">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
                <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                  {results.slice(0, 6).map(product => (
                    <li key={product.id} className="border-b border-line">
                      <Link href={`/shop/${product.id}`} onClick={close} className="group flex items-center gap-4 py-3">
                        <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-brand bg-surface">
                          <Image src={product.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.9375rem] font-medium">
                            <span className="link-underline pb-0.5">{product.name}</span>
                          </span>
                          <span className="mt-0.5 block text-sm text-muted">{displayCategory(product).label}</span>
                        </span>
                        <Price cents={product.priceCents} className="text-sm font-medium" />
                      </Link>
                    </li>
                  ))}
                </ul>
                {results.length > 6 && (
                  <Link href={`/shop?q=${encodeURIComponent(trimmed)}`} onClick={close} className="group mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]">
                    <span className="link-underline pb-1">See all {results.length} results</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-base ease-club group-hover:translate-x-1" />
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

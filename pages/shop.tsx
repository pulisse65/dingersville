import { useRouter } from 'next/router'
import { useCallback, useMemo, useState } from 'react'
import ProductCard from '@/components/ProductCard'
import EmptyState from '@/components/shop/EmptyState'
import { FilterSheet, PillGroup, SortSelect } from '@/components/shop/Filters'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import { Close, Sliders } from '@/components/ui/icons'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'
import { CATALOG, CATEGORY_OPTIONS, COLLECTION_OPTIONS } from '@/lib/catalog'
import { activeFilterCount, applyCatalogQuery, catalogQueryString, parseCatalogQuery, type CatalogQuery } from '@/lib/catalog-filter'
import { byId } from '@/lib/products'

const VALID = {
  categories: CATEGORY_OPTIONS.map(option => option.key),
  collections: COLLECTION_OPTIONS.map(option => option.key),
}

export default function ShopPage() {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)

  // The URL is the only filter state, so every view is linkable and Back works.
  const query = useMemo(() => parseCatalogQuery(router.query, VALID), [router.query])
  const results = useMemo(() => applyCatalogQuery(CATALOG, query), [query])
  const products = results.map(entry => byId(entry.id)).filter(product => product !== undefined)

  const navigate = useCallback((next: CatalogQuery) => {
    void router.replace(`/shop${catalogQueryString(next)}`, undefined, { shallow: true, scroll: false })
  }, [router])
  const update = useCallback((patch: Partial<CatalogQuery>) => navigate({ ...query, ...patch }), [navigate, query])
  const reset = useCallback(() => navigate({ sort: query.sort }), [navigate, query.sort])
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  const activeCount = activeFilterCount(query)
  const chips = [
    query.q && { key: 'q', label: `“${query.q}”`, clear: () => update({ q: undefined }) },
    query.category && { key: 'category', label: CATEGORY_OPTIONS.find(option => option.key === query.category)?.label ?? query.category, clear: () => update({ category: undefined }) },
    query.collection && { key: 'collection', label: COLLECTION_OPTIONS.find(option => option.key === query.collection)?.label ?? query.collection, clear: () => update({ collection: undefined }) },
  ].filter(chip => typeof chip === 'object')

  const heading = query.q
    ? `Results for “${query.q}”`
    : query.sort === 'newest' && activeCount === 0
      ? 'The latest drop'
      : 'Shop all'

  return (
    <>
      <Seo
        title={query.sort === 'newest' ? 'Latest drop' : 'Shop all'}
        description="Shop colorful Dingersville golf polos, caps, layers and accessories. Made to order."
        path="/shop"
      />
      <Container className="pb-section pt-10 lg:pt-14">
        <header>
          <SectionLabel className="text-orange-deep">The pro shop</SectionLabel>
          <h1 className="mt-4 text-display-lg">{heading}</h1>
        </header>

        {/* Desktop filters */}
        <div className="mt-10 hidden space-y-4 lg:block">
          <div className="flex items-center justify-between gap-6">
            <PillGroup label="Category" options={CATEGORY_OPTIONS} value={query.category} onChange={category => update({ category })} />
            <SortSelect id="shop-sort" value={query.sort} onChange={sort => update({ sort })} />
          </div>
          <PillGroup label="Collection" allLabel="All collections" options={COLLECTION_OPTIONS} value={query.collection} onChange={collection => update({ collection })} />
        </div>

        {/* Mobile filter trigger */}
        <div className="mt-8 lg:hidden">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-ink bg-surface px-5 text-sm font-medium"
          >
            <Sliders className="h-5 w-5" />
            Filter &amp; sort
            {activeCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[0.6875rem] font-bold text-ink">{activeCount}</span>
            )}
          </button>
        </div>

        <div className="mt-6 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
          <p role="status" className="text-sm text-muted">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
          {chips.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map(chip => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-fairway pl-3.5 pr-2.5 text-sm font-medium text-cream transition-colors duration-fast hover:bg-ink"
                  >
                    {chip.label}
                    <Close className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={reset} className="link-underline min-h-9 px-1 pb-0.5 text-sm font-medium">Reset</button>
              </li>
            </ul>
          )}
        </div>

        {products.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <li key={product.id}>
                <ProductCard product={product} priority={index < 4} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Looks like that one went into the rough."
            body="Nothing matches those filters. Take a drop and try again."
          >
            <Button onClick={reset}>Reset filters</Button>
            <Button href="/collections" variant="outline">Browse collections</Button>
          </EmptyState>
        )}
      </Container>

      <FilterSheet open={sheetOpen} onClose={closeSheet} query={query} update={update} reset={reset} resultCount={products.length} />
    </>
  )
}

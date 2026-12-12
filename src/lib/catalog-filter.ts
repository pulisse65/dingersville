// Filtering and sorting for the shop grid. Pure and import-free so it is unit-testable.

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name'

export const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: 'featured', label: 'Featured' },
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name: A to Z' },
]

export type CatalogEntry = {
  id: string
  name: string
  priceCents: number
  category: string
  collection?: string
  createdAt: number
  searchText: string
}

export type CatalogQuery = {
  category?: string
  collection?: string
  sort: SortKey
  q?: string
}

type RawQuery = Record<string, string | string[] | undefined>
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

/** Reads the URL query, ignoring anything that is not a known filter value. */
export function parseCatalogQuery(raw: RawQuery, valid: { categories: string[]; collections: string[] }): CatalogQuery {
  const category = first(raw.category)
  const collection = first(raw.collection)
  const sort = first(raw.sort)
  const q = first(raw.q)?.trim().slice(0, 60)
  return {
    category: category && valid.categories.includes(category) ? category : undefined,
    collection: collection && valid.collections.includes(collection) ? collection : undefined,
    sort: SORTS.some(option => option.key === sort) ? (sort as SortKey) : 'featured',
    q: q || undefined,
  }
}

/** The query string for a filter state, with defaults left out so URLs stay clean. */
export function catalogQueryString(query: CatalogQuery): string {
  const params: string[] = []
  if (query.q) params.push(`q=${encodeURIComponent(query.q)}`)
  if (query.category) params.push(`category=${encodeURIComponent(query.category)}`)
  if (query.collection) params.push(`collection=${encodeURIComponent(query.collection)}`)
  if (query.sort !== 'featured') params.push(`sort=${query.sort}`)
  return params.length ? `?${params.join('&')}` : ''
}

export function applyCatalogQuery<T extends CatalogEntry>(entries: T[], query: CatalogQuery): T[] {
  const words = (query.q ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  const filtered = entries.filter(entry =>
    (!query.category || entry.category === query.category) &&
    (!query.collection || entry.collection === query.collection) &&
    words.every(word => entry.searchText.includes(word)),
  )
  switch (query.sort) {
    case 'newest':
      return [...filtered].sort((a, b) => b.createdAt - a.createdAt)
    case 'price-asc':
      return [...filtered].sort((a, b) => a.priceCents - b.priceCents)
    case 'price-desc':
      return [...filtered].sort((a, b) => b.priceCents - a.priceCents)
    case 'name':
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    default:
      return filtered
  }
}

export const activeFilterCount = (query: CatalogQuery) =>
  [query.category, query.collection, query.q].filter(Boolean).length

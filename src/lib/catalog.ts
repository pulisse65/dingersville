import type { CatalogEntry } from './catalog-filter'
import { COLLECTIONS, collectionForProduct, createdAtFromPrintifyId } from './collections'
import { displayCategory } from './product-display'
import { PRODUCTS } from './products'

const CATEGORY_ORDER = ['polos', 'shirts', 'tees', 'hoodies', 'hats', 'shorts', 'accessories']

/** The live catalogue, flattened into what the shop grid filters and sorts on. */
export const CATALOG: CatalogEntry[] = PRODUCTS.map(product => {
  const category = displayCategory(product)
  const collection = collectionForProduct(product.id)
  return {
    id: product.id,
    name: product.name,
    priceCents: product.priceCents,
    category: category.key,
    collection: collection?.slug,
    createdAt: createdAtFromPrintifyId(product.printifyId),
    searchText: [product.name, category.label, collection?.name ?? '', product.tagline].join(' ').toLowerCase(),
  }
})

/** Only categories that actually have products, so no filter ever leads to an empty shelf. */
export const CATEGORY_OPTIONS = CATEGORY_ORDER.flatMap(key => {
  const count = CATALOG.filter(entry => entry.category === key).length
  const label = displayCategory({ id: '', category: key }).label
  return count ? [{ key, label, count }] : []
})

export const COLLECTION_OPTIONS = COLLECTIONS.map(collection => ({
  key: collection.slug,
  label: collection.name,
  count: CATALOG.filter(entry => entry.collection === collection.slug).length,
}))

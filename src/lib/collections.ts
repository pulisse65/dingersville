// Editorial groupings layered on top of the catalogue. Display only: nothing here
// changes a product ID, a variant, a price or anything fulfillment reads.
// This file has no imports so it can be unit-tested directly.

export type CollectionTone = 'putting' | 'terracotta' | 'gold' | 'fairway'

export type Collection = {
  slug: string
  number: string
  name: string
  blurb: string
  tone: CollectionTone
  /** Product whose photo fronts the collection tile. */
  coverProductId: string
  productIds: string[]
}

// A collection may list products the shop is not selling right now (see
// UNFULFILLABLE_PRINTIFY_IDS in products.ts). Pages skip those, and they return
// to their collection by themselves once they are sold again. Covers must be
// products that are on sale.
export const COLLECTIONS: Collection[] = [
  {
    slug: 'course-essentials',
    number: '01',
    name: 'Course Essentials',
    blurb: 'Layers, towels and the Dinger Don classics. The stuff that lives in the bag.',
    tone: 'putting',
    coverProductId: 'hoodie-001',
    productIds: [
      'hat-001',
      'printify-691d4be5cf0d5102c60df526',
      'hoodie-001',
      'printify-68c373b5e14be45566002950',
      'printify-68ce147899d4ee898b0427f9',
      'accessory-002',
    ],
  },
  {
    slug: 'detroit-dingers',
    number: '02',
    name: 'Detroit Dingers',
    blurb: 'Coney dogs and square pizza. Dinner, but make it a polo.',
    tone: 'terracotta',
    coverProductId: 'printify-68ac919bdf952351270e60af',
    productIds: [
      'printify-68ac919bdf952351270e60af',
      'printify-68a3f28efa216056080bcd7a',
      'printify-68a3f04c865f34cdd60984dc',
      'printify-68a3ea0a58993f6b4a0539b7',
    ],
  },
  {
    slug: 'out-of-office',
    number: '03',
    name: 'Out of Office',
    blurb: 'For rounds that start at noon on a Tuesday.',
    tone: 'gold',
    coverProductId: 'printify-68b8e20091ccadd32e08bfca',
    productIds: [
      'printify-68a3e324865f34cdd60981d4',
      'polo-004',
      'printify-68b8e20091ccadd32e08bfca',
      'polo-003',
      'printify-68c3549ce4858a0b710566db',
    ],
  },
  {
    slug: 'questionable-golf',
    number: '04',
    name: 'Questionable Golf',
    blurb: 'For the swing you have, not the swing you want.',
    tone: 'fairway',
    coverProductId: 'printify-6977d6954640c1548405afa2',
    productIds: [
      'printify-6977d6954640c1548405afa2',
      'printify-68a679eeab64b4f2fe04563f',
      'printify-68acb16ceb5eab1df5096758',
      'printify-68ce192cc2eb10522b011c98',
    ],
  },
]

export const collectionBySlug = (slug: string) => COLLECTIONS.find(collection => collection.slug === slug)

export const collectionForProduct = (productId: string) =>
  COLLECTIONS.find(collection => collection.productIds.includes(productId))

/**
 * When a product was created, read from its Printify ID (a MongoDB ObjectId,
 * whose first four bytes are a Unix timestamp). Gives "latest drop" a real
 * ordering without a hand-maintained date field. Returns 0 if unreadable.
 */
export function createdAtFromPrintifyId(printifyId: string): number {
  if (!/^[0-9a-f]{24}$/i.test(printifyId)) return 0
  return parseInt(printifyId.slice(0, 8), 16) * 1000
}

export function newestFirst<T extends { printifyId: string }>(products: T[]): T[] {
  return [...products].sort((a, b) => createdAtFromPrintifyId(b.printifyId) - createdAtFromPrintifyId(a.printifyId))
}

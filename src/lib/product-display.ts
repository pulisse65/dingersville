// How catalogue data is presented. Display only; no imports so it is unit-testable.

type ImageSource = { image: string; images?: Array<{ src: string }> }

const ON_BODY = /camera_label=(?:model-front|person-1-front|person-front|person-1|model)/

/** The flat product shot, plus an on-body or alternate shot for hover when one exists. */
export function cardImages(product: ImageSource): { primary: string; secondary?: string } {
  const others = (product.images ?? []).map(image => image.src).filter(src => src !== product.image)
  return { primary: product.image, secondary: others.find(src => ON_BODY.test(src)) ?? others[0] }
}

/** True when a photo shows the product worn, so it should fill its frame rather than float. */
export const isOnBodyShot = (src: string) => /camera_label=(?:model|person)/.test(src)

const CATEGORY_LABELS: Record<string, string> = {
  polos: 'Polos',
  hats: 'Hats',
  shorts: 'Shorts',
  tees: 'Tees',
  hoodies: 'Hoodies',
  accessories: 'Accessories',
  shirts: 'Shirts',
}

// The synced catalogue files the Aloha shirt under accessories.
const CATEGORY_OVERRIDES: Record<string, string> = {
  'printify-68a3e324865f34cdd60981d4': 'shirts',
}

export function displayCategory(product: { id: string; category: string }): { key: string; label: string } {
  const key = CATEGORY_OVERRIDES[product.id] ?? product.category
  return { key, label: CATEGORY_LABELS[key] ?? key }
}

/** Synced products repeat their name as the tagline; only show a tagline that adds something. */
export function displayTagline(product: { name: string; tagline: string }): string | null {
  const tagline = product.tagline?.trim()
  if (!tagline || tagline.toLowerCase() === product.name.trim().toLowerCase()) return null
  return tagline
}

/** Case-insensitive match of every search word against a product's searchable text. */
export function matchesSearch(haystack: string[], query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return false
  const text = haystack.join(' ').toLowerCase()
  return words.every(word => text.includes(word))
}

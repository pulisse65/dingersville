import { useState } from 'react'
import type { Product } from '@/lib/products'
import { getVariantForSelection, hasVariantSelectionOptions } from '@/lib/product-variants'

/**
 * Size and colour selection for one product, shared by the product page and
 * quick add. A size is never chosen for the shopper unless there is only one.
 * The variant ID it resolves is exactly what the bag has always been given.
 */
export function useVariantSelection(product: Product) {
  const selectable = hasVariantSelectionOptions(product.variants)
  const colors = product.colors ?? []
  const [size, setSize] = useState<string>(product.sizes.length === 1 ? product.sizes[0] : '')
  const [color, setColor] = useState<string>(colors[0] || product.color)

  const variant = size ? getVariantForSelection(product.variants, size, color) : null
  const canAdd = Boolean(size) && (!selectable || variant !== null)

  return {
    size,
    color,
    setSize,
    setColor,
    sizes: product.sizes,
    colors,
    hasColorChoice: colors.length > 1,
    hasSizeChoice: product.sizes.length > 1,
    canAdd,
    variantId: variant?.id ?? product.printifyVariantId,
    isSizeAvailable: (option: string) => !selectable || getVariantForSelection(product.variants, option, color) !== null,
    isColorAvailable: (option: string) => !selectable || !size || getVariantForSelection(product.variants, size, option) !== null,
  }
}

export type VariantSelection = ReturnType<typeof useVariantSelection>

/**
 * For a product with nothing to choose (one size, at most one colour): the exact
 * size, colour and variant the product page would add. Null if that combination
 * does not resolve to a real variant, in which case the shopper must choose.
 */
export function resolveOnlyVariant(product: Product): { size: string; color: string; variantId: string } | null {
  if (product.sizes.length !== 1 || (product.colors?.length ?? 0) > 1) return null
  const size = product.sizes[0]
  const color = product.colors?.[0] || product.color
  const variant = getVariantForSelection(product.variants, size, color)
  if (hasVariantSelectionOptions(product.variants) && !variant) return null
  return { size, color, variantId: variant?.id ?? product.printifyVariantId }
}

import Image from 'next/image'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useOverlay } from '@/hooks/useOverlay'
import { useBagUI } from '@/lib/bag-ui'
import { useCart } from '@/lib/cart'
import type { Product } from '@/lib/products'
import Button from '../ui/Button'
import { Close } from '../ui/icons'
import Price from '../ui/Price'
import OptionPicker from './OptionPicker'
import { useVariantSelection } from './useVariantSelection'

/** Size and colour picker opened from a product card. Never adds a variant the shopper did not pick. */
export default function QuickAdd({ product, onClose }: { product: Product; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { addToCart } = useCart()
  const { announceAdded } = useBagUI()
  const selection = useVariantSelection(product)
  const [sizeError, setSizeError] = useState(false)
  useOverlay(true, onClose, ref)

  const add = () => {
    if (!selection.canAdd) {
      setSizeError(true)
      return
    }
    addToCart(product.id, selection.size, selection.color, selection.variantId)
    onClose()
    announceAdded(product.id)
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-ink/45" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose options for ${product.name}`}
        className="relative flex max-h-[88dvh] w-full flex-col overflow-y-auto rounded-t-2xl bg-cream p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-drawer animate-fade-up sm:max-w-md sm:rounded-brand sm:pb-6"
      >
        <div className="flex items-start gap-4">
          <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-brand bg-surface ring-1 ring-inset ring-line">
            <Image src={product.image} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="display text-xl leading-snug">{product.name}</h2>
            <Price cents={product.priceCents} className="mt-1 block text-muted" />
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-ink/[0.06]">
            <Close className="h-6 w-6" />
          </button>
        </div>
        <div className="mt-6">
          <OptionPicker selection={selection} idPrefix={`quick-${product.id}`} sizeError={sizeError} />
        </div>
        <Button size="lg" fullWidth className="mt-7 justify-between" onClick={add} aria-disabled={Boolean(selection.size) && !selection.canAdd}>
          <span>{selection.size ? (selection.canAdd ? 'Add to bag' : 'Unavailable') : 'Select a size'}</span>
          <Price cents={product.priceCents} />
        </Button>
        <p aria-live="polite" className="sr-only">{sizeError && !selection.size ? 'Select a size before adding to your bag.' : ''}</p>
      </div>
    </div>,
    document.body,
  )
}

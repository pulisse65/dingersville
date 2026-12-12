import { cn } from '@/lib/utils'
import type { VariantSelection } from './useVariantSelection'

const optionBase =
  'inline-flex min-h-11 items-center justify-center rounded-brand border px-4 text-sm font-medium transition-colors duration-fast ' +
  'disabled:cursor-not-allowed disabled:border-line disabled:text-muted/60 disabled:line-through'
const optionIdle = 'border-ink/25 bg-surface text-ink hover:border-ink'
const optionActive = 'border-ink bg-ink text-cream'

export default function OptionPicker({
  selection,
  idPrefix,
  sizeError = false,
  onColorChange,
}: {
  selection: VariantSelection
  /** Keeps ids unique when the page and a quick-add sheet are both mounted. */
  idPrefix: string
  /** Highlights the size group after an add was attempted without a size. */
  sizeError?: boolean
  onColorChange?: (color: string) => void
}) {
  const { size, color, sizes, colors, hasColorChoice, hasSizeChoice } = selection

  return (
    <div className="space-y-6">
      {hasColorChoice && (
        <fieldset>
          <legend className="flex w-full items-baseline gap-2">
            <span className="eyebrow">Color</span>
            <span className="text-sm text-muted">{color}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map(option => (
              <button
                key={option}
                type="button"
                aria-pressed={color === option}
                disabled={!selection.isColorAvailable(option)}
                onClick={() => {
                  selection.setColor(option)
                  onColorChange?.(option)
                }}
                className={cn(optionBase, color === option ? optionActive : optionIdle)}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset id={`${idPrefix}-size`} tabIndex={-1} className="scroll-mt-28 focus:outline-none">
        <legend className="flex w-full items-baseline gap-2">
          <span className="eyebrow">Size</span>
          <span className={cn('text-sm', sizeError && !size ? 'font-medium text-orange-deep' : 'text-muted')}>
            {size || (hasSizeChoice ? 'Select a size' : '')}
          </span>
        </legend>
        <div className={cn('mt-3 flex flex-wrap gap-2 rounded-brand', sizeError && !size && 'outline outline-2 outline-offset-4 outline-orange')}>
          {sizes.map(option => (
            <button
              key={option}
              type="button"
              aria-pressed={size === option}
              disabled={!selection.isSizeAvailable(option)}
              onClick={() => selection.setSize(option)}
              className={cn(optionBase, 'min-w-12', size === option ? optionActive : optionIdle)}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

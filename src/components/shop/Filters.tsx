import { useRef } from 'react'
import { useOverlay } from '@/hooks/useOverlay'
import { SORTS, type CatalogQuery, type SortKey } from '@/lib/catalog-filter'
import { CATEGORY_OPTIONS, COLLECTION_OPTIONS } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import Button from '../ui/Button'
import { Close } from '../ui/icons'

type Update = (patch: Partial<CatalogQuery>) => void

const pill = 'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-fast'
const pillIdle = 'border-ink/20 bg-surface text-ink hover:border-ink'
const pillActive = 'border-ink bg-ink text-cream'

export function PillGroup({
  label,
  options,
  value,
  onChange,
  allLabel = 'All',
}: {
  label: string
  options: Array<{ key: string; label: string; count: number }>
  value?: string
  onChange: (key?: string) => void
  allLabel?: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!value} onClick={() => onChange(undefined)} className={cn(pill, !value ? pillActive : pillIdle)}>
        {allLabel}
      </button>
      {options.map(option => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(value === option.key ? undefined : option.key)}
          className={cn(pill, value === option.key ? pillActive : pillIdle)}
        >
          {option.label}
          <span className={cn('text-xs tabular-nums', value === option.key ? 'text-cream/70' : 'text-muted')}>{option.count}</span>
        </button>
      ))}
    </div>
  )
}

export function SortSelect({ value, onChange, id }: { value: SortKey; onChange: (sort: SortKey) => void; id: string }) {
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="eyebrow text-muted">Sort</label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={event => onChange(event.target.value as SortKey)}
          className="h-11 appearance-none rounded-full border border-ink/20 bg-surface pl-4 pr-10 text-sm font-medium text-ink transition-colors duration-fast hover:border-ink"
        >
          {SORTS.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
        </select>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  )
}

/** Mobile filter and sort bottom sheet. Changes apply live so the count on the button is always true. */
export function FilterSheet({
  open,
  onClose,
  query,
  update,
  reset,
  resultCount,
}: {
  open: boolean
  onClose: () => void
  query: CatalogQuery
  update: Update
  reset: () => void
  resultCount: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  useOverlay(open, onClose, ref)
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-ink/45" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Filter and sort"
        className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-2xl bg-cream shadow-drawer animate-fade-up"
      >
        <div className="flex items-center justify-between border-b border-line px-gutter py-3">
          <h2 className="font-body text-base font-semibold">Filter &amp; sort</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="-mr-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5">
            <Close className="h-6 w-6" />
          </button>
        </div>
        <div className="space-y-7 overflow-y-auto px-gutter py-6">
          <div>
            <p className="eyebrow mb-3 text-muted">Category</p>
            <PillGroup label="Category" options={CATEGORY_OPTIONS} value={query.category} onChange={category => update({ category })} />
          </div>
          <div>
            <p className="eyebrow mb-3 text-muted">Collection</p>
            <PillGroup label="Collection" options={COLLECTION_OPTIONS} value={query.collection} onChange={collection => update({ collection })} />
          </div>
          <fieldset>
            <legend className="eyebrow mb-1 text-muted">Sort by</legend>
            {SORTS.map(option => (
              <label key={option.key} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input
                  type="radio"
                  name="sheet-sort"
                  value={option.key}
                  checked={query.sort === option.key}
                  onChange={() => update({ sort: option.key })}
                  className="h-4 w-4 accent-[#244B38]"
                />
                {option.label}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="flex gap-3 border-t border-line px-gutter pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <Button variant="outline" onClick={reset} className="flex-1">Reset</Button>
          <Button onClick={onClose} className="flex-[2]">Show {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}</Button>
        </div>
      </div>
    </div>
  )
}

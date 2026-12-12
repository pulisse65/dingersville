import type { ReactNode } from 'react'
import { Plus } from '../ui/icons'

/** Native disclosure: keyboard and screen-reader behaviour come for free. */
export default function Accordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-ink/15">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span className="eyebrow">{title}</span>
        <Plus className="h-4 w-4 shrink-0 transition-transform duration-base ease-club group-open:rotate-45" />
      </summary>
      <div className="pb-6 text-[0.9375rem] leading-relaxed text-ink/80">{children}</div>
    </details>
  )
}

import Image from 'next/image'
import type { ReactNode } from 'react'

/** Dinger Don empty state, shared by the shop, the bag and the 404 page. */
export default function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-12 text-center sm:py-16">
      <div className="relative h-36 w-36">
        <div aria-hidden="true" className="absolute inset-2 rounded-full bg-gold" />
        <Image src="/brand/dinger-don-hero.webp" alt="" fill sizes="144px" className="object-contain" />
      </div>
      <h2 className="mt-6 text-display-sm">{title}</h2>
      <p className="mt-3 text-muted">{body}</p>
      {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}

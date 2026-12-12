import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useOverlay } from '@/hooks/useOverlay'
import { isOnBodyShot } from '@/lib/product-display'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, Close, Zoom } from '../ui/icons'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One swipeable, scroll-snapping track on every screen size. Thumbnails and the
 * arrow buttons just scroll it, so touch, mouse and keyboard all share one state.
 */
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)

  const goTo = useCallback((target: number) => {
    const element = track.current
    if (!element) return
    const clamped = Math.max(0, Math.min(images.length - 1, target))
    element.scrollTo({ left: clamped * element.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [images.length])

  useEffect(() => {
    const element = track.current
    if (!element) return
    const onScroll = () => setIndex(Math.round(element.scrollLeft / Math.max(1, element.clientWidth)))
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => element.removeEventListener('scroll', onScroll)
  }, [])

  const many = images.length > 1

  return (
    <div className="lg:grid lg:grid-cols-[4.5rem_1fr] lg:gap-4">
      {many && (
        <ul className="no-scrollbar order-first hidden max-h-[min(80vh,44rem)] flex-col gap-2 overflow-y-auto lg:flex" aria-label="Product photos">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={index === i ? 'true' : undefined}
                className={cn(
                  'relative block aspect-[4/5] w-full overflow-hidden rounded-brand bg-surface ring-1 ring-inset transition-shadow duration-fast',
                  index === i ? 'ring-2 ring-ink' : 'ring-line hover:ring-ink/50',
                )}
              >
                <Image src={src} alt="" fill sizes="72px" className={isOnBodyShot(src) ? 'object-cover object-top' : 'object-contain p-1 mix-blend-multiply'} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={cn('relative', !many && 'lg:col-span-2')}>
        <div
          ref={track}
          tabIndex={many ? 0 : undefined}
          role={many ? 'group' : undefined}
          aria-roledescription={many ? 'carousel' : undefined}
          aria-label={many ? `${alt} photos` : undefined}
          onKeyDown={event => {
            if (event.key === 'ArrowRight') { event.preventDefault(); goTo(index + 1) }
            if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(index - 1) }
          }}
          className="no-scrollbar -mx-gutter flex snap-x snap-mandatory overflow-x-auto sm:mx-0 sm:rounded-brand"
        >
          {images.map((src, i) => (
            <div key={src} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-surface">
              <Image
                src={src}
                alt={i === 0 ? alt : `${alt}, photo ${i + 1}`}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? 'high' : undefined}
                sizes="(max-width: 1024px) 100vw, 52vw"
                className={isOnBodyShot(src) ? 'object-cover object-top' : 'object-contain p-[6%] mix-blend-multiply'}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label="Zoom photo"
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream/90 text-ink shadow-sm transition-colors duration-fast hover:bg-cream"
        >
          <Zoom className="h-5 w-5" />
        </button>

        {many && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden items-center justify-between px-3 lg:flex">
              <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous photo" className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream/90 shadow-sm transition-opacity duration-fast hover:bg-cream disabled:opacity-0">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => goTo(index + 1)} disabled={index === images.length - 1} aria-label="Next photo" className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream/90 shadow-sm transition-opacity duration-fast hover:bg-cream disabled:opacity-0">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-cream/90 px-3 py-1.5 text-xs font-medium tabular-nums lg:hidden" aria-hidden="true">
              {index + 1} / {images.length}
            </p>
          </>
        )}
      </div>

      {zoomed && <Lightbox src={images[index] ?? images[0]} alt={alt} onClose={() => setZoomed(false)} />}
    </div>
  )
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useOverlay(true, onClose, ref)
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={`${alt}, enlarged`} className="fixed inset-0 z-[80] bg-surface animate-[fade-up_200ms_ease-out_both]">
      {/* Scrollable in both directions so the full-size photo can be panned on a phone. */}
      <div className="h-full w-full overflow-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={1200} height={1200} className="mx-auto h-auto w-[1200px] max-w-none mix-blend-multiply lg:w-auto lg:max-h-none lg:min-h-full" />
      </div>
      <button type="button" onClick={onClose} aria-label="Close enlarged photo" className="absolute right-4 top-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-cream shadow-lift">
        <Close className="h-6 w-6" />
      </button>
    </div>
  )
}

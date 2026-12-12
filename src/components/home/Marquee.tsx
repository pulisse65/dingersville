import { useState } from 'react'
import { cn } from '@/lib/utils'

const PHRASES = ['Hit Dingers', 'Look Good', 'Golf Is Supposed to Be Fun', 'Good Vibes Only']

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {PHRASES.map(phrase => (
        <li key={phrase} className="flex items-center">
          <span className="display whitespace-nowrap px-6 text-xl italic sm:px-8 sm:text-2xl">{phrase}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor">
            <path d="M12 2c.7 5.200 3.100 8.300 10 10-6.900 1.700-9.300 4.800-10 10-.7-5.200-3.100-8.300-10-10 6.900-1.700 9.300-4.800 10-10Z" />
          </svg>
        </li>
      ))}
    </ul>
  )
}

/** Slow brand ticker. Pauses on hover, on focus, with the button, and for reduced motion. */
export default function Marquee() {
  const [paused, setPaused] = useState(false)

  return (
    <section aria-label="Dingersville mottos" className="group relative flex items-center overflow-hidden border-y border-ink/10 bg-orange text-ink">
      <div
        className={cn(
          'flex w-max animate-marquee py-3.5 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none',
          paused && '[animation-play-state:paused]',
        )}
      >
        {/* Four copies so the strip always overflows the widest screen; only the first is read out. */}
        <Row />
        <Row hidden />
        <Row hidden />
        <Row hidden />
      </div>
      <button
        type="button"
        onClick={() => setPaused(value => !value)}
        aria-pressed={paused}
        aria-label={paused ? 'Play scrolling mottos' : 'Pause scrolling mottos'}
        className="absolute right-0 top-0 flex h-full w-12 items-center justify-center bg-orange shadow-[-12px_0_12px_rgb(244_123_32)] motion-reduce:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          {paused ? <path d="M7 4.500v15l12-7.500-12-7.500Z" /> : <path d="M6.500 4.500h4v15h-4zM13.500 4.500h4v15h-4z" />}
        </svg>
      </button>
    </section>
  )
}

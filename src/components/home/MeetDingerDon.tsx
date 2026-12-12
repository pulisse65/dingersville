import Image from 'next/image'
import { TextLink } from '../ui/Button'
import Container from '../ui/Container'
import Reveal from '../ui/Reveal'
import SectionLabel from '../ui/SectionLabel'

const CARD = [
  { label: 'Position', value: 'Mascot. Greenskeeper’s nemesis.' },
  { label: 'Handicap', value: 'Don’t ask.' },
  { label: 'Dress code', value: 'Flat cap. No exceptions for himself.' },
]

export default function MeetDingerDon() {
  return (
    <section aria-labelledby="dinger-don-heading" className="grain overflow-hidden border-y border-line bg-surface">
      <Container className="relative z-10 grid items-center gap-x-16 gap-y-10 py-section lg:grid-cols-2">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative mx-auto aspect-square w-[86%]">
            <div aria-hidden="true" className="absolute inset-[6%] rounded-full bg-gold" />
            <div aria-hidden="true" className="absolute inset-0 rounded-full border border-dashed border-ink/25 motion-safe:animate-[spin_90s_linear_infinite]" />
            <Image
              src="/brand/dinger-don-hero.webp"
              alt="Dinger Don the gopher swinging a golf club"
              fill
              sizes="(max-width: 1024px) 80vw, 40vw"
              className="object-contain p-[4%] transition-transform duration-reveal ease-club hover:-rotate-3 hover:scale-[1.03]"
            />
          </div>
        </Reveal>

        <div>
          <SectionLabel className="text-orange-deep">Member No. 001</SectionLabel>
          <h2 id="dinger-don-heading" className="mt-4 text-display-lg">Meet Dinger Don.</h2>
          <p className="mt-6 max-w-prose text-lead text-ink/80">
            Every club has that one member who never pays dues, digs up the back nine and still gets invited
            to everything. Ours is a gopher. Dinger Don is on the caps, the crews and most of the polos, and
            he swings exactly the way he wants to.
          </p>
          <dl className="mt-8 max-w-md border-t border-ink/15">
            {CARD.map(row => (
              <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-ink/15 py-3.5">
                <dt className="eyebrow shrink-0 text-muted">{row.label}</dt>
                <dd className="display text-right text-lg italic">{row.value}</dd>
              </div>
            ))}
          </dl>
          <TextLink href="/about" className="mt-6">Read our story</TextLink>
        </div>
      </Container>
    </section>
  )
}

import Image from 'next/image'
import Button from '../ui/Button'
import Container from '../ui/Container'
import SectionLabel from '../ui/SectionLabel'

const FACTS = ['Made to order', 'Shipping within the US', 'Secure checkout']

export default function Hero() {
  return (
    <section className="on-dark grain relative overflow-hidden bg-fairway text-cream">
      <Container className="relative z-10 grid items-end gap-x-10 gap-y-12 pb-0 pt-12 sm:pt-16 lg:grid-cols-12 lg:pt-20">
        <div className="lg:col-span-7 lg:pb-20 xl:pb-28">
          <SectionLabel className="text-gold">The Unofficial Country Club</SectionLabel>
          <h1 className="mt-6 text-display-xl font-medium">
            Golf&rsquo;s supposed to be <em className="font-normal italic text-gold">fun.</em>
          </h1>
          <p className="mt-6 max-w-md text-lead text-cream/80">Good gear for questionable golfers.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/shop?sort=newest" size="lg" arrow>Shop the drop</Button>
            <Button href="/about" size="lg" variant="outline-light">Our story</Button>
          </div>
        </div>

        {/* Dinger Don in the clubhouse window */}
        <div className="relative mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none">
          <div className="relative mx-auto aspect-[4/5] w-[88%] overflow-hidden rounded-t-full bg-cream ring-1 ring-inset ring-gold/60">
            <div aria-hidden="true" className="absolute left-1/2 top-[14%] aspect-square w-[62%] -translate-x-1/2 rounded-full bg-gold" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[24%] rounded-t-[100%] bg-putting" />
            <Image
              src="/brand/dinger-don-hero.webp"
              alt="Dinger Don, the Dingersville gopher, mid-swing in a flat cap"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 80vw, 36vw"
              className="object-contain object-bottom px-[4%] pb-[3%] pt-[12%] drop-shadow-[0_12px_0_rgb(32_39_32/0.12)]"
            />
          </div>
        </div>
      </Container>

      <div className="relative z-10 border-t border-cream/15">
        <Container>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 py-4 sm:justify-between">
            {FACTS.map(fact => (
              <li key={fact} className="eyebrow flex items-center gap-3 text-cream/75">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold" />
                {fact}
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  )
}

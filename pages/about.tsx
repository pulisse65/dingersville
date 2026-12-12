import Image from 'next/image'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'
import SectionLabel from '@/components/ui/SectionLabel'
import Seo from '@/components/ui/Seo'

// Carried over unchanged from the previous About page.
const MILESTONES = [
  { year: '2025', text: 'Paul decides golf apparel deserves a personality, not a dress code.' },
  { year: '2026', text: 'Dingersville is born. Colorful drops, zero pretension, made to order.' },
]

const BELIEFS = [
  { title: 'Love the game', body: 'Everything starts with a genuine love for golf: the good shots, the bad shots and the stories after the round.' },
  { title: 'Bring the fun', body: 'Color, character and a little irreverence belong on the course.' },
  { title: 'Wear your round', body: 'Our pieces are made for golfers who want their gear to feel as personal as their game.' },
]

export default function AboutPage() {
  return (
    <>
      <Seo
        title="Our story"
        description="Dingersville is a small golf apparel brand built for players who care about the game but not the dress code."
        path="/about"
      />

      <header className="on-dark grain bg-fairway text-cream">
        <Container className="relative z-10 grid items-end gap-x-12 gap-y-10 pt-12 lg:grid-cols-12 lg:pt-20">
          <div className="pb-4 lg:col-span-7 lg:pb-20">
            <SectionLabel className="text-gold">Our story</SectionLabel>
            <h1 className="mt-6 text-display-xl">
              Golf is too much fun to take so <em className="font-normal italic text-gold">seriously.</em>
            </h1>
            <p className="mt-6 max-w-lg text-lead text-cream/80">
              A small golf apparel brand built for players who care about the game but not the dress code.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
            <div className="relative mx-auto aspect-[4/5] w-[84%] overflow-hidden rounded-t-full bg-cream ring-1 ring-inset ring-gold/60">
              <div aria-hidden="true" className="absolute left-1/2 top-[14%] aspect-square w-[62%] -translate-x-1/2 rounded-full bg-gold" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[24%] rounded-t-[100%] bg-putting" />
              <Image
                src="/brand/dinger-don-hero.webp"
                alt="Dinger Don, the Dingersville gopher mascot"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 70vw, 32vw"
                className="object-contain object-bottom px-[4%] pb-[3%] pt-[12%]"
              />
            </div>
          </div>
        </Container>
      </header>

      {/* Founder letter */}
      <section aria-labelledby="letter-heading" className="py-section">
        <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel className="text-orange-deep">A note from the founder</SectionLabel>
            <h2 id="letter-heading" className="mt-4 text-display-md">Why Dingersville</h2>
          </div>
          <div className="lg:col-span-8">
            <p className="display text-display-sm leading-snug">
              Dingersville started with a simple idea: golf is too much fun to take so seriously.
            </p>
            <div className="mt-6 max-w-prose space-y-5 text-lead text-ink/80">
              <p>
                I love the game: the early tee times, the lucky shots, the terrible shots, and the stories that
                come after the round. I wanted to build a golf brand that feels like that: colorful, relaxed, and
                genuinely fun.
              </p>
              <p>
                Dingersville is for anyone who loves golf and wants their gear to show a little personality. We are
                here for the players who enjoy the walk, the laughs, the competition, and the occasional miracle shot.
              </p>
            </div>
            <p className="display mt-8 text-2xl italic">Paul, Founder</p>
            <dl className="mt-10 max-w-prose border-t border-ink/15">
              {MILESTONES.map(milestone => (
                <div key={milestone.year} className="flex gap-6 border-b border-ink/15 py-4">
                  <dt className="display w-16 shrink-0 text-xl italic text-orange-deep">{milestone.year}</dt>
                  <dd className="text-ink/80">{milestone.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* What we believe */}
      <section aria-labelledby="beliefs-heading" className="grain border-y border-line bg-surface">
        <Container className="relative z-10 py-section">
          <SectionLabel className="text-orange-deep">The Dingersville idea</SectionLabel>
          <h2 id="beliefs-heading" className="mt-4 max-w-3xl text-display-lg">Golf is supposed to be fun.</h2>
          <p className="mt-6 max-w-prose text-lead text-ink/80">
            We make colorful golf apparel with personality: pieces that feel at home on the course, at the clubhouse,
            or wherever the day takes you. No stiff golf-club energy. Just good gear, a good round, and a reason to
            smile when the ball goes somewhere unexpected.
          </p>
          <ol className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {BELIEFS.map((belief, index) => (
              <Reveal as="li" key={belief.title} delay={index * 80} className="border-t border-ink/20 pt-5">
                <span aria-hidden="true" className="display text-display-md italic leading-none text-putting">{index + 1}</span>
                <h3 className="mt-3 text-display-sm">{belief.title}</h3>
                <p className="mt-2 text-ink/75">{belief.body}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* How it's made: only what the storefront itself establishes */}
      <section aria-labelledby="made-heading" className="py-section">
        <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel className="text-orange-deep">How it works</SectionLabel>
            <h2 id="made-heading" className="mt-4 text-display-md">Made to order</h2>
          </div>
          <p className="max-w-prose text-lead text-ink/80 lg:col-span-8">
            Nothing here sits in a warehouse. Each piece is printed and made after you order it, then shipped
            straight to you. It&rsquo;s how a small brand gets to make the loud stuff.
          </p>
        </Container>
      </section>

      <section className="on-dark grain bg-ink text-cream">
        <Container className="relative z-10 py-section-sm text-center">
          <h2 className="text-display-lg">Ready to play?</h2>
          <p className="mx-auto mt-4 max-w-md text-lead text-cream/75">Shop the collection and find your round.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/shop" size="lg" arrow>Shop all</Button>
            <Button href="/collections" size="lg" variant="outline-light">Collections</Button>
          </div>
        </Container>
      </section>
    </>
  )
}

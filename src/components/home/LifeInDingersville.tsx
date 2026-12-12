import Image from 'next/image'
import Link from 'next/link'
import type { Product } from '@/lib/products'
import Container from '../ui/Container'
import Reveal from '../ui/Reveal'
import SectionLabel from '../ui/SectionLabel'

// The brand's three beliefs, as already written on the About page.
const RULES = [
  { title: 'Love the game', body: 'Everything starts with a genuine love for golf: the good shots, the bad shots and the stories after the round.' },
  { title: 'Bring the fun', body: 'Color, character and a little irreverence belong on the course.' },
  { title: 'Wear your round', body: 'Pieces for golfers who want their gear to feel as personal as their game.' },
]

/** `looks` are real catalogue photos of products being worn: no stock or customer imagery. */
export default function LifeInDingersville({ looks }: { looks: Array<{ product: Product; src: string }> }) {
  return (
    <section aria-labelledby="life-heading" className="py-section">
      <Container>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel className="text-orange-deep">House rules</SectionLabel>
            <h2 id="life-heading" className="mt-4 text-display-lg">Life in Dingersville</h2>
            <p className="mt-6 max-w-md text-lead text-ink/75">
              No stiff golf-club energy. Just good gear, a good round and a reason to smile when the ball goes somewhere unexpected.
            </p>
          </div>
          <ol className="lg:col-span-7">
            {RULES.map((rule, index) => (
              <Reveal as="li" key={rule.title} delay={index * 80} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-ink/15 py-6 last:border-b sm:gap-x-10">
                <span aria-hidden="true" className="display text-display-md italic leading-none text-putting">{index + 1}</span>
                <div>
                  <h3 className="text-display-sm">{rule.title}</h3>
                  <p className="mt-2 max-w-prose text-ink/75">{rule.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {looks.length > 0 && (
          <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-20 lg:grid-cols-4">
            {looks.map(({ product, src }, index) => (
              <Reveal as="li" key={product.id} delay={index * 70} className={index % 2 === 1 ? 'lg:mt-12' : undefined}>
                <Link href={`/shop/${product.id}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-brand bg-surface">
                    <Image
                      src={src}
                      alt={`${product.name}, worn`}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top transition-transform duration-reveal ease-club group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-3 text-sm text-muted">
                    Wearing <span className="link-underline pb-0.5 font-medium text-ink">{product.name}</span>
                  </p>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
